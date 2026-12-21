import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** A student's hearted recordings and her own note on each (table `saved_audio`, own rows only). */
export type SavedAudio = { item_id: string; note: string; created_at: string };

// The table is newer than the generated Supabase types.
const table = () => (supabase as any).from("saved_audio");

export function useSavedAudio() {
  const [userId, setUserId] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedAudio[]>([]);
  const [error, setError] = useState(false);
  // False until the saved list loads, so the heart is never offered when saving cannot work.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: { session }, error: sessionErr } = await supabase.auth.getSession(); if (sessionErr) console.error("[savedAudio] session:", sessionErr);
      if (!session || cancelled) return;
      setUserId(session.user.id);
      const { data, error } = await table()
        .select("item_id, note, created_at")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false });
      if (cancelled) return;
      if (error) return;
      setSaved((data ?? []) as SavedAudio[]);
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, []);

  /** Heart a recording, or update the note on one already saved. */
  const save = useCallback(async (itemId: string, note: string) => {
    if (!userId) return false;
    const { error } = await table().upsert({ user_id: userId, item_id: itemId, note }, { onConflict: "user_id,item_id" });
    setError(!!error);
    if (error) return false;
    setSaved((list) =>
      list.some((s) => s.item_id === itemId)
        ? list.map((s) => (s.item_id === itemId ? { ...s, note } : s))
        : [{ item_id: itemId, note, created_at: new Date().toISOString() }, ...list],
    );
    return true;
  }, [userId]);

  const remove = useCallback(async (itemId: string) => {
    if (!userId) return;
    const { error } = await table().delete().eq("user_id", userId).eq("item_id", itemId);
    setError(!!error);
    if (!error) setSaved((list) => list.filter((s) => s.item_id !== itemId));
  }, [userId]);

  return { saved, save, remove, error, ready };
}
