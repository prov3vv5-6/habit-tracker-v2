// Domain types shared across the app.

// A board has exactly two people. Slot 0 = "user A", slot 1 = "user B".
export type Slot = 0 | 1;

export interface Room {
  code: string;
  user_a_name: string;
  user_b_name: string;
  created_at: string;
}

export interface Habit {
  id: string;
  room_code: string;
  slot: Slot;
  name: string;
  /** Source of truth for the streak. Stored as a YYYY-MM-DD date. */
  start_date: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

/** Fields a client is allowed to patch on a habit. */
export type HabitPatch = Partial<Pick<Habit, "name" | "start_date" | "sort_order">>;
