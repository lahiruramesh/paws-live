import type {
  ApiResponse,
  GetActivitiesResponse,
  GetCamerasResponse,
  GetMeResponse,
  GetSettingsResponse,
} from '@pawslive/shared';
import type { Camera, CameraShare, User } from '@pawslive/shared';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: { ...headers, ...(options?.headers as Record<string, string>) },
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  getMe() {
    return this.request<GetMeResponse>('/api/users/me');
  }

  updateMe(data: Partial<Pick<User, 'displayName' | 'avatarUrl' | 'pushToken'>>) {
    return this.request<ApiResponse<User>>('/api/users/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  getCameras() {
    return this.request<GetCamerasResponse>('/api/cameras');
  }

  getCamera(id: string) {
    return this.request<ApiResponse<Camera>>(`/api/cameras/${id}`);
  }

  createCamera(data: { name: string; location?: string }) {
    return this.request<ApiResponse<Camera>>('/api/cameras', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  updateCamera(id: string, data: Partial<Pick<Camera, 'name' | 'location' | 'isOnline'>>) {
    return this.request<ApiResponse<Camera>>(`/api/cameras/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  deleteCamera(id: string) {
    return this.request<{ success: true }>(`/api/cameras/${id}`, {
      method: 'DELETE',
    });
  }

  getActivities(params?: { cameraId?: string; page?: number; limit?: number }) {
    const searchParams = new URLSearchParams();
    if (params?.cameraId) searchParams.set('cameraId', params.cameraId);
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    const qs = searchParams.toString();
    return this.request<GetActivitiesResponse>(`/api/activities${qs ? `?${qs}` : ''}`);
  }

  getSettings() {
    return this.request<GetSettingsResponse>('/api/settings');
  }

  updateSettings(data: Record<string, unknown>) {
    return this.request<GetSettingsResponse>('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  createCameraShare(data: { cameraId: string; sharedWithUserId: string; permissionLevel: 'view' | 'control' }) {
    return this.request<ApiResponse<CameraShare>>('/api/camera-shares', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  deleteCameraShare(id: string) {
    return this.request<{ success: true }>(`/api/camera-shares/${id}`, {
      method: 'DELETE',
    });
  }

  sendSignal(data: { cameraId: string; type: 'offer' | 'answer' | 'ice-candidate'; payload: Record<string, unknown> }) {
    return this.request<ApiResponse<unknown>>('/api/signaling', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  pollSignals(cameraId: string) {
    return this.request<ApiResponse<Array<{ id: string; type: string; payload: any; fromUserId: string }>>>(
      `/api/signaling/poll/${cameraId}`
    );
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
