"use client";

import { useEffect } from "react";

// Server-side checks control access. Recheck an already open tab as well.
export default function AccessMonitor() {
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function check() {
      if (document.hidden) return;
      try {
        const response = await fetch("/private/access", { cache: "no-store", signal });
        if (response.status === 401 && !signal.aborted) window.location.replace("/s/invalid");
      } catch {
        // A temporarily offline client will be checked again when it reconnects.
      }
    }
    const timer = window.setInterval(check, 5_000);
    document.addEventListener("visibilitychange", check, { signal });
    window.addEventListener("pageshow", check, { signal });
    window.addEventListener("online", check, { signal });
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, []);
  return null;
}
