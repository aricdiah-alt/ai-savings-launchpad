import { useEffect, useMemo, useState } from "react";

const STORAGE_PREFIX = "ai_masterclass_countdown_v1";

export function getCountdownDeadline(storageKey: string, durationSeconds: number, now = Date.now()) {
  const existing = Number(window.localStorage.getItem(storageKey));
  if (Number.isFinite(existing) && existing > 0) return existing;
  const deadline = now + durationSeconds * 1000;
  window.localStorage.setItem(storageKey, String(deadline));
  return deadline;
}

export function getRemainingSeconds(deadline: number, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function useCountdown(durationMinutes: number) {
  const durationSeconds = Math.max(60, Math.round(durationMinutes * 60));
  const storageKey = `${STORAGE_PREFIX}_${durationSeconds}`;
  const [remaining, setRemaining] = useState(durationSeconds);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const deadline = getCountdownDeadline(storageKey, durationSeconds);
    const update = () => {
      const next = getRemainingSeconds(deadline);
      setRemaining(next);
      setExpired(next === 0);
    };
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [durationSeconds, storageKey]);

  return useMemo(
    () => ({
      hours: Math.floor(remaining / 3600),
      minutes: Math.floor((remaining % 3600) / 60),
      seconds: remaining % 60,
      expired,
    }),
    [remaining, expired],
  );
}
