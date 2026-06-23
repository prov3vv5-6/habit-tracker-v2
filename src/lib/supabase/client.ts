import { createClient } from "@supabase/supabase-js";

// Browser Supabase client. We only ever use the public anon key here — there is
// no privileged server logic, so this is safe to ship to the client. Access to
// a board is gated by knowing its room code (see README for the security model).

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    "Missing Supabase env vars. Copy .env.local.example to .env.local and fill " +
      "in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
  );
}

export const supabase = createClient(url, anonKey, {
  realtime: { params: { eventsPerSecond: 5 } },
});
