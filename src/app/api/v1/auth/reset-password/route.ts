import { z } from "zod";
import { ok, withApiHandler } from "@/lib/api-response";
import { BadRequestError } from "@/lib/errors";
import { consumePasswordResetToken } from "@/lib/password-reset";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

const resetSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export const POST = withApiHandler(async (req: Request) => {
  const limited = checkRateLimit(`reset-pw:${getClientIp(req)}`, {
    limit: 5,
    windowMs: 60 * 1000,
  });
  if (limited) return limited;

  const body = await req.json();
  const { token, newPassword } = resetSchema.parse(body);

  const success = consumePasswordResetToken(token, newPassword);
  if (!success) {
    throw new BadRequestError("Invalid or expired password reset token");
  }

  recordAuditLog({
    actorId: "seeker",
    actorRole: "SEEKER",
    action: "PASSWORD_RESET_COMPLETED",
    resource: "auth",
    ip: getClientIp(req),
  });

  return ok({ message: "Password has been reset successfully." });
});
