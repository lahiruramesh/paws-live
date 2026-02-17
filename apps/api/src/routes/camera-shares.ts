import { zValidator } from '@hono/zod-validator';
import { createCameraShareSchema } from '@pawslive/shared';
import { and,eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { db } from '../db/index.ts';
import { cameras,cameraShares } from '../db/schema.ts';

const app = new Hono();

app.get('/', async (c) => {
  const userId = c.get('userId') as string;

  const userCameras = await db
    .select({ id: cameras.id })
    .from(cameras)
    .where(eq(cameras.userId, userId));

  const cameraIds = userCameras.map((cam) => cam.id);

  if (cameraIds.length === 0) {
    return c.json({ data: [], success: true });
  }

  const shares = await db
    .select()
    .from(cameraShares);

  const filtered = shares.filter((s) => cameraIds.includes(s.cameraId));

  return c.json({ data: filtered, success: true });
});

app.post('/', zValidator('json', createCameraShareSchema), async (c) => {
  const userId = c.get('userId') as string;
  const body = c.req.valid('json');

  const [camera] = await db
    .select()
    .from(cameras)
    .where(and(eq(cameras.id, body.cameraId), eq(cameras.userId, userId)))
    .limit(1);

  if (!camera) {
    return c.json({ error: 'Camera not found or not owned by you', success: false }, 404);
  }

  const [share] = await db
    .insert(cameraShares)
    .values({
      cameraId: body.cameraId,
      sharedWithUserId: body.sharedWithUserId,
      permissionLevel: body.permissionLevel,
    })
    .returning();

  return c.json({ data: share, success: true }, 201);
});

app.delete('/:id', async (c) => {
  const id = c.req.param('id');

  const [deleted] = await db
    .delete(cameraShares)
    .where(eq(cameraShares.id, id))
    .returning();

  if (!deleted) {
    return c.json({ error: 'Share not found', success: false }, 404);
  }

  return c.json({ success: true });
});

export default app;
