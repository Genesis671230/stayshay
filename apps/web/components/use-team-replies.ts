"use client";

import { useEffect, useRef } from "react";

const key = (id: string) => `ss_team_at:${id}`;
const seenAt = (id: string) => {
  try {
    return localStorage.getItem(key(id)) ?? "";
  } catch {
    return "";
  }
};
/** Everything up to `at` is already on screen. */
export function markSeen(id: string, at: string) {
  try {
    localStorage.setItem(key(id), at);
  } catch {}
}

/** Brings a person's answers (typed in Telegram) into an open chat: every 4 s while one is expected, 20 s otherwise. */
export function useTeamReplies(id: string | null, active: boolean, waiting: boolean, onReply: (texts: string[]) => void) {
  const cb = useRef(onReply);
  cb.current = onReply;
  useEffect(() => {
    if (!id || !(active || waiting)) return;
    let stop = false;
    const check = async () => {
      if (document.hidden) return;
      const j = (await fetch(`/api/agent?id=${id}`, { cache: "no-store" }).then((r) => r.json()).catch(() => null)) as { chat?: { transcript?: { text: string; at: string; by?: string }[] } } | null;
      if (stop) return;
      const last = seenAt(id);
      const fresh = (j?.chat?.transcript ?? []).filter((t) => t.by === "team" && t.at > last);
      if (!fresh.length) return;
      markSeen(id, fresh[fresh.length - 1].at);
      cb.current(fresh.map((t) => t.text));
    };
    void check();
    const t = setInterval(check, waiting ? 4000 : 20_000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [id, active, waiting]);
}
