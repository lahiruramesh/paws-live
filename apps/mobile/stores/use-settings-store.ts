import { apiClient } from '@/services/api-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface SettingsState {
    barkAlerts: boolean;
    movementAlerts: boolean;
    quietHoursEnabled: boolean;
    quietStart: string; // '22:00'
    quietEnd: string;   // '08:00'
    // Actions
    setBarkAlerts: (v: boolean) => Promise<void>;
    setMovementAlerts: (v: boolean) => Promise<void>;
    setQuietHours: (start: string, end: string, enabled: boolean) => Promise<void>;
    syncFromApi: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set, get) => ({
            barkAlerts: true,
            movementAlerts: true,
            quietHoursEnabled: false,
            quietStart: '22:00',
            quietEnd: '08:00',

            setBarkAlerts: async (barkAlerts) => {
                set({ barkAlerts });
                try {
                    await apiClient.updateSettings({ barkAlerts });
                } catch { /* graceful — local toggle always applies */ }
            },

            setMovementAlerts: async (movementAlerts) => {
                set({ movementAlerts });
                try {
                    await apiClient.updateSettings({ movementAlerts });
                } catch { /* graceful */ }
            },

            setQuietHours: async (quietStart, quietEnd, quietHoursEnabled) => {
                set({ quietStart, quietEnd, quietHoursEnabled });
                try {
                    await apiClient.updateSettings({ quietStart, quietEnd, quietHoursEnabled });
                } catch { /* graceful */ }
            },

            syncFromApi: async () => {
                try {
                    const { data } = await apiClient.getSettings();
                    if (!data) return;
                    set({
                        barkAlerts: (data as any).barkAlerts ?? get().barkAlerts,
                        movementAlerts: (data as any).movementAlerts ?? get().movementAlerts,
                        quietHoursEnabled: (data as any).quietHoursEnabled ?? get().quietHoursEnabled,
                        quietStart: (data as any).quietStart ?? get().quietStart,
                        quietEnd: (data as any).quietEnd ?? get().quietEnd,
                    });
                } catch { /* network unavailable — use persisted values */ }
            },
        }),
        {
            name: 'settings-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
