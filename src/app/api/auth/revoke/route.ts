import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/session";
import { revokeRefreshToken, revokeAllUserTokens } from "@/lib/token-store";

const revokeSchema = z.object({
  refreshToken: z.string().min(1).optional(),
  all: z.boolean().optional(),
});

export async function POST(req: Request) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = revokeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid revoke payload" }, { status: 400 });
  }

  if (parsed.data.all) {
    revokeAllUserTokens(auth.user.id);
    return NextResponse.json({ revoked: true, scope: "all" }, { status: 200 });
  }

  if (parsed.data.refreshToken) {
    const revoked = revokeRefreshToken(parsed.data.refreshToken);
    return NextResponse.json({ revoked }, { status: 200 });
  }

  return NextResponse.json({ error: "Provide refreshToken or all: true" }, { status: 400 });
}
