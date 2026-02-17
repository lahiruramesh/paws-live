import { zValidator } from '@hono/zod-validator';
import { updateUserSettingsSchema } from '@pawslive/shared';
import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { db } from '../db/index.ts';
import { userSettings } from '../db/schema.ts';

const app = new Hono();

app.get('/', async (c) => {
  const userId = c.get('userId') as string;

  let [settings] = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);

  if (!settings) {
    [settings] = await db
      .insert(userSettings)
      .values({
        userId,
        barkNotificationsEnabled: true,
        movementNotificationsEnabled: true,
      })
      .returning();
  }

  return c.json({ data: settings, success: true });
});

app.patch('/', zValidator('json', updateUserSettingsSchema), async (c) => {
  const userId = c.get('userId') as string;
  const body = c.req.valid('json');

  const [updated] = await db
    .update(userSettings)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(userSettings.userId, userId))
    .returning();

  if (!updated) {
    return c.json({ error: 'Settings not found', success: false }, 404);
  }

  return c.json({ data: updated, success: true });
});

export default app;
