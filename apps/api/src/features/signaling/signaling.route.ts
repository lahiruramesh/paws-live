import { Hono } from 'hono';
import { z } from 'zod';
import type { AppVariables } from '../../types/index';
import { signalingService } from './signaling.service';

const signalSchema = z.object({
  cameraId: z.string().uuid(),
  type: z.enum(['offer', 'answer', 'ice-candidate']),
  payload: z.record(z.unknown()),
});

const app = new Hono<{ Variables: AppVariables }>();

app.post('/', async (c) => {
  const userId = c.get('user')!.id;
  const json = await c.req.json();
  const body = signalSchema.parse(json);

  const camera = await signalingService.getCameraById(body.cameraId);

  if (!camera) {
    return c.json({ error: 'Camera not found', success: false }, 404);
  }

  const message = await signalingService.createSignalingMessage({
    cameraId: body.cameraId,
    fromUserId: userId,
    type: body.type,
    payload: body.payload,
  });

  return c.json({ data: message, success: true }, 201);
});

app.get('/poll/:cameraId', async (c) => {
  const userId = c.get('user')!.id;
  const cameraId = c.req.param('cameraId');

  const messages = await signalingService.pollMessages(cameraId, userId);

  return c.json({ data: messages, success: true });
});

export default app;
