import { zValidator } from '@hono/zod-validator';
import { and,eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { db } from '../db/index.ts';
import { cameras,signalingMessages } from '../db/schema.ts';

const signalSchema = z.object({
  cameraId: z.string().uuid(),
  type: z.enum(['offer', 'answer', 'ice-candidate']),
  payload: z.record(z.unknown()),
});

const app = new Hono();

app.post('/', zValidator('json', signalSchema), async (c) => {
  const userId = c.get('userId') as string;
  const body = c.req.valid('json');

  const [camera] = await db
    .select()
    .from(cameras)
    .where(eq(cameras.id, body.cameraId))
    .limit(1);

  if (!camera) {
    return c.json({ error: 'Camera not found', success: false }, 404);
  }

  const [message] = await db
    .insert(signalingMessages)
    .values({
      cameraId: body.cameraId,
      fromUserId: userId,
      type: body.type,
      payload: body.payload,
    })
    .returning();

  return c.json({ data: message, success: true }, 201);
});

app.get('/poll/:cameraId', async (c) => {
  const userId = c.get('userId') as string;
  const cameraId = c.req.param('cameraId');

  const messages = await db
    .select()
    .from(signalingMessages)
    .where(
      and(
        eq(signalingMessages.cameraId, cameraId),
        eq(signalingMessages.consumed, false),
      )
    )
    .orderBy(signalingMessages.createdAt);

  const forMe = messages.filter((m) => m.fromUserId !== userId);

  if (forMe.length > 0) {
    const ids = forMe.map((m) => m.id);
    for (const id of ids) {
      await db
        .update(signalingMessages)
        .set({ consumed: true })
        .where(eq(signalingMessages.id, id));
    }
  }

  return c.json({ data: forMe, success: true });
});

export default app;
