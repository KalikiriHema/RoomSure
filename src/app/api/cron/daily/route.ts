import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateProRataRent, formatBillingMonth } from "@/services/billing.service";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const todayDay = now.getDate();
    const billingMonth = formatBillingMonth(now);

    // 1. Expire 24-hr unconfirmed booking requests
    const expiredResult = await prisma.booking.updateMany({
      where: {
        status: "PENDING_CONFIRMATION",
        expiresAt: { lt: now },
      },
      data: { status: "EXPIRED" },
    });

    // 2. Generate monthly invoices for properties whose billingResetDay matches today
    const activeTenancies = await prisma.tenancy.findMany({
      where: {
        status: "ACTIVE",
        property: { billingResetDay: todayDay },
      },
      include: {
        property: { include: { stayTerms: true } },
      },
    });

    let invoicesCreated = 0;
    for (const tenancy of activeTenancies) {
      const monthlyRent = tenancy.property.stayTerms?.monthlyRent ?? 0;
      if (monthlyRent <= 0) continue;

      const isFirstMonth =
        tenancy.joinDate.getFullYear() === now.getFullYear() &&
        tenancy.joinDate.getMonth() === now.getMonth();

      const { proRataAmount, remainingDays } = isFirstMonth
        ? calculateProRataRent(monthlyRent, tenancy.joinDate)
        : { proRataAmount: monthlyRent, remainingDays: null };

      await prisma.invoice.upsert({
        where: {
          tenancyId_billingMonth: {
            tenancyId: tenancy.id,
            billingMonth,
          },
        },
        update: {},
        create: {
          tenancyId: tenancy.id,
          billingMonth,
          baseRent: monthlyRent,
          proRataDays: remainingDays,
          totalDue: proRataAmount,
          status: "UNPAID",
        },
      });
      invoicesCreated++;
    }

    return NextResponse.json({
      expiredBookings: expiredResult.count,
      invoicesCreated,
      billingMonth,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Cron job failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
