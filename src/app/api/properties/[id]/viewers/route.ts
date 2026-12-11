import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

// Lightweight 60-second TTL store (swap with Upstash Redis in production)
const viewerStore = new Map<string, Map<string, number>>();
const TTL_MS = 60 * 1000;
const MAX_PROPERTIES = 500;
const MAX_VIEWERS_PER_PROPERTY = 1000;

function pruneExpired(propertyId: string) {
  const now = Date.now();
  const map = viewerStore.get(propertyId);
  if (!map) return 0;
  for (const [sessionId, expiresAt] of map.entries()) {
    if (expiresAt < now) map.delete(sessionId);
  }
  return map.size;
}

const heartbeatSchema = z.object({
  sessionId: z.string().min(1),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const limited = checkRateLimit(`viewers:${getClientIp(req)}`, {
    limit: 60,
    windowMs: 60 * 1000,
  });
  if (limited) return limited;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = heartbeatSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid sessionId" }, { status: 400 });
  }

  if (!viewerStore.has(id)) {
    if (viewerStore.size >= MAX_PROPERTIES) {
      const oldestKey = viewerStore.keys().next().value;
      if (oldestKey) viewerStore.delete(oldestKey);
    }
    viewerStore.set(id, new Map());
  }
  const propMap = viewerStore.get(id)!;
  if (!propMap.has(parsed.data.sessionId) && propMap.size >= MAX_VIEWERS_PER_PROPERTY) {
    const oldestViewer = propMap.keys().next().value;
    if (oldestViewer) propMap.delete(oldestViewer);
  }
  propMap.set(parsed.data.sessionId, Date.now() + TTL_MS);

  const count = pruneExpired(id);
  return NextResponse.json({ propertyId: id, activeViewers: count });
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const count = pruneExpired(id);
  return NextResponse.json({ propertyId: id, activeViewers: count });
}
