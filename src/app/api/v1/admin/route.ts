import { prisma } from "@/lib/prisma";
import { ok, withApiHandler } from "@/lib/api-response";
import { ForbiddenError } from "@/lib/errors";
import { requireSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";
import { getRecentApiUsage } from "@/lib/usage-tracker";

export const GET = withApiHandler(async () => {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  if (!hasPermission(auth.user.role, "audit:read")) {
    throw new ForbiddenError("Super Admin access required.");
  }

  try {
    const [pendingProperties, recentBookings] = await Promise.all([
      prisma.property.findMany({ where: { isVerified: false }, take: 25 }),
      prisma.booking.findMany({ take: 25, orderBy: { createdAt: "desc" } }),
    ]);

    return ok({
      pendingProperties,
      recentBookings,
      apiUsage: getRecentApiUsage(25),
      source: "database",
    });
  } catch {
    return ok({
      pendingProperties: [],
      recentBookings: [],
      apiUsage: getRecentApiUsage(25),
      source: "demo_fallback",
    });
  }
});
