import { snapshotActivity } from "@/lib/feed";

export async function GET() {
  return Response.json({ lines: snapshotActivity() });
}
