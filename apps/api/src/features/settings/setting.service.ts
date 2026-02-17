import { eq } from 'drizzle-orm';
import { db } from '../../db/index';
import { userSettings } from '../../db/schema';

export const settingService = {
  async getUserSettings(userId: string) {
    let [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1);

    if (!settings) {
      [settings] = await db
        .insert(userSettings)
        .values({
          userId,
          barkNotificationsEnabled: true,
          movementNotificationsEnabled: true,
        })
        .returning();
    }

    return settings;
  },

  async updateUserSettings(
    userId: string,
    data: {
      barkNotificationsEnabled?: boolean;
      movementNotificationsEnabled?: boolean;
      videoQuality?: 'low' | 'medium' | 'high';
    }
  ) {
    const [updated] = await db
      .update(userSettings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(userSettings.userId, userId))
      .returning();

    return updated;
  },
};
