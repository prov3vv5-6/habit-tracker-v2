"use client";

import { useEffect, useRef, useState } from "react";
import type { Habit, HabitPatch, Slot } from "@/lib/types";
import { HabitCard } from "./HabitCard";

interface UserPanelProps {
  slot: Slot;
  name: string;
  habits: Habit[];
  today: string;
  onRename: (slot: Slot, name: string) => void;
  onAddHabit: (slot: Slot) => void;
  onUpdateHabit: (id: string, patch: HabitPatch) => void;
  onResetHabit: (id: string) => void;
  onDeleteHabit: (id: string) => void;
  onResetAll: (slot: Slot) => void;
}

export function UserPanel({
  slot,
  name,
  habits,
  today,
  onRename,
  onAddHabit,
  onUpdateHabit,
  onResetHabit,
  onDeleteHabit,
  onResetAll,
}: UserPanelProps) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [draftName, setDraftName] = useState(name);
  useEffect(() => {
    if (document.activeElement !== nameRef.current) setDraftName(name);
  }, [name]);

  const commitName = () => {
    if (draftName !== name) onRename(slot, draftName);
  };

  return (
    <section className="flex flex-col gap-3.5 rounded-2xl border border-zinc-700/60 bg-zinc-900/70 p-4">
      <div className="flex items-center gap-2">
        <input
          ref={nameRef}
          type="text"
          value={draftName}
          placeholder="Enter name or nickname"
          onChange={(e) => setDraftName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-xl font-bold text-zinc-100 outline-none focus:border-orange-400"
        />
        <button
          type="button"
          onClick={() => {
            if (habits.length === 0) return;
            if (confirm(`Reset all of ${name || "this user"}'s streaks to 0?`)) onResetAll(slot);
          }}
          title="Reset every habit for this person to today / 0 days"
          className="rounded-lg border border-zinc-700 bg-transparent px-2.5 py-2 text-xs text-zinc-400 transition-colors hover:border-red-400 hover:text-red-400"
        >
          Reset all
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            today={today}
            onUpdate={onUpdateHabit}
            onReset={onResetHabit}
            onDelete={onDeleteHabit}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => onAddHabit(slot)}
        className="rounded-xl border border-dashed border-zinc-700 px-3 py-2.5 text-sm text-zinc-400 transition-colors hover:border-orange-400 hover:text-orange-400"
      >
        + Add habit
      </button>
    </section>
  );
}
