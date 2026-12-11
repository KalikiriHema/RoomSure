import { z } from "zod";
import { PropertyType } from "@prisma/client";
import { ok, withApiHandler } from "@/lib/api-response";
import { ForbiddenError } from "@/lib/errors";
import { requireSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

const createPropertySchema = z.object({
  name: z.string().min(2),
  type: z.nativeEnum(PropertyType),
  city: z.string().min(2),
  address: z.string().min(5),
});

export const POST = withApiHandler(async (req: Request) => {
  const limited = checkRateLimit(`v1:partner:properties:${getClientIp(req)}`, {
    limit: 10,
    windowMs: 60 * 1000,
  });
  if (limited) return limited;

  const auth = await requireSession();
  if (auth.error) return auth.error;

  if (!hasPermission(auth.user.role, "property:create")) {
    throw new ForbiddenError("Only verified Property Owners can register properties.");
  }

  const body = await req.json();
  const parsed = createPropertySchema.parse(body);

  const property = await prisma.property.create({
    data: {
      name: parsed.name.trim(),
      type: parsed.type,
      city: parsed.city.trim(),
      address: parsed.address.trim(),
      ownerId: auth.user.id,
      isVerified: false,
    },
  });

  recordAuditLog({
    actorId: auth.user.id,
    actorRole: auth.user.role,
    action: "PROPERTY_REGISTERED",
    resource: "property",
    resourceId: property.id,
    ip: getClientIp(req),
  });

  return ok({ property }, undefined, 201);
});
