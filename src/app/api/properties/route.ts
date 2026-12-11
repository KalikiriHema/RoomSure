import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/retry";
import { PropertyType } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const typeParam = searchParams.get("type");
    const cityParam = searchParams.get("city");

    const where: {
      isVerified?: boolean;
      type?: PropertyType;
      city?: { contains: string; mode: "insensitive" };
    } = {
      isVerified: true,
    };

    if (typeParam && Object.values(PropertyType).includes(typeParam as PropertyType)) {
      where.type = typeParam as PropertyType;
    }
    if (cityParam) {
      where.city = { contains: cityParam, mode: "insensitive" };
    }

    const properties = await withRetry(() =>
      prisma.property.findMany({
        where,
        include: {
          stayTerms: true,
          media: { take: 5 },
          floors: {
            include: {
              rooms: {
                include: {
                  beds: { where: { status: "AVAILABLE" } },
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      })
    );

    return NextResponse.json({ properties }, { status: 200 });
  } catch (error) {
    console.error("[properties GET]", error);
    return NextResponse.json({ error: "Failed to fetch properties" }, { status: 500 });
  }
}
