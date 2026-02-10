/**
 * Persist Gira login credentials in localStorage so the user doesn't have to log in every time.
 * Stored data is not encrypted; device access = access to credentials.
 */

const STORAGE_KEY = 'gira_saved_credentials';

export interface SavedCredentials {
  deviceIp: string;
  username: string;
  password: string;
}

export function loadSavedCredentials(): SavedCredentials | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SavedCredentials;
    if (!data?.deviceIp || !data?.username || data?.password == null) return null;
    return data;
  } catch {
    return null;
  }
}

export function saveCredentials(deviceIp: string, username: string, password: string): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ deviceIp, username, password } satisfies SavedCredentials)
    );
  } catch {
    // ignore (e.g. private mode)
  }
}

export function clearSavedCredentials(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function hasSavedCredentials(): boolean {
  return loadSavedCredentials() !== null;
}
