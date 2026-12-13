"use client";
import { useEffect, useState } from "react";

export const focusSeconds = 15 * 60;
type Focus = { taskId: string; remaining: number; endAt: number | null };

function remainingSeconds(focus: Focus | null) {
  if (!focus) return focusSeconds;
  return focus.endAt === null ? focus.remaining : Math.max(0, Math.ceil((focus.endAt - Date.now()) / 1000));
}

export function focusTime(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function useFocusTimer(storageKey = "studab27:focus:v1") {
  const [focus, setFocus] = useState<Focus | null>(null);
  const [seconds, setSeconds] = useState(focusSeconds);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || "null");
      if (saved && typeof saved.taskId === "string" && Number.isFinite(saved.remaining)
          && saved.remaining >= 0 && saved.remaining <= focusSeconds
          && (saved.endAt === null || Number.isFinite(saved.endAt))) {
        setFocus(saved);
        setSeconds(remainingSeconds(saved));
      }
    } catch { /* The timer also works without browser storage. */ }
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify(focus)); } catch { /* Storage is optional. */ }
  }, [focus, ready, storageKey]);

  useEffect(() => {
    if (!focus?.endAt) return;
    const tick = () => setSeconds(remainingSeconds(focus));
    tick();
    const interval = window.setInterval(() => {
      const remaining = remainingSeconds(focus);
      setSeconds(remaining);
      if (!remaining) window.clearInterval(interval);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [focus]);

  function start(taskId: string) {
    setFocus({ taskId, remaining: focusSeconds, endAt: Date.now() + focusSeconds * 1000 });
    setSeconds(focusSeconds);
  }

  function toggle() {
    if (!focus) return;
    const remaining = remainingSeconds(focus);
    if (!remaining) return;
    setFocus({ ...focus, remaining, endAt: focus.endAt === null ? Date.now() + remaining * 1000 : null });
    setSeconds(remaining);
  }

  function reset() {
    setFocus(null);
    setSeconds(focusSeconds);
  }

  return { ready, focus, seconds, start, toggle, reset };
}
