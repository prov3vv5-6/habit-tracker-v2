"use client";

import { useEffect, useRef, useState } from "react";
import type { Habit, HabitPatch } from "@/lib/types";
import { daysSince, startDateForDays } from "@/lib/dates";

interface HabitCardProps {
  habit: Habit;
  today: string;
  onUpdate: (id: string, patch: HabitPatch) => void;
  onReset: (id: string) => void;
  onDelete: (id: string) => void;
}

export function HabitCard({ habit, today, onUpdate, onReset, onDelete }: HabitCardProps) {
  // The name input is locally controlled and only committed on blur, so a
  // collaborator's realtime echo never clobbers what you're mid-typing.
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(habit.name);
  useEffect(() => {
    if (document.activeElement !== nameRef.current) setName(habit.name);
  }, [habit.name]);

  const days = daysSince(habit.start_date, today);

  const commitName = () => {
    if (name !== habit.name) onUpdate(habit.id, { name });
  };

  const onDaysChange = (value: string) => {
    let v = parseInt(value, 10);
    if (Number.isNaN(v) || v < 0) v = 0;
    onUpdate(habit.id, { start_date: startDateForDays(v, today) });
  };

  const onDateChange = (value: string) => {
    if (!value) return;
    const clamped = value > today ? today : value;
    onUpdate(habit.id, { start_date: clamped });
  };

  return (
    <div className="rounded-xl border border-zinc-700/60 bg-zinc-800/60 p-3">
      <div className="flex items-center gap-2">
        <input
          ref={nameRef}
          type="text"
          value={name}
          placeholder="Name this habit (e.g. only eating meat)"
          onChange={(e) => setName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          className="flex-1 border-b border-dashed border-zinc-600 bg-transparent px-1 py-1 text-sm font-semibold text-zinc-100 outline-none focus:border-orange-400"
        />
        <button
          type="button"
          onClick={() => onDelete(habit.id)}
          title="Delete habit"
          className="rounded px-2 py-1 text-zinc-500 transition-colors hover:text-red-400"
        >
          ✕
        </button>
      </div>

      <div className="py-2 text-center">
        <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-4xl font-extrabold text-transparent tabular-nums">
          {days}
        </span>
        <span className="ml-1.5 text-zinc-400">{days === 1 ? "day" : "days"}</span>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-[0.7rem] text-zinc-400">
          Days
          <input
            type="number"
            min={0}
            value={days}
            onChange={(e) => onDaysChange(e.target.value)}
            className="w-[70px] rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-100 outline-none focus:border-orange-400"
          />
        </label>
        <label className="flex flex-col gap-1 text-[0.7rem] text-zinc-400">
          Started
          <input
            type="date"
            value={habit.start_date}
            max={today}
            onChange={(e) => onDateChange(e.target.value)}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-100 outline-none focus:border-orange-400"
          />
        </label>
        <button
          type="button"
          onClick={() => onReset(habit.id)}
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm font-semibold text-amber-300 transition-colors hover:border-amber-300"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
