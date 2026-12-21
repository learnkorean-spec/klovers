import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { LearningLanguage } from "@/lib/learning";

/** A Buda student's own progress, kept on her account (user_metadata.buda). No table needed. */
export type BudaProgress = { done: number[]; heard: string[] };

export function useBudaProgress() {
  const [progress, setProgress] = useState<BudaProgress>({ done: [], heard: [] });
  const [language, setLanguage] = useState<LearningLanguage | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const latest = useRef(progress);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: { session }, error: sessionErr } = await supabase.auth.getSession(); if (sessionErr) console.error("[budaProgress] session:", sessionErr);
      if (!session || cancelled) return;
      // Ask the server, not the cached token: progress may come from another phone.
      const { data, error: dataErr } = await supabase.auth.getUser(); if (dataErr) console.error("[budaProgress] data:", dataErr);
      if (cancelled || !data.user) return;
      const meta = data.user.user_metadata ?? {};
      latest.current = { done: meta.buda?.done ?? [], heard: meta.buda?.heard ?? [] };
      setProgress(latest.current);
      setLanguage(meta.learning_language ?? null);
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, []);

  const write = useCallback(async (next: BudaProgress) => {
    latest.current = next;
    setProgress(next);
    const { error } = await supabase.auth.updateUser({ data: { buda: next } });
    setError(!!error);
  }, []);

  const toggleClass = useCallback((n: number) => {
    const { done, heard } = latest.current;
    void write({ heard, done: done.includes(n) ? done.filter((x) => x !== n) : [...done, n] });
  }, [write]);

  const markHeard = useCallback((id: string) => {
    const { done, heard } = latest.current;
    if (ready && !heard.includes(id)) void write({ done, heard: [...heard, id] });
  }, [ready, write]);

  const chooseLanguage = useCallback(async (value: LearningLanguage) => {
    const { error } = await supabase.auth.updateUser({ data: { learning_language: value } });
    setError(!!error);
    if (!error) setLanguage(value);
  }, []);

  return { progress, language, ready, error, toggleClass, markHeard, chooseLanguage };
}
