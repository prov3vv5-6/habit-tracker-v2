// Normalizes a room code into a stable, URL-safe slug so the same board is
// reached regardless of casing or spacing. Returns "" when nothing usable
// remains (e.g. empty input), which callers treat as invalid.
export function normalizeRoomCode(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // non-alphanumerics become dashes
    .replace(/^-+|-+$/g, "") // trim leading/trailing dashes
    .slice(0, 64);
}
