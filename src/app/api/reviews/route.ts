import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";

const reviewSchema = z.object({
  propertyId: z.string().min(1),
  categoryScores: z.record(z.string(), z.number().min(1).max(5)),
});

export async function POST(req: Request) {
  try {
    const auth = await requireSession();
    if (auth.error) return auth.error;

    if (!hasPermission(auth.user.role, "review:create")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid review payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { propertyId, categoryScores } = parsed.data;
    const userId = auth.user.id;

    // Enforce Payment-Verified Review Gating (TRD Section 4)
    const verifiedBooking = await prisma.booking.findFirst({
      where: { propertyId, seekerId: userId, status: "CONFIRMED" },
      select: { id: true },
    });

    const verifiedInvoice = await prisma.invoice.findFirst({
      where: {
        status: "PAID",
        tenancy: { propertyId, tenantId: userId },
      },
      select: { id: true },
    });

    if (!verifiedBooking && !verifiedInvoice) {
      return NextResponse.json(
        { error: "Only paying residents or confirmed guests can leave a rating." },
        { status: 403 }
      );
    }

    const review = await prisma.review.create({
      data: {
        propertyId,
        userId,
        bookingId: verifiedBooking?.id,
        invoiceId: verifiedInvoice?.id,
        categoryScoresJson: categoryScores,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("[reviews POST]", error);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
