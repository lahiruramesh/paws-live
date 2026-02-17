import { Hono } from 'hono';
import { auth } from '../lib/auth.ts';
import { Context } from 'hono';

const app = new Hono();

app.get('/me', async (c: Context) => {
  const session = c.get('session');
  return c.json({ data: session.user, success: true });
});

app.patch('/me', async (c: Context) => {
  const body = await c.req.json();
  const { displayName, avatarUrl, pushToken } = body;

  const updated = await auth.api.updateUser({
    headers: c.req.raw.headers,
    body: {
      ...(displayName !== undefined && { displayName }),
      ...(avatarUrl !== undefined && { avatarUrl }),
      ...(pushToken !== undefined && { pushToken }),
    },
  });

  return c.json({ data: updated, success: true });
});

export default app;
