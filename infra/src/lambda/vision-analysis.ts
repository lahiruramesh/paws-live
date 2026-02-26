/**
 * Lambda: NovaProVisionHandler
 * ─────────────────────────────────────────────────────────────────────────────
 * Triggered by: EventBridge Scheduler / API call from the Hono API on every
 * KVS fragment interval (configurable via environment).
 *
 * Steps:
 *  1. Obtain a KVS GetMedia data endpoint for the PetCameraStream.
 *  2. Fetch the most recent media fragment (MKIV container w/ H264 video).
 *  3. Extract the first I-frame via a lightweight JPEG snapshot trick using
 *     KVS Archived Media `GetImages` (simpler than raw MKV parsing in Lambda).
 *  4. Encode the image to Base64.
 *  5. Build a multimodal Nova Pro request with a pet-behaviourist system prompt.
 *  6. Return / publish the structured JSON result.
 */

import {
    BedrockRuntimeClient,
    InvokeModelCommand,
} from '@aws-sdk/client-bedrock-runtime';
import {
    GetDataEndpointCommand,
    KinesisVideoClient,
} from '@aws-sdk/client-kinesis-video';
import {
    GetImagesCommand,
    KinesisVideoArchivedMediaClient,
} from '@aws-sdk/client-kinesis-video-archived-media';
import type { Handler } from 'aws-lambda';

// ── Environment ──────────────────────────────────────────────────────────────
const STREAM_NAME = process.env.KVS_STREAM_NAME ?? 'PetCameraStream';
const REGION = process.env.BEDROCK_REGION ?? process.env.AWS_REGION ?? 'us-east-1';
const MODEL_ID = process.env.NOVA_PRO_MODEL_ID ?? 'amazon.nova-pro-v1:0';

// ── Clients (created outside handler for connection reuse) ────────────────────
const kvsClient = new KinesisVideoClient({ region: REGION });
const bedrockClient = new BedrockRuntimeClient({ region: REGION });

/** System prompt given to Nova Pro on every invocation */
const PET_BEHAVIOURIST_SYSTEM_PROMPT =
    "You are a professional pet behaviorist. Analyze the provided image from a pet " +
    "monitoring camera. Identify if the pet is barking, sleeping, playing, eating, " +
    "or showing signs of separation anxiety or distress. " +
    "Respond with ONLY valid JSON, no markdown, no prose. " +
    'Required schema: { "status": string, "stress_level": integer, "confidence": number, "notes": string } ' +
    "where status is one of: barking | sleeping | playing | eating | distressed | idle | unknown, " +
    "stress_level is 0–100 (0 = fully calm, 100 = extreme distress), " +
    "confidence is 0–1 (your certainty in the status assessment), " +
    "notes is a one-sentence plain-English observation.";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface VisionEvent {
    /** Optional: pass a cameraId from the API for logging/correlation */
    cameraId?: string;
    /** Optional: override the stream name */
    streamName?: string;
}

export interface VisionResult {
    status: string;
    stress_level: number;
    confidence: number;
    notes: string;
    frameTimestamp: string;
    cameraId?: string;
}

// ── Helper: get KVS archived-media endpoint ───────────────────────────────────
async function getArchivedMediaEndpoint(streamName: string): Promise<string> {
    const res = await kvsClient.send(
        new GetDataEndpointCommand({
            StreamName: streamName,
            APIName: 'GET_IMAGES',
        })
    );
    if (!res.DataEndpoint) {
        throw new Error(`KVS did not return a DataEndpoint for stream: ${streamName}`);
    }
    return res.DataEndpoint;
}

// ── Helper: fetch a JPEG snapshot via GetImages ───────────────────────────────
async function fetchLatestFrame(
    streamName: string,
    endpoint: string
): Promise<{ imageBase64: string; timestamp: Date }> {
    const archivedClient = new KinesisVideoArchivedMediaClient({
        region: REGION,
        endpoint,
    });

    const now = new Date();
    const startTime = new Date(now.getTime() - 10_000); // last 10 seconds

    const res = await archivedClient.send(
        new GetImagesCommand({
            StreamName: streamName,
            ImageSelectorType: 'SERVER_TIMESTAMP',
            StartTimestamp: startTime,
            EndTimestamp: now,
            SamplingInterval: 5000,   // 1 image per 5 s window
            Format: 'JPEG',
            FormatConfig: {
                JPEGQuality: '80',
            },
            MaxResults: 1,
        })
    );

    const images = res.Images ?? [];
    if (images.length === 0 || !images[0].ImageContent) {
        throw new Error('No images available in the last 10 seconds from KVS');
    }

    const img = images[0];
    return {
        imageBase64: img.ImageContent,            // KVS returns Base64-encoded JPEG
        timestamp: img.FrameTimestamp ?? now,
    };
}

// ── Helper: call Nova Pro with the frame ──────────────────────────────────────
async function analyzeFrameWithNovaPro(
    imageBase64: string
): Promise<Omit<VisionResult, 'frameTimestamp' | 'cameraId'>> {
    const requestBody = {
        schemaVersion: 'messages-v1',
        system: [{ text: PET_BEHAVIOURIST_SYSTEM_PROMPT }],
        messages: [
            {
                role: 'user',
                content: [
                    {
                        image: {
                            format: 'jpeg',
                            source: { bytes: imageBase64 },
                        },
                    },
                    {
                        text: 'Analyze this pet camera frame and return the JSON result.',
                    },
                ],
            },
        ],
        inferenceConfig: {
            maxNewTokens: 256,
            temperature: 0.1,   // Low temperature for deterministic structured output
            topP: 0.9,
        },
    };

    const command = new InvokeModelCommand({
        modelId: MODEL_ID,
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify(requestBody),
    });

    const response = await bedrockClient.send(command);

    const rawBody = new TextDecoder().decode(response.body);
    const parsed = JSON.parse(rawBody);

    // Nova Pro wraps its output in content[0].text
    const text: string = parsed?.output?.message?.content?.[0]?.text ?? '{}';

    // Strip accidental markdown fences if the model adds them
    const jsonText = text
        .replace(/^```json\s*/m, '')
        .replace(/^```\s*/m, '')
        .replace(/```$/m, '')
        .trim();

    const result = JSON.parse(jsonText);

    return {
        status: String(result.status ?? 'unknown'),
        stress_level: Number(result.stress_level ?? 0),
        confidence: Number(result.confidence ?? 0.5),
        notes: String(result.notes ?? ''),
    };
}

// ── Main handler ──────────────────────────────────────────────────────────────
export const handler: Handler<VisionEvent, VisionResult> = async (event) => {
    const streamName = event.streamName ?? STREAM_NAME;

    console.log('[VisionHandler] Starting analysis', { streamName, cameraId: event.cameraId });

    // 1 & 2. Get KVS endpoint + fetch latest JPEG frame
    const endpoint = await getArchivedMediaEndpoint(streamName);
    const { imageBase64, timestamp } = await fetchLatestFrame(streamName, endpoint);

    console.log('[VisionHandler] Frame captured', { timestamp });

    // 3–5. Multimodal Nova Pro request
    const analysis = await analyzeFrameWithNovaPro(imageBase64);

    const result: VisionResult = {
        ...analysis,
        frameTimestamp: timestamp.toISOString(),
        cameraId: event.cameraId,
    };

    console.log('[VisionHandler] Analysis complete', result);
    return result;
};
