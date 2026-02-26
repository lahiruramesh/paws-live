import { Hono } from 'hono';
import type { AppVariables } from '../../types/index.ts';
import { clipsService } from './clips.service.ts';

const app = new Hono<{ Variables: AppVariables }>();

/**
 * GET /api/clips?cameraId=&limit=
 * Returns signed S3 URLs for saved video clips of the authenticated user.
 */
app.get('/', async (c) => {
    try {
        const userId = c.get('user')!.id;
        const cameraId = c.req.query('cameraId');
        const limit = parseInt(c.req.query('limit') ?? '20', 10);

        const clips = await clipsService.getClips({ userId, cameraId, limit });
        return c.json({ data: clips, success: true });
    } catch (error: any) {
        console.error('[Clips] getClips error:', error);
        return c.json(
            { error: error?.message ?? 'Failed to fetch clips', success: false },
            500
        );
    }
});

export default app;
