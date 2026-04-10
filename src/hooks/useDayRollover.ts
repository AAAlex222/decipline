import { useEffect, useState } from 'react';

function getDelayToNextDay(): number {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 50);
  return Math.max(50, next.getTime() - now.getTime());
}

export function useDayRollover(): number {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let timeoutId: number | undefined;

    const schedule = () => {
      timeoutId = window.setTimeout(() => {
        setTick((value) => value + 1);
        schedule();
      }, getDelayToNextDay());
    };

    const refresh = () => {
      setTick((value) => value + 1);
    };

    schedule();
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);

    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return tick;
}
