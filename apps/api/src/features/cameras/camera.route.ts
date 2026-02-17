import { createCameraSchema,updateCameraSchema } from '@pawslive/shared';
import { Hono } from 'hono';
import type { AppVariables } from '../../types/index';
import { cameraService } from './camera.service';

const app = new Hono<{ Variables: AppVariables }>();

app.get('/', async (c) => {
  const userId = c.get('user')!.id;
  const result = await cameraService.getUserCameras(userId);
  return c.json({ data: result, success: true });
});

app.get('/:id', async (c) => {
  const userId = c.get('user')!.id;
  const id = c.req.param('id');

  const camera = await cameraService.getCameraById(id, userId);

  if (!camera) {
    return c.json({ error: 'Camera not found', success: false }, 404);
  }

  return c.json({ data: camera, success: true });
});

app.post('/', async (c) => {
  const userId = c.get('user')!.id;
  const json = await c.req.json();
  const body = createCameraSchema.parse(json);

  const camera = await cameraService.createCamera({
    userId,
    name: body.name,
    location: body.location,
  });

  return c.json({ data: camera, success: true }, 201);
});

app.patch('/:id', async (c) => {
  const userId = c.get('user')!.id;
  const id = c.req.param('id');
  const json = await c.req.json();
  const body = updateCameraSchema.parse(json);

  const updated = await cameraService.updateCamera(id, userId, body);

  if (!updated) {
    return c.json({ error: 'Camera not found', success: false }, 404);
  }

  return c.json({ data: updated, success: true });
});

app.delete('/:id', async (c) => {
  const userId = c.get('user')!.id;
  const id = c.req.param('id');

  const deleted = await cameraService.deleteCamera(id, userId);

  if (!deleted) {
    return c.json({ error: 'Camera not found', success: false }, 404);
  }

  return c.json({ success: true });
});

export default app;
