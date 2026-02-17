import { paginationSchema } from '@pawslive/shared';
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppVariables } from '../../types';
import { activityService } from './activity.service';

const querySchema = paginationSchema.extend({
  cameraId: z.string().uuid().optional(),
});

const app = new Hono<{ Variables: AppVariables }>();

app.get('/', async (c) => {
  const userId = c.get('user')!.id;
  const query = c.req.query();
  const { page, limit, cameraId } = querySchema.parse(query);

  const cameraIds = await activityService.getUserCameraIds(userId);

  if (cameraIds.length === 0) {
    return c.json({ data: [], total: 0, page, limit, success: true as const });
  }

  const { events, total } = await activityService.getActivities({
    cameraIds,
    cameraId,
    page,
    limit,
  });

  return c.json({
    data: events,
    total,
    page,
    limit,
    success: true as const,
  });
});

app.get('/:id', async (c) => {
  const id = c.req.param('id');

  const event = await activityService.getActivityById(id);

  if (!event) {
    return c.json({ error: 'Activity not found', success: false }, 404);
  }

  return c.json({ data: event, success: true });
});

export default app;
