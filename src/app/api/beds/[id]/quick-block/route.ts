import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/session";
import { quickBlockBed } from "@/services/booking.service";

const quickBlockSchema = z.object({
  propertyId: z.string().min(1),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSession();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = await req.json();
    const parsed = quickBlockSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const bed = await quickBlockBed({
      bedId: id,
      propertyId: parsed.data.propertyId,
      actorUserId: auth.user.id,
      actorRole: auth.user.role,
    });

    return NextResponse.json({ bed }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to block bed";
    return NextResponse.json({ error: message }, { status: 403 });
  }
}
