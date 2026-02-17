import { createCameraShareSchema } from '@pawslive/shared';
import { Hono } from 'hono';
import type { AppVariables } from '../../types/index';
import { cameraShareService } from './camera-share.service';

const app = new Hono<{ Variables: AppVariables }>();

app.get('/', async (c) => {
  const userId = c.get('user')!.id;

  const cameraIds = await cameraShareService.getUserCameraIds(userId);
  const shares = await cameraShareService.getSharesForCameras(cameraIds);

  return c.json({ data: shares, success: true });
});

app.post('/', async (c) => {
  const userId = c.get('user')!.id;
  const json = await c.req.json();
  const body = createCameraShareSchema.parse(json);

  const camera = await cameraShareService.getCameraByIdAndOwner(body.cameraId, userId);

  if (!camera) {
    return c.json(
      { error: 'Camera not found or not owned by you', success: false },
      404
    );
  }

  const share = await cameraShareService.createShare({
    cameraId: body.cameraId,
    sharedWithUserId: body.sharedWithUserId,
    permissionLevel: body.permissionLevel,
  });

  return c.json({ data: share, success: true }, 201);
});

app.delete('/:id', async (c) => {
  const id = c.req.param('id');

  const deleted = await cameraShareService.deleteShare(id);

  if (!deleted) {
    return c.json({ error: 'Share not found', success: false }, 404);
  }

  return c.json({ success: true });
});

export default app;
