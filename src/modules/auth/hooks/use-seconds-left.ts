import { useEffect, useState } from 'react';

const TICK_MS = 250;

/** Counts down to `expiresAt` (milliseconds); 0 once it has passed. */
export function useSecondsLeft(expiresAt: number): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  return Math.max(0, Math.floor((expiresAt - now) / 1000));
}
