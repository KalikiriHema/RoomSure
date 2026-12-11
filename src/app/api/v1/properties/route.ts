import { PropertyType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/retry";
import { ok, withApiHandler } from "@/lib/api-response";
import { parsePagination, parseSort } from "@/lib/query";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const ALLOWED_SORT_FIELDS = ["createdAt", "name", "city"] as const;

export const GET = withApiHandler(async (req: Request) => {
  const limited = checkRateLimit(`v1:properties:${getClientIp(req)}`, {
    limit: 60,
    windowMs: 60 * 1000,
  });
  if (limited) return limited;

  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = parsePagination(searchParams);
  const { sortBy, sortOrder } = parseSort(searchParams, ALLOWED_SORT_FIELDS);

  const typeParam = searchParams.get("type");
  const cityParam = searchParams.get("city");

  const where: {
    isVerified: boolean;
    type?: PropertyType;
    city?: { contains: string; mode: "insensitive" };
  } = { isVerified: true };

  if (typeParam && Object.values(PropertyType).includes(typeParam as PropertyType)) {
    where.type = typeParam as PropertyType;
  }
  if (cityParam) {
    where.city = { contains: cityParam.trim(), mode: "insensitive" };
  }

  const [properties, total] = await withRetry(() =>
    Promise.all([
      prisma.property.findMany({
        where,
        include: {
          stayTerms: true,
          media: { take: 5 },
          floors: {
            include: {
              rooms: {
                include: { beds: { where: { status: "AVAILABLE" } } },
              },
            },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      prisma.property.count({ where }),
    ])
  );

  return ok(properties, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    sortBy,
    sortOrder,
  });
});
