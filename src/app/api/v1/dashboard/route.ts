import { prisma } from "@/lib/prisma";
import { ok, withApiHandler } from "@/lib/api-response";
import { ForbiddenError } from "@/lib/errors";
import { requireSession } from "@/lib/session";
import { DEMO_PGS } from "@/lib/demo-data";

export const GET = withApiHandler(async () => {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  if (
    auth.user.role !== "OWNER" &&
    auth.user.role !== "WARDEN" &&
    auth.user.role !== "SUPER_ADMIN"
  ) {
    throw new ForbiddenError("Partner access required.");
  }

  try {
    const properties = await prisma.property.findMany({
      where: auth.user.role === "OWNER" ? { ownerId: auth.user.id } : undefined,
      include: {
        stayTerms: true,
        bookings: { take: 20, orderBy: { createdAt: "desc" } },
      },
      take: 20,
    });
    return ok({ properties, source: "database" });
  } catch {
    return ok({ properties: DEMO_PGS, source: "demo_fallback" });
  }
});
