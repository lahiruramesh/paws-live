import { paginationSchema } from '@pawslive/shared';
import { and,count,desc,eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { db } from '../db/index.ts';
import { activityEvents,cameras } from '../db/schema.ts';
import type { AppVariables } from '../types/index.ts';

const querySchema = paginationSchema.extend({
  cameraId: z.string().uuid().optional(),
});

const app = new Hono<{ Variables: AppVariables }>();

app.get('/', async (c) => {
  const user = c.get('user');
  if (!user) {
    return c.json({ error: 'Unauthorized', success: false }, 401);
  }
  const userId = user.id;
  const query = c.req.query();
  const { page, limit, cameraId } = querySchema.parse(query);
  const offset = (page - 1) * limit;

  const userCameras = await db
    .select({ id: cameras.id })
    .from(cameras)
    .where(eq(cameras.userId, userId));

  const cameraIds = userCameras.map((cam) => cam.id);

  if (cameraIds.length === 0) {
    return c.json({ data: [], total: 0, page, limit, success: true as const });
  }

  const conditions = cameraId
    ? and(eq(activityEvents.cameraId, cameraId))
    : undefined;

  const [totalResult] = await db
    .select({ count: count() })
    .from(activityEvents)
    .where(conditions);

  const events = await db
    .select()
    .from(activityEvents)
    .where(conditions)
    .orderBy(desc(activityEvents.createdAt))
    .limit(limit)
    .offset(offset);

  return c.json({
    data: events,
    total: totalResult.count,
    page,
    limit,
    success: true as const,
  });
});

app.get('/:id', async (c) => {
  const id = c.req.param('id');

  const [event] = await db
    .select()
    .from(activityEvents)
    .where(eq(activityEvents.id, id))
    .limit(1);

  if (!event) {
    return c.json({ error: 'Activity not found', success: false }, 404);
  }

  return c.json({ data: event, success: true });
});

export default app;
