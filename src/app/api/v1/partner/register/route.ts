import { z } from "zod";
import { ok, withApiHandler } from "@/lib/api-response";
import { ConflictError } from "@/lib/errors";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

const partnerRegisterSchema = z.object({
  phone: z.string().min(8, "Enter a valid phone number"),
  name: z.string().min(2, "Enter your full name"),
  role: z.enum(["OWNER", "WARDEN"]),
  propertyName: z.string().optional(),
});

export const POST = withApiHandler(async (req: Request) => {
  const limited = checkRateLimit(`v1:partner:register:${getClientIp(req)}`, {
    limit: 10,
    windowMs: 60 * 1000,
  });
  if (limited) return limited;

  const body = await req.json();
  const parsed = partnerRegisterSchema.parse(body);
  const phone = parsed.phone.trim();

  try {
    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) {
      throw new ConflictError("A partner account with this phone number already exists.");
    }

    const user = await prisma.user.create({
      data: {
        phone,
        name: parsed.name.trim(),
        role: parsed.role,
      },
    });

    recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "PARTNER_REGISTERED",
      resource: "user",
      resourceId: user.id,
      ip: getClientIp(req),
      metadata: { propertyName: parsed.propertyName },
    });

    return ok({ user: { id: user.id, name: user.name, role: user.role } }, undefined, 201);
  } catch (error) {
    if (error instanceof ConflictError) throw error;
    // If DB is unreachable, NextAuth credentials signup will persist to local fallback
    return ok(
      {
        pendingLocalFallback: true,
        phone,
        name: parsed.name.trim(),
        role: parsed.role,
      },
      undefined,
      200
    );
  }
});
