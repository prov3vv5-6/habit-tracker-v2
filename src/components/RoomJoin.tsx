"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { normalizeRoomCode } from "@/lib/room";

export function RoomJoin() {
  const router = useRouter();
  const [code, setCode] = useState("");

  const go = (raw: string) => {
    const normalized = normalizeRoomCode(raw);
    if (normalized) router.push(`/room/${encodeURIComponent(normalized)}`);
  };

  const randomCode = () => {
    const words = ["fox", "oak", "river", "ember", "north", "echo", "lumen", "drift"];
    const pick = () => words[Math.floor(Math.random() * words.length)];
    return `${pick()}-${pick()}-${Math.floor(100 + Math.random() * 900)}`;
  };

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <div>
        <h1 className="text-4xl font-bold">🔥 Habit Tracker</h1>
        <p className="mt-2 text-zinc-400">
          A shared, real-time streak board for two. Pick a room code and share the link with your
          friend — you both edit the same board.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(code);
        }}
        className="flex w-full flex-col gap-3"
      >
        <input
          type="text"
          value={code}
          autoFocus
          placeholder="Room code (e.g. me-and-jake)"
          onChange={(e) => setCode(e.target.value)}
          className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-center text-lg text-zinc-100 outline-none focus:border-orange-400"
        />
        <button
          type="submit"
          disabled={!normalizeRoomCode(code)}
          className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 px-4 py-3 font-semibold text-zinc-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Open board
        </button>
      </form>

      <button
        type="button"
        onClick={() => go(randomCode())}
        className="text-sm text-zinc-400 underline hover:text-orange-400"
      >
        or create a random room
      </button>

      <p className="text-xs text-zinc-600">
        Anyone with the room code can view and edit that board. Use something only you and your
        friend would guess.
      </p>
    </main>
  );
}
