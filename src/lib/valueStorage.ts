import type { DataPointValue } from '../types/gira';

/**
 * Persist Gira function values in localStorage for instant offline/startup access.
 */

const STORAGE_KEY = 'gira_saved_values';

export function loadSavedValues(): Record<string, DataPointValue> {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        return JSON.parse(raw);
    } catch {
        return {};
    }
}

export function saveValues(values: Record<string, DataPointValue>): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    } catch {
        // ignore
    }
}

export function clearSavedValues(): void {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch {
        // ignore
    }
}
