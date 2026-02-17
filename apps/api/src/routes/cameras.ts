import { zValidator } from '@hono/zod-validator';
import { createCameraSchema,updateCameraSchema } from '@pawslive/shared';
import { and,eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { db } from '../db/index.ts';
import { cameras } from '../db/schema.ts';

const app = new Hono();

app.get('/', async (c) => {
  const userId = c.get('userId') as string;

  const result = await db
    .select()
    .from(cameras)
    .where(eq(cameras.userId, userId));

  return c.json({ data: result, success: true });
});

app.get('/:id', async (c) => {
  const userId = c.get('userId') as string;
  const id = c.req.param('id');

  const [camera] = await db
    .select()
    .from(cameras)
    .where(and(eq(cameras.id, id), eq(cameras.userId, userId)))
    .limit(1);

  if (!camera) {
    return c.json({ error: 'Camera not found', success: false }, 404);
  }

  return c.json({ data: camera, success: true });
});

app.post('/', zValidator('json', createCameraSchema), async (c) => {
  const userId = c.get('userId') as string;
  const body = c.req.valid('json');

  const [camera] = await db
    .insert(cameras)
    .values({
      userId,
      name: body.name,
      location: body.location,
    })
    .returning();

  return c.json({ data: camera, success: true }, 201);
});

app.patch('/:id', zValidator('json', updateCameraSchema), async (c) => {
  const userId = c.get('userId') as string;
  const id = c.req.param('id');
  const body = c.req.valid('json');

  const [updated] = await db
    .update(cameras)
    .set({ ...body, updatedAt: new Date() })
    .where(and(eq(cameras.id, id), eq(cameras.userId, userId)))
    .returning();

  if (!updated) {
    return c.json({ error: 'Camera not found', success: false }, 404);
  }

  return c.json({ data: updated, success: true });
});

app.delete('/:id', async (c) => {
  const userId = c.get('userId') as string;
  const id = c.req.param('id');

  const [deleted] = await db
    .delete(cameras)
    .where(and(eq(cameras.id, id), eq(cameras.userId, userId)))
    .returning();

  if (!deleted) {
    return c.json({ error: 'Camera not found', success: false }, 404);
  }

  return c.json({ success: true });
});

export default app;
