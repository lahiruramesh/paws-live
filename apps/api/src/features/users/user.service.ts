import { auth } from '../../lib/auth';

export const userService = {
  async updateUser(data: {
    headers: Headers;
    displayName?: string;
    avatarUrl?: string;
    pushToken?: string;
  }) {
    const updated = await auth.api.updateUser({
      headers: data.headers,
      body: {
        ...(data.displayName !== undefined && { displayName: data.displayName }),
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
        ...(data.pushToken !== undefined && { pushToken: data.pushToken }),
      },
    });

    return updated;
  },
};
