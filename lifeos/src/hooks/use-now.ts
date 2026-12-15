"use client";

import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Current local time, refreshed every minute. Only use in components rendered
 * in the browser (behind DataGate), never during prerendering.
 */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return { hour: now.getHours(), time: `${pad(now.getHours())}:${pad(now.getMinutes())}` };
}
