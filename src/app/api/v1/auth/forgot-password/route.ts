import { z } from "zod";
import { ok, withApiHandler } from "@/lib/api-response";
import { createPasswordResetToken } from "@/lib/password-reset";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

const forgotSchema = z.object({
  email: z.string().email(),
});

export const POST = withApiHandler(async (req: Request) => {
  const limited = checkRateLimit(`forgot-pw:${getClientIp(req)}`, {
    limit: 5,
    windowMs: 60 * 1000,
  });
  if (limited) return limited;

  const body = await req.json();
  const { email } = forgotSchema.parse(body);

  const resetToken = createPasswordResetToken(email);

  recordAuditLog({
    actorId: email.toLowerCase(),
    actorRole: "SEEKER",
    action: "PASSWORD_RESET_REQUESTED",
    resource: "auth",
    ip: getClientIp(req),
  });

  // In production, send resetToken via email provider instead of returning it
  return ok({
    message: "If an account exists for this email, a reset link has been sent.",
    ...(process.env.NODE_ENV !== "production" ? { devResetToken: resetToken } : {}),
  });
});
