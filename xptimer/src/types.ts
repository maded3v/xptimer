export type Session = {
  id: string;
  activity: string;
  category?: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
  xp: number;
};
