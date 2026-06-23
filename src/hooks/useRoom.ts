"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { todayISO } from "@/lib/dates";
import type { Habit, HabitPatch, Room, Slot } from "@/lib/types";

interface UseRoomResult {
  room: Room | null;
  habits: Habit[];
  loading: boolean;
  error: string | null;
  setUserName: (slot: Slot, name: string) => Promise<void>;
  addHabit: (slot: Slot) => Promise<void>;
  updateHabit: (id: string, patch: HabitPatch) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  resetHabit: (id: string) => Promise<void>;
  resetAll: (slot: Slot) => Promise<void>;
}

function slotNameColumn(slot: Slot): "user_a_name" | "user_b_name" {
  return slot === 0 ? "user_a_name" : "user_b_name";
}

/**
 * Loads a shared board by room code, keeps it in sync across everyone viewing
 * it via Supabase Realtime, and exposes optimistic mutators. Local edits update
 * state immediately and write to the DB; the realtime echo then reconciles all
 * connected clients.
 */
export function useRoom(code: string): UseRoomResult {
  const [room, setRoom] = useState<Room | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    const [roomRes, habitRes] = await Promise.all([
      supabase.from("rooms").select("*").eq("code", code).maybeSingle(),
      supabase
        .from("habits")
        .select("*")
        .eq("room_code", code)
        .order("slot", { ascending: true })
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
    ]);

    if (roomRes.error) {
      setError(roomRes.error.message);
      return;
    }
    if (habitRes.error) {
      setError(habitRes.error.message);
      return;
    }
    setError(null);
    setRoom(roomRes.data as Room | null);
    setHabits((habitRes.data ?? []) as Habit[]);
  }, [code]);

  // Ensure the room row exists, then do the initial load.
  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const { error: upsertErr } = await supabase
        .from("rooms")
        .upsert({ code }, { onConflict: "code", ignoreDuplicates: true });
      if (upsertErr && active) setError(upsertErr.message);
      await refetch();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [code, refetch]);

  // Live updates: refetch whenever this room's rows change anywhere.
  useEffect(() => {
    const channel = supabase
      .channel(`room:${code}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "habits", filter: `room_code=eq.${code}` },
        () => void refetch(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rooms", filter: `code=eq.${code}` },
        () => void refetch(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [code, refetch]);

  const setUserName = useCallback(
    async (slot: Slot, name: string) => {
      const col = slotNameColumn(slot);
      setRoom((r) => (r ? { ...r, [col]: name } : r));
      const { error: err } = await supabase.from("rooms").update({ [col]: name }).eq("code", code);
      if (err) setError(err.message);
    },
    [code],
  );

  const addHabit = useCallback(
    async (slot: Slot) => {
      const sort_order = habits.filter((h) => h.slot === slot).length;
      const { error: err } = await supabase
        .from("habits")
        .insert({ room_code: code, slot, name: "", start_date: todayISO(), sort_order });
      if (err) setError(err.message);
    },
    [code, habits],
  );

  const updateHabit = useCallback(async (id: string, patch: HabitPatch) => {
    setHabits((hs) => hs.map((h) => (h.id === id ? { ...h, ...patch } : h)));
    const { error: err } = await supabase
      .from("habits")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (err) setError(err.message);
  }, []);

  const deleteHabit = useCallback(async (id: string) => {
    setHabits((hs) => hs.filter((h) => h.id !== id));
    const { error: err } = await supabase.from("habits").delete().eq("id", id);
    if (err) setError(err.message);
  }, []);

  const resetHabit = useCallback(
    (id: string) => updateHabit(id, { start_date: todayISO() }),
    [updateHabit],
  );

  const resetAll = useCallback(
    async (slot: Slot) => {
      const today = todayISO();
      const ids = habits.filter((h) => h.slot === slot).map((h) => h.id);
      setHabits((hs) => hs.map((h) => (h.slot === slot ? { ...h, start_date: today } : h)));
      if (ids.length === 0) return;
      const { error: err } = await supabase
        .from("habits")
        .update({ start_date: today, updated_at: new Date().toISOString() })
        .in("id", ids);
      if (err) setError(err.message);
    },
    [habits],
  );

  return {
    room,
    habits,
    loading,
    error,
    setUserName,
    addHabit,
    updateHabit,
    deleteHabit,
    resetHabit,
    resetAll,
  };
}
