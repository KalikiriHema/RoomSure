import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { hasPermission } from "@/lib/permissions";
import { verifyPropertyAccess } from "@/services/rbac.service";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSession();
    if (auth.error) return auth.error;

    if (!hasPermission(auth.user.role, "rent:mark_cash_manual")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { tenancy: { select: { propertyId: true } } },
    });

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    if (invoice.status === "PAID") {
      return NextResponse.json({ error: "Invoice is already paid" }, { status: 409 });
    }

    const access = await verifyPropertyAccess(
      auth.user.id,
      auth.user.role,
      invoice.tenancy.propertyId
    );
    if (!access.allowed) {
      return NextResponse.json({ error: access.reason }, { status: 403 });
    }

    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        status: "PAID",
        paymentMode: "CASH",
        amountPaid: invoice.totalDue,
        collectedByUserId: auth.user.id,
        paidAt: new Date(),
      },
    });

    return NextResponse.json({ invoice: updated }, { status: 200 });
  } catch (error) {
    console.error("[mark-cash-paid]", error);
    return NextResponse.json({ error: "Failed to mark invoice paid" }, { status: 500 });
  }
}
