import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { TicketCategory, TicketStatus } from "@prisma/client";
import { requireSession } from "@/lib/session";
import { verifyPropertyAccess } from "@/services/rbac.service";

const createTicketSchema = z.object({
  tenancyId: z.string().min(1),
  propertyId: z.string().min(1),
  category: z.nativeEnum(TicketCategory),
  description: z.string().min(3),
});

const updateTicketSchema = z.object({
  ticketId: z.string().min(1),
  status: z.nativeEnum(TicketStatus),
});

export async function POST(req: Request) {
  try {
    const auth = await requireSession();
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = createTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid ticket payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const tenancy = await prisma.tenancy.findUnique({
      where: { id: parsed.data.tenancyId },
      select: { tenantId: true, propertyId: true },
    });
    if (!tenancy || tenancy.propertyId !== parsed.data.propertyId) {
      return NextResponse.json({ error: "Tenancy not found" }, { status: 404 });
    }
    if (tenancy.tenantId !== auth.user.id && auth.user.role === "SEEKER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const ticket = await prisma.supportTicket.create({
      data: parsed.data,
    });
    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    console.error("[tickets POST]", error);
    return NextResponse.json({ error: "Failed to create ticket" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await requireSession();
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = updateTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await prisma.supportTicket.findUnique({
      where: { id: parsed.data.ticketId },
      select: { propertyId: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const access = await verifyPropertyAccess(
      auth.user.id,
      auth.user.role,
      existing.propertyId
    );
    if (!access.allowed) {
      return NextResponse.json({ error: access.reason }, { status: 403 });
    }

    const ticket = await prisma.supportTicket.update({
      where: { id: parsed.data.ticketId },
      data: { status: parsed.data.status },
    });
    return NextResponse.json({ ticket }, { status: 200 });
  } catch (error) {
    console.error("[tickets PATCH]", error);
    return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 });
  }
}
