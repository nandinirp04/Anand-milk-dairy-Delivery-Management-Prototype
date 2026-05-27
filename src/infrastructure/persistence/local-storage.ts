export const persistenceKeys = {
  auth: "aanand-dairy-auth",
  appState: "aanand-dairy-state-v1",
} as const;

export function isBrowserStorageAvailable() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

export function readJson<T>(key: string, fallback: T): T {
  if (!isBrowserStorageAvailable()) return fallback;

  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T) {
  if (!isBrowserStorageAvailable()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}
