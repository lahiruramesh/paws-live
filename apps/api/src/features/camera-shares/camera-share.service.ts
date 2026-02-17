import { and,eq } from 'drizzle-orm';
import { db } from '../../db/index';
import { cameras,cameraShares } from '../../db/schema';

export const cameraShareService = {
  async getUserCameraIds(userId: string): Promise<string[]> {
    const userCameras = await db
      .select({ id: cameras.id })
      .from(cameras)
      .where(eq(cameras.userId, userId));

    return userCameras.map((cam) => cam.id);
  },

  async getSharesForCameras(cameraIds: string[]) {
    if (cameraIds.length === 0) {
      return [];
    }

    const shares = await db.select().from(cameraShares);
    return shares.filter((s) => cameraIds.includes(s.cameraId));
  },

  async getCameraByIdAndOwner(cameraId: string, userId: string) {
    const [camera] = await db
      .select()
      .from(cameras)
      .where(and(eq(cameras.id, cameraId), eq(cameras.userId, userId)))
      .limit(1);

    return camera;
  },

  async createShare(data: {
    cameraId: string;
    sharedWithUserId: string;
    permissionLevel: 'view' | 'control';
  }) {
    const [share] = await db
      .insert(cameraShares)
      .values({
        cameraId: data.cameraId,
        sharedWithUserId: data.sharedWithUserId,
        permissionLevel: data.permissionLevel,
      })
      .returning();

    return share;
  },

  async deleteShare(id: string) {
    const [deleted] = await db
      .delete(cameraShares)
      .where(eq(cameraShares.id, id))
      .returning();

    return deleted;
  },
};
