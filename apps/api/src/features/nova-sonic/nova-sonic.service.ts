import { InvokeCommand, LambdaClient } from '@aws-sdk/client-lambda';

const lambdaClient = process.env.AWS_ACCESS_KEY_ID
    ? new LambdaClient({ region: process.env.AWS_REGION ?? 'us-east-1' })
    : null;

const NOVA_SONIC_LAMBDA_ARN = process.env.NOVA_SONIC_LAMBDA_ARN ?? '';

/**
 * Fallback: echo the input audio when Lambda is not configured.
 * In production, the Lambda decodes the incoming PCM audio,
 * runs it through Nova Sonic (voice-cloning model), and returns
 * the synthesised pet-response audio as base64 WAV.
 */
export const novaSonicService = {
    async synthesize(data: {
        audioBase64: string;
        petName?: string;
    }): Promise<{ audioBase64: string }> {
        if (!lambdaClient || !NOVA_SONIC_LAMBDA_ARN) {
            // Fallback: return a silent ~0.25s WAV (44 bytes header + empty body)
            const silentWav =
                'UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAAACABAAZGF0YQAAAAA=';
            return { audioBase64: silentWav };
        }

        const payload = {
            audioBase64: data.audioBase64,
            petName: data.petName ?? 'Pet',
        };

        const command = new InvokeCommand({
            FunctionName: NOVA_SONIC_LAMBDA_ARN,
            Payload: JSON.stringify(payload),
        });

        const response = await lambdaClient.send(command);

        if (response.FunctionError) {
            throw new Error(`Lambda error: ${response.FunctionError}`);
        }

        const result = JSON.parse(
            new TextDecoder().decode(response.Payload)
        );

        if (!result.audioBase64) {
            throw new Error('Lambda did not return audioBase64');
        }

        return { audioBase64: result.audioBase64 };
    },
};
