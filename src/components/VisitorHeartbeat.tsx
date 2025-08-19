"use client";
import { useEffect } from "react";

const KEY = "dn_visit_session_id";

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(KEY);
  if (!id) {
    const randomId = typeof crypto !== "undefined" && (crypto as any).randomUUID
      ? (crypto as any).randomUUID()
      : `sid_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
    id = randomId;
    localStorage.setItem(KEY, randomId);
  }
  return id as string;
}

export default function VisitorHeartbeat() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sessionId = getOrCreateSessionId();
    let stopped = false;

    async function ping() {
      try {
        const init: RequestInit = {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
          keepalive: true,
        };
  // Use a generic path to avoid ad blockers
  await fetch("/api/metrics/visit", init);
      } catch {}
    }

    // initial ping and then every 10 minutes (and only when tab is visible)
    ping();
    const iv = setInterval(() => {
      if (!stopped && document.visibilityState === "visible") ping();
    }, 10 * 60 * 1000);

    // on visibility change, ping when coming back
    const onVis = () => { if (document.visibilityState === "visible") ping(); };
    document.addEventListener("visibilitychange", onVis);

    return () => { stopped = true; clearInterval(iv); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return null;
}
