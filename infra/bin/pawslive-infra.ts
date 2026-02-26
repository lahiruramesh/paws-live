#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { PawsLiveStack } from '../lib/PawsLiveStack';

const app = new cdk.App();

new PawsLiveStack(app, 'PawsLiveStack', {
    env: {
        account: process.env.CDK_DEFAULT_ACCOUNT,
        region: process.env.CDK_DEFAULT_REGION ?? 'us-east-1',
    },
    description: 'Paws Live — pet-monitoring cloud core (KVS · Bedrock Nova · S3 Reels)',
});

app.synth();
