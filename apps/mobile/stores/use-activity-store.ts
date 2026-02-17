import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface ActivityEvent {
  _id: string;
  cameraId: string;
  eventType: 'bark' | 'movement' | 'offline';
  confidence?: number;
  videoClipStorageId?: string;
  thumbnailStorageId?: string;
  metadata?: any;
  _creationTime: number;
}

interface ActivityState {
  events: ActivityEvent[];
  isLoading: boolean;
  setEvents: (events: ActivityEvent[]) => void;
  addEvent: (event: ActivityEvent) => void;
  setLoading: (loading: boolean) => void;
  clearEvents: () => void;
}

export const useActivityStore = create<ActivityState>()(
  persist(
    (set) => ({
      events: [],
      isLoading: false,
      setEvents: (events) => set({ events }),
      addEvent: (event) => set((state) => ({
        events: [event, ...state.events].slice(0, 100) // Keep last 100 events
      })),
      setLoading: (isLoading) => set({ isLoading }),
      clearEvents: () => set({ events: [] }),
    }),
    {
      name: 'activity-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        events: state.events.slice(0, 50), // Only persist recent events
      }),
    }
  )
);