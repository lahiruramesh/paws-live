/**
 * Lambda: NovaSonicVoiceHandler  (response-stream mode)
 * ─────────────────────────────────────────────────────────────────────────────
 * Triggered by: Lambda Function URL (POST, AWS_IAM auth) from the Hono API.
 *
 * Steps:
 *  1. Parse request body: { text: string, voiceId?: string, petName?: string }.
 *  2. Call Nova Sonic via Bedrock InvokeModelWithResponseStream.
 *  3. Pipe the streamed audio chunks directly back to the caller using the
 *     Lambda Response Streaming API (streamifyResponse).
 *  4. Hono API / React Native receives raw PCM/MP3 and plays immediately,
 *     minimising time-to-first-byte (TTFB).
 *
 * Response headers:
 *   Content-Type: audio/mpeg   (MP3 output format)
 *   Transfer-Encoding: chunked (automatic with response streaming)
 */

import {
    BedrockRuntimeClient,
    InvokeModelWithResponseStreamCommand,
} from '@aws-sdk/client-bedrock-runtime';

// ── Environment ───────────────────────────────────────────────────────────────
const REGION = process.env.BEDROCK_REGION ?? process.env.AWS_REGION ?? 'us-east-1';
const MODEL_ID = process.env.NOVA_SONIC_MODEL_ID ?? 'amazon.nova-sonic-v1:0';

// ── Client ────────────────────────────────────────────────────────────────────
const bedrockClient = new BedrockRuntimeClient({ region: REGION });

// ── Types ─────────────────────────────────────────────────────────────────────
interface VoiceRequest {
    /** The text to be synthesised (e.g. "Hey buddy, I'll be home soon") */
    text: string;
    /** Optional voice profile override. Defaults to "warm-calming". */
    voiceId?: string;
    /** Pet name — injected into the TTS prompt for a personal touch */
    petName?: string;
}

/**
 * Warm, calming voice configuration for Nova Sonic.
 * Nova Sonic interprets plain-English voice descriptors inside the request.
 */
const DEFAULT_VOICE_CONFIG = {
    voiceId: 'warm-calming',
    speed: 0.9,          // Slightly slower for calm delivery
    pitch: 0.0,          // Neutral pitch
    expressiveness: 0.8, // Warm but not over-the-top
};

// ── Build the Nova Sonic request body ─────────────────────────────────────────
function buildNovaSonicRequest(req: VoiceRequest): string {
    const voiceConfig = { ...DEFAULT_VOICE_CONFIG, voiceId: req.voiceId ?? DEFAULT_VOICE_CONFIG.voiceId };
    const petGreeting = req.petName ? `Hey ${req.petName},` : 'Hey buddy,';
    const messageText = req.text.startsWith('Hey') ? req.text : `${petGreeting} ${req.text}`;

    return JSON.stringify({
        schemaVersion: 'messages-v1',
        // Nova Sonic uses a text-to-speech flavour of the messages schema
        messages: [
            {
                role: 'user',
                content: [
                    {
                        text: messageText,
                    },
                ],
            },
        ],
        audioOutputConfig: {
            // Request MP3 for broad React Native compatibility
            mediaType: 'audio/mpeg',
            sampleRateHertz: 24000,
        },
        voiceConfig,
        inferenceConfig: {
            maxNewTokens: 1024,
            temperature: 0.7,
        },
    });
}

// ── Lambda Response Streaming handler ─────────────────────────────────────────
// awslambda.streamifyResponse is injected by AWS at runtime for response-stream
// Lambdas. We type it loosely here to avoid importing a runtime-only package.
declare const awslambda: {
    streamifyResponse: (
        handler: (event: any, responseStream: NodeJS.WritableStream, context: any) => Promise<void>
    ) => (...args: any[]) => Promise<void>;
    HttpResponseStream: {
        from: (
            stream: NodeJS.WritableStream,
            metadata: { statusCode: number; headers: Record<string, string> }
        ) => NodeJS.WritableStream;
    };
};

export const handler = awslambda.streamifyResponse(
    async (event: any, responseStream: NodeJS.WritableStream): Promise<void> => {
        // 1. Parse the incoming request body
        let body: VoiceRequest;
        try {
            const rawBody: string =
                typeof event.body === 'string'
                    ? event.isBase64Encoded
                        ? Buffer.from(event.body, 'base64').toString('utf-8')
                        : event.body
                    : JSON.stringify(event.body ?? {});
            body = JSON.parse(rawBody);
        } catch {
            const httpStream = awslambda.HttpResponseStream.from(responseStream, {
                statusCode: 400,
                headers: { 'Content-Type': 'application/json' },
            });
            httpStream.write(JSON.stringify({ error: 'Invalid JSON body' }));
            httpStream.end();
            return;
        }

        if (!body.text?.trim()) {
            const httpStream = awslambda.HttpResponseStream.from(responseStream, {
                statusCode: 400,
                headers: { 'Content-Type': 'application/json' },
            });
            httpStream.write(JSON.stringify({ error: '"text" field is required' }));
            httpStream.end();
            return;
        }

        console.log('[VoiceHandler] Synthesising', {
            textLength: body.text.length,
            petName: body.petName,
            voiceId: body.voiceId,
        });

        // 2. Open streaming audio response headers
        const audioStream = awslambda.HttpResponseStream.from(responseStream, {
            statusCode: 200,
            headers: {
                'Content-Type': 'audio/mpeg',
                'X-Pet-Name': body.petName ?? 'Pet',
                'Cache-Control': 'no-store',
            },
        });

        // 3. Invoke Nova Sonic with response streaming
        const command = new InvokeModelWithResponseStreamCommand({
            modelId: MODEL_ID,
            contentType: 'application/json',
            accept: 'audio/mpeg',
            body: buildNovaSonicRequest(body),
        });

        const response = await bedrockClient.send(command);

        if (!response.body) {
            audioStream.write(Buffer.alloc(0)); // empty chunk to flush headers
            audioStream.end();
            return;
        }

        // 4. Pipe Bedrock stream → Lambda response stream (zero-copy path)
        let totalBytes = 0;
        for await (const chunk of response.body) {
            if (chunk.chunk?.bytes) {
                const buf = Buffer.from(chunk.chunk.bytes);
                totalBytes += buf.byteLength;
                audioStream.write(buf);  // Each write flushes immediately to the caller
            }
        }

        console.log('[VoiceHandler] Stream complete', { totalBytes });
        audioStream.end();
    }
);
