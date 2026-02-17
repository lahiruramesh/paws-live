export interface User {
  id: string;
  email: string;
  name: string;
  displayName?: string;
  avatarUrl?: string;
  pushToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Camera {
  id: string;
  userId: string;
  name: string;
  location?: string;
  isOnline: boolean;
  lastSeenAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type ActivityEventType = 'bark' | 'movement' | 'offline';

export interface ActivityEvent {
  id: string;
  cameraId: string;
  eventType: ActivityEventType;
  confidence?: number;
  videoClipUrl?: string;
  thumbnailUrl?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export type PermissionLevel = 'view' | 'control';

export interface CameraShare {
  id: string;
  cameraId: string;
  sharedWithUserId: string;
  permissionLevel: PermissionLevel;
  createdAt: Date;
}

export interface UserSettings {
  id: string;
  userId: string;
  barkNotificationsEnabled: boolean;
  movementNotificationsEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  updatedAt: Date;
}

export type SignalingMessageType = 'offer' | 'answer' | 'ice-candidate';

export interface SignalingMessage {
  id: string;
  cameraId: string;
  fromUserId: string;
  type: SignalingMessageType;
  payload: Record<string, unknown>;
  consumed: boolean;
  createdAt: Date;
}
