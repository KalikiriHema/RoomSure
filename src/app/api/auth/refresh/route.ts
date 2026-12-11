import { NextResponse } from "next/server";
import { z } from "zod";
import { rotateRefreshToken } from "@/lib/token-store";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export async function POST(req: Request) {
  const limited = checkRateLimit(`refresh:${getClientIp(req)}`, {
    limit: 20,
    windowMs: 60 * 1000,
  });
  if (limited) return limited;

  const body = await req.json();
  const parsed = refreshSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid refresh token payload" }, { status: 400 });
  }

  const result = rotateRefreshToken(parsed.data.refreshToken);
  if (!result.valid) {
    return NextResponse.json({ error: result.reason }, { status: 401 });
  }

  return NextResponse.json(
    {
      refreshToken: result.newToken,
      userId: result.userId,
      role: result.role,
    },
    { status: 200 }
  );
}
