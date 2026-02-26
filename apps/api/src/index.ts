import { serve } from '@hono/node-server';
import 'dotenv/config';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import activitiesRoute from './features/activities/activity.route.ts';
import bedrockRoute from './features/bedrock/bedrock.route.ts';
import cameraSharesRoute from './features/camera-shares/camera-share.route.ts';
import camerasRoute from './features/cameras/camera.route.ts';
import clipsRoute from './features/clips/clips.route.ts';
import novaSonicRoute from './features/nova-sonic/nova-sonic.route.ts';
import settingsRoute from './features/settings/setting.route.ts';
import signalingRoute from './features/signaling/signaling.route.ts';
import usersRoute from './features/users/user.route.ts';
import { auth } from './lib/auth.ts';
import { requireAuth, sessionMiddleware } from './middleware/auth.ts';
import type { AppVariables } from './types/index.ts';

const app = new Hono<{ Variables: AppVariables }>();

app.use('*', logger());

app.use(
  '/api/auth/*',
  cors({
    origin: ['http://localhost:8081', 'http://localhost:19006', 'pawslive://'],
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['POST', 'GET', 'OPTIONS'],
    exposeHeaders: ['Content-Length'],
    maxAge: 600,
    credentials: true,
  })
);

app.use(
  '*',
  cors({
    origin: ['http://localhost:8081', 'http://localhost:19006', 'pawslive://'],
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['POST', 'GET', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  })
);

app.get('/health', (c) => c.json({ status: 'ok' }));

app.on(['POST', 'GET'], '/api/auth/**', (c) => auth.handler(c.req.raw));

app.use('*', sessionMiddleware);

app.use('/api/*', requireAuth);
app.route('/api/cameras', camerasRoute);
app.route('/api/activities', activitiesRoute);
app.route('/api/settings', settingsRoute);
app.route('/api/users', usersRoute);
app.route('/api/camera-shares', cameraSharesRoute);
app.route('/api/signaling', signalingRoute);
app.route('/api/bedrock', bedrockRoute);
app.route('/api/nova-sonic', novaSonicRoute);
app.route('/api/clips', clipsRoute);

const port = parseInt(process.env.PORT || '3001');
console.log(`Server running on http://localhost:${port}`);
serve({ fetch: app.fetch, port });
