import type { Session } from "../types";

const KEY = "xp-timer/state/v1";

type StoredState = { sessions: Session[]; totalXp: number };

export function loadState(): StoredState {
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

export function saveState(state: StoredState) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(state));
}
