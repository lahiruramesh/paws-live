import {
    BedrockRuntimeClient,
    InvokeModelCommand,
} from '@aws-sdk/client-bedrock-runtime';

/** Labels returned when AWS credentials are not configured */
const FALLBACK_LABELS = [
    'Resting peacefully',
    'Playing with a toy',
    'Exploring the room',
    'Eating or drinking',
    'Looking at the window',
    'Stretching and yawning',
];

const client = process.env.AWS_ACCESS_KEY_ID
    ? new BedrockRuntimeClient({ region: process.env.AWS_REGION ?? 'us-east-1' })
    : null;

export const bedrockService = {
    async analyzeFrame(data: {
        cameraId: string;
        petName?: string;
        frameBase64?: string;
    }): Promise<{ label: string; confidence: number }> {
        // Fallback: rotate through plausible labels deterministically by time
        if (!client) {
            const idx = Math.floor(Date.now() / 5000) % FALLBACK_LABELS.length;
            return {
                label: FALLBACK_LABELS[idx],
                confidence: 0.6 + Math.random() * 0.25,
            };
        }

        const petName = data.petName ?? 'The pet';
        const prompt = data.frameBase64
            ? `You are an AI pet-monitoring assistant. The following base64-encoded image is a frame from a pet camera. Describe in one short phrase what the pet is doing (e.g. "sleeping", "barking at the door", "playing with a toy"). Return ONLY a JSON object: {"label":"<phrase>","confidence":<0-1 float>}`
            : `You are an AI pet-monitoring assistant. Camera ID: ${data.cameraId}. Pet name: ${petName}. Simulate what the pet is likely doing right now. Return ONLY a JSON object: {"label":"<short phrase>","confidence":<0-1 float>}`;

        const payload: Record<string, unknown> = {
            messages: [
                {
                    role: 'user',
                    content: data.frameBase64
                        ? [
                            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: data.frameBase64 } },
                            { type: 'text', text: prompt },
                        ]
                        : [{ type: 'text', text: prompt }],
                },
            ],
            max_tokens: 100,
            anthropic_version: 'bedrock-2023-05-31',
        };

        const command = new InvokeModelCommand({
            modelId: process.env.BEDROCK_MODEL_ID ?? 'amazon.nova-pro-v1:0',
            contentType: 'application/json',
            accept: 'application/json',
            body: JSON.stringify(payload),
        });

        const response = await client.send(command);
        const responseBody = JSON.parse(
            new TextDecoder().decode(response.body)
        );

        // Nova Pro response format: content[0].text
        const text: string =
            responseBody?.content?.[0]?.text ?? '{"label":"Relaxing","confidence":0.7}';

        const parsed = JSON.parse(text.trim());
        return {
            label: String(parsed.label ?? 'Unknown activity'),
            confidence: Number(parsed.confidence ?? 0.7),
        };
    },
};
