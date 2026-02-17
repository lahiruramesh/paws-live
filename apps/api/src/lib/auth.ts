import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '../db/index.ts';

export const auth = betterAuth({
  baseURL: process.env.API_BASE_URL || 'http://localhost:3001',
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: 'pg',
  }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [expo()],
  trustedOrigins: [
    'pawslive://',
    'exp://*',
    'http://localhost:8081',
    'http://localhost:19006',
  ],
  user: {
    additionalFields: {
      displayName: {
        type: 'string',
        required: false,
      },
      avatarUrl: {
        type: 'string',
        required: false,
      },
      pushToken: {
        type: 'string',
        required: false,
        input: false,
      },
    },
  },
});
