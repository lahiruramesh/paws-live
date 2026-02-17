import { and,eq } from 'drizzle-orm';
import { db } from '../../db/index';
import { cameras,signalingMessages } from '../../db/schema';

export const signalingService = {
  async getCameraById(cameraId: string) {
    const [camera] = await db
      .select()
      .from(cameras)
      .where(eq(cameras.id, cameraId))
      .limit(1);

    return camera;
  },

  async createSignalingMessage(data: {
    cameraId: string;
    fromUserId: string;
    type: 'offer' | 'answer' | 'ice-candidate';
    payload: Record<string, unknown>;
  }) {
    const [message] = await db
      .insert(signalingMessages)
      .values({
        cameraId: data.cameraId,
        fromUserId: data.fromUserId,
        type: data.type,
        payload: data.payload,
      })
      .returning();

    return message;
  },

  async pollMessages(cameraId: string, currentUserId: string) {
    const messages = await db
      .select()
      .from(signalingMessages)
      .where(
        and(
          eq(signalingMessages.cameraId, cameraId),
          eq(signalingMessages.consumed, false)
        )
      )
      .orderBy(signalingMessages.createdAt);

    const forMe = messages.filter((m) => m.fromUserId !== currentUserId);

    if (forMe.length > 0) {
      const ids = forMe.map((m) => m.id);
      for (const id of ids) {
        await db
          .update(signalingMessages)
          .set({ consumed: true })
          .where(eq(signalingMessages.id, id));
      }
    }

    return forMe;
  },
};
