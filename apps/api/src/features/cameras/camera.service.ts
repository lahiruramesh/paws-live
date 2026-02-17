import { and,eq } from 'drizzle-orm';
import { db } from '../../db/index';
import { cameras } from '../../db/schema';

export const cameraService = {
  async getUserCameras(userId: string) {
    const result = await db
      .select()
      .from(cameras)
      .where(eq(cameras.userId, userId));

    return result;
  },

  async getCameraById(id: string, userId: string) {
    const [camera] = await db
      .select()
      .from(cameras)
      .where(and(eq(cameras.id, id), eq(cameras.userId, userId)))
      .limit(1);

    return camera;
  },

  async createCamera(data: { userId: string; name: string; location?: string }) {
    const [camera] = await db
      .insert(cameras)
      .values({
        userId: data.userId,
        name: data.name,
        location: data.location,
      })
      .returning();

    return camera;
  },

  async updateCamera(
    id: string,
    userId: string,
    data: { name?: string; location?: string; isActive?: boolean }
  ) {
    const [updated] = await db
      .update(cameras)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(cameras.id, id), eq(cameras.userId, userId)))
      .returning();

    return updated;
  },

  async deleteCamera(id: string, userId: string) {
    const [deleted] = await db
      .delete(cameras)
      .where(and(eq(cameras.id, id), eq(cameras.userId, userId)))
      .returning();

    return deleted;
  },
};
