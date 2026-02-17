import { Hono } from 'hono';
import type { AppVariables } from '../../types/index';
import { userService } from './user.service';

const app = new Hono<{ Variables: AppVariables }>();

app.get('/me', async (c) => {
  const user = c.get('user');
  return c.json({ data: user, success: true });
});

app.patch('/me', async (c) => {
  const body = await c.req.json();
  const { displayName, avatarUrl, pushToken } = body;

  const updated = await userService.updateUser({
    headers: c.req.raw.headers,
    displayName,
    avatarUrl,
    pushToken,
  });

  return c.json({ data: updated, success: true });
});

export default app;
