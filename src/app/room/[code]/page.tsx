import { redirect } from "next/navigation";
import { RoomBoard } from "@/components/RoomBoard";
import { normalizeRoomCode } from "@/lib/room";

// In Next.js 16 route `params` is async and must be awaited.
export default async function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const normalized = normalizeRoomCode(decodeURIComponent(code));

  // Bounce malformed codes (or ones that normalize differently) to the canonical slug.
  if (!normalized) redirect("/");
  if (normalized !== code) redirect(`/room/${encodeURIComponent(normalized)}`);

  return <RoomBoard code={normalized} />;
}
