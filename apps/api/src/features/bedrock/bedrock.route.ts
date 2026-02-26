import { Hono } from 'hono';
import type { AppVariables } from '../../types/index.ts';
import { bedrockService } from './bedrock.service.ts';

const app = new Hono<{ Variables: AppVariables }>();

/**
 * POST /api/bedrock/analyze
 * Body: { cameraId: string; petName?: string; frameBase64?: string }
 * Returns: { label: string; confidence: number }
 *
 * Invokes Amazon Nova Pro via Bedrock Runtime to classify what the pet is doing.
 * Falls back to a heuristic label when AWS credentials are not configured.
 */
app.post('/analyze', async (c) => {
    try {
        const body = await c.req.json<{
            cameraId: string;
            petName?: string;
            frameBase64?: string;
        }>();

        if (!body.cameraId) {
            return c.json({ error: 'cameraId is required', success: false }, 400);
        }

        const result = await bedrockService.analyzeFrame(body);
        return c.json({ ...result, success: true });
    } catch (error: any) {
        console.error('[Bedrock] analyze error:', error);
        return c.json(
            { error: error?.message ?? 'Bedrock analysis failed', success: false },
            500
        );
    }
});

export default app;
