import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface Camera {
  _id: string;
  name: string;
  location?: string;
  livekitRoomName: string;
  isOnline: boolean;
  lastSeenAt?: number;
}

interface CameraState {
  cameras: Camera[];
  activeCamera: Camera | null;
  isLoading: boolean;
  setCameras: (cameras: Camera[]) => void;
  setActiveCamera: (camera: Camera | null) => void;
  addCamera: (camera: Camera) => void;
  updateCamera: (id: string, updates: Partial<Camera>) => void;
  removeCamera: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useCameraStore = create<CameraState>()(
  persist(
    (set, get) => ({
      cameras: [],
      activeCamera: null,
      isLoading: false,
      setCameras: (cameras) => set({ cameras }),
      setActiveCamera: (camera) => set({ activeCamera: camera }),
      addCamera: (camera) => set((state) => ({
        cameras: [...state.cameras, camera]
      })),
      updateCamera: (id, updates) => set((state) => ({
        cameras: state.cameras.map(cam =>
          cam._id === id ? { ...cam, ...updates } : cam
        ),
        activeCamera: state.activeCamera?._id === id
          ? { ...state.activeCamera, ...updates }
          : state.activeCamera
      })),
      removeCamera: (id) => set((state) => ({
        cameras: state.cameras.filter(cam => cam._id !== id),
        activeCamera: state.activeCamera?._id === id ? null : state.activeCamera
      })),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'camera-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        cameras: state.cameras,
        activeCamera: state.activeCamera,
      }),
    }
  )
);