import { Hono } from 'hono';
import type { AppVariables } from '../../types/index.ts';
import { novaSonicService } from './nova-sonic.service.ts';

const app = new Hono<{ Variables: AppVariables }>();

/**
 * POST /api/nova-sonic/synthesize
 * Body: { audioBase64: string; petName?: string }
 * Returns: { audioBase64: string }
 *
 * Invokes the Nova Sonic Lambda function to perform voice cloning/synthesis.
 * Returns the synthesised audio as a base64-encoded WAV string.
 */
app.post('/synthesize', async (c) => {
    try {
        const body = await c.req.json<{
            audioBase64: string;
            petName?: string;
        }>();

        if (!body.audioBase64) {
            return c.json({ error: 'audioBase64 is required', success: false }, 400);
        }

        const result = await novaSonicService.synthesize(body);
        return c.json({ ...result, success: true });
    } catch (error: any) {
        console.error('[Nova Sonic] synthesize error:', error);
        return c.json(
            { error: error?.message ?? 'Nova Sonic synthesis failed', success: false },
            500
        );
    }
});

export default app;
