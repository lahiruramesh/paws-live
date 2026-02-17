import type { ActivityEvent,Camera,SignalingMessage,User,UserSettings } from './types.ts';

export interface ApiResponse<T> {
  data: T;
  success: true;
}

export interface ApiError {
  error: string;
  success: false;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  success: true;
}

export type CreateCameraResponse = ApiResponse<Camera>;
export type GetCamerasResponse = ApiResponse<Camera[]>;
export type GetCameraResponse = ApiResponse<Camera>;

export type GetActivitiesResponse = PaginatedResponse<ActivityEvent>;

export type GetMeResponse = ApiResponse<User>;

export type GetSettingsResponse = ApiResponse<UserSettings>;

export type SignalingResponse = ApiResponse<SignalingMessage>;
export type PollSignalingResponse = ApiResponse<SignalingMessage[]>;
