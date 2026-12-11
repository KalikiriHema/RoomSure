import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { confirmBookingRequest } from "@/services/booking.service";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSession();
    if (auth.error) return auth.error;

    const { id } = await context.params;

    const result = await confirmBookingRequest({
      bookingId: id,
      actorUserId: auth.user.id,
      actorRole: auth.user.role,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to confirm booking";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
