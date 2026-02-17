import { updateUserSettingsSchema } from '@pawslive/shared';
import { Hono } from 'hono';
import type { AppVariables } from '../../types/index';
import { settingService } from './setting.service';

const app = new Hono<{ Variables: AppVariables }>();

app.get('/', async (c) => {
  const userId = c.get('user')!.id;
  const settings = await settingService.getUserSettings(userId);
  return c.json({ data: settings, success: true });
});

app.patch('/', async (c) => {
  const userId = c.get('user')!.id;
  const json = await c.req.json();
  const body = updateUserSettingsSchema.parse(json);

  const updated = await settingService.updateUserSettings(userId, body);

  if (!updated) {
    return c.json({ error: 'Settings not found', success: false }, 404);
  }

  return c.json({ data: updated, success: true });
});

export default app;
