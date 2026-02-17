import { and,count,desc,eq } from 'drizzle-orm';
import { db } from '../../db/index';
import { activityEvents,cameras } from '../../db/schema';

export const activityService = {
  async getUserCameraIds(userId: string): Promise<string[]> {
    const userCameras = await db
      .select({ id: cameras.id })
      .from(cameras)
      .where(eq(cameras.userId, userId));

    return userCameras.map((cam) => cam.id);
  },

  async getActivities(params: {
    cameraIds: string[];
    cameraId?: string;
    page: number;
    limit: number;
  }) {
    const { cameraIds, cameraId, page, limit } = params;
    const offset = (page - 1) * limit;

    if (cameraIds.length === 0) {
      return { events: [], total: 0 };
    }

    const conditions = cameraId
      ? and(eq(activityEvents.cameraId, cameraId))
      : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(activityEvents)
      .where(conditions);

    const events = await db
      .select()
      .from(activityEvents)
      .where(conditions)
      .orderBy(desc(activityEvents.createdAt))
      .limit(limit)
      .offset(offset);

    return { events, total: totalResult.count };
  },

  async getActivityById(id: string) {
    const [event] = await db
      .select()
      .from(activityEvents)
      .where(eq(activityEvents.id, id))
      .limit(1);

    return event;
  },
};
