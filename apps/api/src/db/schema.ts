import { boolean, index, jsonb, pgTable, real, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const cameras = pgTable('cameras', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  location: text('location'),
  isOnline: boolean('is_online').default(false).notNull(),
  lastSeenAt: timestamp('last_seen_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('cameras_user_id_idx').on(table.userId),
]);

export const activityEvents = pgTable('activity_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  cameraId: uuid('camera_id').notNull().references(() => cameras.id, { onDelete: 'cascade' }),
  eventType: text('event_type', { enum: ['bark', 'movement', 'offline'] }).notNull(),
  confidence: real('confidence'),
  videoClipUrl: text('video_clip_url'),
  thumbnailUrl: text('thumbnail_url'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('activity_events_camera_id_idx').on(table.cameraId),
  index('activity_events_created_at_idx').on(table.createdAt),
]);

export const cameraShares = pgTable('camera_shares', {
  id: uuid('id').defaultRandom().primaryKey(),
  cameraId: uuid('camera_id').notNull().references(() => cameras.id, { onDelete: 'cascade' }),
  sharedWithUserId: text('shared_with_user_id').notNull(),
  permissionLevel: text('permission_level', { enum: ['view', 'control'] }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('camera_shares_camera_id_idx').on(table.cameraId),
  index('camera_shares_user_id_idx').on(table.sharedWithUserId),
]);

export const userSettings = pgTable('user_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull().unique(),
  barkNotificationsEnabled: boolean('bark_notifications_enabled').default(true).notNull(),
  movementNotificationsEnabled: boolean('movement_notifications_enabled').default(true).notNull(),
  quietHoursStart: text('quiet_hours_start'),
  quietHoursEnd: text('quiet_hours_end'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const signalingMessages = pgTable('signaling_messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  cameraId: uuid('camera_id').notNull().references(() => cameras.id, { onDelete: 'cascade' }),
  fromUserId: text('from_user_id').notNull(),
  type: text('type', { enum: ['offer', 'answer', 'ice-candidate'] }).notNull(),
  payload: jsonb('payload').notNull(),
  consumed: boolean('consumed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('signaling_camera_id_idx').on(table.cameraId),
  index('signaling_consumed_idx').on(table.consumed),
]);
