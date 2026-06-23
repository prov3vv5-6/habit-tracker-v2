"use client";

import { useState } from "react";
import Link from "next/link";
import { useRoom } from "@/hooks/useRoom";
import { useToday } from "@/hooks/useToday";
import { UserPanel } from "./UserPanel";

export function RoomBoard({ code }: { code: string }) {
  const today = useToday();
  const {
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
  } = useRoom(code);
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard may be unavailable; ignore */
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-bold">🔥 Habit Tracker</h1>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm text-zinc-400">
          <span>
            Room <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-200">{code}</code>
          </span>
          <button
            type="button"
            onClick={copyLink}
            className="rounded border border-zinc-700 px-2 py-0.5 text-zinc-300 transition-colors hover:border-orange-400 hover:text-orange-400"
          >
            {copied ? "Copied!" : "Copy invite link"}
          </button>
          <Link href="/" className="text-orange-400 underline">
            Switch room
          </Link>
        </div>
      </header>

      {error && (
        <p className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-center text-sm text-red-300">
          {error}
        </p>
      )}

      {loading || !room ? (
        <p className="py-20 text-center text-zinc-500">Loading board…</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <UserPanel
            slot={0}
            name={room.user_a_name}
            habits={habits.filter((h) => h.slot === 0)}
            today={today}
            onRename={setUserName}
            onAddHabit={addHabit}
            onUpdateHabit={updateHabit}
            onResetHabit={resetHabit}
            onDeleteHabit={deleteHabit}
            onResetAll={resetAll}
          />
          <UserPanel
            slot={1}
            name={room.user_b_name}
            habits={habits.filter((h) => h.slot === 1)}
            today={today}
            onRename={setUserName}
            onAddHabit={addHabit}
            onUpdateHabit={updateHabit}
            onResetHabit={resetHabit}
            onDeleteHabit={deleteHabit}
            onResetAll={resetAll}
          />
        </div>
      )}

      <p className="mt-8 text-center text-xs text-zinc-600">
        Changes sync live to everyone with this room link.
      </p>
    </main>
  );
}
