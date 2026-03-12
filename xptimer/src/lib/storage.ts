import type { Session } from "../types";

const KEY = "xp-timer/state/v1";

type StoredState = { sessions: Session[]; totalXp: number };

declare global {
  interface Window {
    electronAPI?: {
      readState: () => Promise<StoredState>;
      writeState: (state: StoredState) => Promise<void>;
      openLogsFolder: () => Promise<void>;
    };
  }
}

export async function loadState(): Promise<StoredState> {
  if (typeof window !== "undefined" && window.electronAPI?.readState) {
    return (await window.electronAPI.readState()) ?? { sessions: [], totalXp: 0 };
  }
  if (typeof localStorage === "undefined") return { sessions: [], totalXp: 0 };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { sessions: [], totalXp: 0 };
    const parsed = JSON.parse(raw);
    return {
      sessions: parsed.sessions || [],
      totalXp: parsed.totalXp || 0,
    };
  } catch (e) {
    console.warn("Failed to load state", e);
    return { sessions: [], totalXp: 0 };
  }
}

export async function saveState(state: StoredState) {
  if (typeof window !== "undefined" && window.electronAPI?.writeState) {
    await window.electronAPI.writeState(state);
    return;
  }
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(state));
}
