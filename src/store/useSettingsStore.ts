import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
    showRoomTemperature: boolean;
    setShowRoomTemperature: (show: boolean) => void;

    // Future settings can be added here
    theme: 'dark' | 'light' | 'system';
    setTheme: (theme: 'dark' | 'light' | 'system') => void;
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            showRoomTemperature: true, // Default enabled as requested functionality
            setShowRoomTemperature: (show) => set({ showRoomTemperature: show }),

            theme: 'dark',
            setTheme: (theme) => set({ theme }),
        }),
        {
            name: 'gira-app-settings',
        }
    )
);
