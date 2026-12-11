import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createBookingRequest } from "@/services/booking.service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const createBookingSchema = z.object({
  propertyId: z.string().min(1),
  bedId: z.string().optional(),
  roomId: z.string().optional(),
  checkInDate: z.string().datetime(),
  checkOutDate: z.string().datetime().optional(),
});

export async function POST(req: Request) {
  try {
    const limited = checkRateLimit(`bookings:${getClientIp(req)}`, {
      limit: 15,
      windowMs: 60 * 1000,
    });
    if (limited) return limited;

    const session = await getServerSession(authOptions);
    const seekerId = (session?.user as { id?: string } | undefined)?.id;
    if (!seekerId) {
      return NextResponse.json(
        { error: "Please Sign Up or Sign In before booking." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid booking request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const checkInDate = new Date(parsed.data.checkInDate);
    const checkOutDate = parsed.data.checkOutDate
      ? new Date(parsed.data.checkOutDate)
      : undefined;

    if (checkOutDate && checkOutDate <= checkInDate) {
      return NextResponse.json(
        { error: "checkOutDate must be after checkInDate" },
        { status: 400 }
      );
    }

    const booking = await createBookingRequest({
      seekerId,
      propertyId: parsed.data.propertyId,
      bedId: parsed.data.bedId,
      roomId: parsed.data.roomId,
      checkInDate,
      checkOutDate,
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("[bookings POST]", error);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
