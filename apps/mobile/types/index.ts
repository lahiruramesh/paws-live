export interface User {
  _id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  pushToken?: string;
  clerkUserId: string;
}

export interface Camera {
  _id: string;
  userId: string;
  name: string;
  location?: string;
  livekitRoomName: string;
  isOnline: boolean;
  lastSeenAt?: number;
}

export interface ActivityEvent {
  _id: string;
  cameraId: string;
  eventType: 'bark' | 'movement' | 'offline';
  confidence?: number;
  videoClipStorageId?: string;
  thumbnailStorageId?: string;
  metadata?: any;
  _creationTime: number;
}

export interface CameraShare {
  _id: string;
  cameraId: string;
  sharedWithUserId: string;
  permissionLevel: 'view' | 'control';
}

export interface UserSettings {
  _id: string;
  userId: string;
  barkNotificationsEnabled: boolean;
  movementNotificationsEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}