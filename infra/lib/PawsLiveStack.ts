import * as cdk from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as kinesisvideo from 'aws-cdk-lib/aws-kinesisvideo';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import * as path from 'path';

export class PawsLiveStack extends cdk.Stack {
    /** Exposed for cross-stack references or integration tests */
    public readonly novaReelsBucket: s3.Bucket;
    public readonly petCameraStream: kinesisvideo.CfnStream;
    public readonly novaProVisionFn: lambdaNodejs.NodejsFunction;
    public readonly novaSonicVoiceFn: lambdaNodejs.NodejsFunction;

    constructor(scope: Construct, id: string, props?: cdk.StackProps) {
        super(scope, id, props);

        // ── 1. Kinesis Video Stream ───────────────────────────────────────────────
        this.petCameraStream = new kinesisvideo.CfnStream(this, 'PetCameraStream', {
            name: 'PetCameraStream',
            dataRetentionInHours: 24,
            mediaType: 'video/h264',
            tags: [
                { key: 'Project', value: 'PawsLive' },
                { key: 'Environment', value: this.stackName },
            ],
        });

        // ── 2. Nova Reels S3 Bucket (7-day clip expiry) ───────────────────────────
        this.novaReelsBucket = new s3.Bucket(this, 'NovaReelsBucket', {
            bucketName: cdk.PhysicalName.GENERATE_IF_NEEDED,
            blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
            encryption: s3.BucketEncryption.S3_MANAGED,
            enforceSSL: true,
            versioned: false,
            removalPolicy: cdk.RemovalPolicy.RETAIN,
            lifecycleRules: [
                {
                    id: 'ExpireReelsAfter7Days',
                    enabled: true,
                    expiration: cdk.Duration.days(7),
                    prefix: 'reels/',          // only the clips subfolder; thumbnails live elsewhere
                    noncurrentVersionExpiration: cdk.Duration.days(1),
                },
            ],
            cors: [
                {
                    allowedMethods: [s3.HttpMethods.GET],
                    allowedOrigins: ['*'],    // tighten to your domain in production
                    allowedHeaders: ['*'],
                    maxAge: 3600,
                },
            ],
        });

        // ── 3. Bedrock IAM Policy ────────────────────────────────────────────────
        const bedrockPolicy = new iam.ManagedPolicy(this, 'BedrockNovaPolicy', {
            managedPolicyName: 'PawsLive-BedrockNovaAccess',
            description: 'Allows invoking Amazon Nova Pro and Nova Sonic via Bedrock Runtime',
            statements: [
                new iam.PolicyStatement({
                    sid: 'InvokeNovaModels',
                    effect: iam.Effect.ALLOW,
                    actions: [
                        'bedrock:InvokeModel',
                        'bedrock:InvokeModelWithResponseStream',
                    ],
                    resources: [
                        // Nova Pro
                        `arn:aws:bedrock:${this.region}::foundation-model/amazon.nova-pro-v1:0`,
                        // Nova Sonic
                        `arn:aws:bedrock:${this.region}::foundation-model/amazon.nova-sonic-v1:0`,
                    ],
                }),
            ],
        });

        // ── 4. Shared Lambda execution role ──────────────────────────────────────
        const lambdaRole = new iam.Role(this, 'PawsLiveLambdaRole', {
            roleName: 'PawsLive-LambdaExecutionRole',
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            managedPolicies: [
                iam.ManagedPolicy.fromAwsManagedPolicyName(
                    'service-role/AWSLambdaBasicExecutionRole'
                ),
                bedrockPolicy,
            ],
        });

        // Allow Lambda to read from KVS
        lambdaRole.addToPolicy(
            new iam.PolicyStatement({
                sid: 'KinesisVideoRead',
                effect: iam.Effect.ALLOW,
                actions: [
                    'kinesisvideo:GetDataEndpoint',
                    'kinesisvideo:GetMedia',
                    'kinesisvideo:GetMediaForFragmentList',
                    'kinesisvideo:ListFragments',
                    'kinesisvideo:DescribeStream',
                ],
                resources: [this.petCameraStream.attrArn],
            })
        );

        // Allow Lambda to put/get clips in the reels bucket
        this.novaReelsBucket.grantReadWrite(lambdaRole);

        // ── 5. Shared CloudWatch Log Groups (replaces deprecated logRetention prop) ──
        const visionLogGroup = new logs.LogGroup(this, 'NovaProVisionLogGroup', {
            logGroupName: '/aws/lambda/PawsLive-NovaProVisionHandler',
            retention: logs.RetentionDays.ONE_WEEK,
            removalPolicy: cdk.RemovalPolicy.DESTROY,
        });
        const voiceLogGroup = new logs.LogGroup(this, 'NovaSonicVoiceLogGroup', {
            logGroupName: '/aws/lambda/PawsLive-NovaSonicVoiceHandler',
            retention: logs.RetentionDays.ONE_WEEK,
            removalPolicy: cdk.RemovalPolicy.DESTROY,
        });

        // ── 6. Shared NodejsFunction bundling options ─────────────────────────────
        const commonNodejsFnProps: Omit<lambdaNodejs.NodejsFunctionProps, 'entry'> = {
            runtime: lambda.Runtime.NODEJS_22_X,
            architecture: lambda.Architecture.ARM_64,  // Graviton2 — cheaper + faster cold start
            role: lambdaRole,
            timeout: cdk.Duration.seconds(60),
            memorySize: 512,
            environment: {
                KVS_STREAM_NAME: 'PetCameraStream',
                REELS_BUCKET: this.novaReelsBucket.bucketName,
                BEDROCK_REGION: this.region,
                NOVA_PRO_MODEL_ID: 'amazon.nova-pro-v1:0',
                NOVA_SONIC_MODEL_ID: 'amazon.nova-sonic-v1:0',
            },
            bundling: {
                minify: true,
                sourceMap: false,
                target: 'es2022',
                // Exclude AWS SDKs bundled in the Lambda runtime
                externalModules: ['@aws-sdk/*'],
            },
        };

        // ── 7. Lambda: NovaProVisionHandler ──────────────────────────────────────
        this.novaProVisionFn = new lambdaNodejs.NodejsFunction(
            this,
            'NovaProVisionHandler',
            {
                ...commonNodejsFnProps,
                functionName: 'PawsLive-NovaProVisionHandler',
                description:
                    'Fetches a KVS fragment, samples a frame, and asks Nova Pro to classify pet behaviour.',
                entry: path.join(__dirname, '../src/lambda/vision-analysis.ts'),
                handler: 'handler',
                logGroup: visionLogGroup,
            }
        );

        // ── 8. Lambda: NovaSonicVoiceHandler (response-stream enabled) ───────────
        // InvokeMode is set on the Function URL below — NOT on the Function itself.
        this.novaSonicVoiceFn = new lambdaNodejs.NodejsFunction(
            this,
            'NovaSonicVoiceHandler',
            {
                ...commonNodejsFnProps,
                functionName: 'PawsLive-NovaSonicVoiceHandler',
                description:
                    'Synthesises calming pet audio via Nova Sonic and streams raw PCM back to the caller.',
                entry: path.join(__dirname, '../src/lambda/voice-response.ts'),
                handler: 'handler',
                logGroup: voiceLogGroup,
                memorySize: 1024,           // Higher memory = faster audio encode
            }
        );

        // ── 9. Function URL for NovaSonic — RESPONSE_STREAM mode ──────────────────
        const voiceFnUrl = this.novaSonicVoiceFn.addFunctionUrl({
            authType: lambda.FunctionUrlAuthType.AWS_IAM,
            cors: {
                allowedOrigins: ['*'],
                allowedHeaders: ['Content-Type', 'Authorization'],
                allowedMethods: [lambda.HttpMethod.POST],
                maxAge: cdk.Duration.minutes(5),
            },
            invokeMode: lambda.InvokeMode.RESPONSE_STREAM,
        });

        // ── 9. CloudFormation Outputs ─────────────────────────────────────────────
        new cdk.CfnOutput(this, 'CameraStreamArn', {
            value: this.petCameraStream.attrArn,
            description: 'ARN of the PetCameraStream Kinesis Video Stream',
            exportName: 'PawsLive-CameraStreamArn',
        });

        new cdk.CfnOutput(this, 'NovaReelsBucketName', {
            value: this.novaReelsBucket.bucketName,
            description: 'S3 bucket holding Nova Reels clips (7-day expiry)',
            exportName: 'PawsLive-ReelsBucketName',
        });

        new cdk.CfnOutput(this, 'NovaProVisionFunctionArn', {
            value: this.novaProVisionFn.functionArn,
            description: 'ARN of the Nova Pro Vision analysis Lambda',
            exportName: 'PawsLive-NovaProVisionArn',
        });

        new cdk.CfnOutput(this, 'NovaSonicVoiceFunctionArn', {
            value: this.novaSonicVoiceFn.functionArn,
            description: 'ARN of the Nova Sonic Voice synthesis Lambda',
            exportName: 'PawsLive-NovaSonicVoiceArn',
        });

        new cdk.CfnOutput(this, 'NovaSonicVoiceFunctionUrl', {
            value: voiceFnUrl.url,
            description: 'Function URL for Nova Sonic streaming endpoint (use from Hono API)',
            exportName: 'PawsLive-NovaSonicVoiceUrl',
        });

        new cdk.CfnOutput(this, 'BedrockPolicyArn', {
            value: bedrockPolicy.managedPolicyArn,
            description: 'ARN of the managed policy granting Bedrock Nova model access',
            exportName: 'PawsLive-BedrockPolicyArn',
        });

        // ── Tags ──────────────────────────────────────────────────────────────────
        cdk.Tags.of(this).add('Project', 'PawsLive');
        cdk.Tags.of(this).add('ManagedBy', 'CDK');
    }
}
