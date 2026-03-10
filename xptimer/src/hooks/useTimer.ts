import { useEffect, useRef, useState } from "react";

export function useTimer() {
  const [isRunning, setRunning] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const raf = useRef<number>();

  useEffect(() => {
    if (!isRunning || startedAt === null) return;
    const tick = () => {
      setElapsed(Date.now() - startedAt);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, [isRunning, startedAt]);

  const start = () => {
    if (isRunning) return;
    setStartedAt(Date.now());
    setElapsed(0);
    setRunning(true);
  };

  const pause = () => setRunning(false);

  const stop = () => {
    if (startedAt === null) return null;
    const ended = Date.now();
    const durationMs = ended - startedAt;
    setRunning(false);
    setStartedAt(null);
    setElapsed(0);
    return { startedAt, endedAt: ended, durationMs };
  };

  return { isRunning, elapsed, start, pause, stop };
}
