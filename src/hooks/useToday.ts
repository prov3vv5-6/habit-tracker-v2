"use client";

import { useEffect, useState } from "react";
import { todayISO } from "@/lib/dates";

// Returns today's date (YYYY-MM-DD) and keeps it fresh so streak counts roll
// over at midnight without a manual refresh. Re-checks every minute and
// whenever the tab regains focus.
export function useToday(): string {
  const [today, setToday] = useState(todayISO);

  useEffect(() => {
    const tick = () => {
      const now = todayISO();
      setToday((prev) => (prev === now ? prev : now));
    };
    const id = setInterval(tick, 60_000);
    const onVisible = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return today;
}
