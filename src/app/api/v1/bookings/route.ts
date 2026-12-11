import { z } from "zod";
import { ok, withApiHandler } from "@/lib/api-response";
import { BadRequestError, UnauthorizedError } from "@/lib/errors";
import { requireSession } from "@/lib/session";
import { createBookingRequest } from "@/services/booking.service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getIdempotentResponse, saveIdempotentResponse } from "@/lib/idempotency";
import { recordAuditLog } from "@/lib/audit";
import { NextResponse } from "next/server";

const createBookingSchema = z.object({
  propertyId: z.string().min(1),
  bedId: z.string().optional(),
  roomId: z.string().optional(),
  checkInDate: z.string().datetime(),
  checkOutDate: z.string().datetime().optional(),
});

export const POST = withApiHandler(async (req: Request) => {
  const limited = checkRateLimit(`v1:bookings:${getClientIp(req)}`, {
    limit: 15,
    windowMs: 60 * 1000,
  });
  if (limited) return limited;

  const auth = await requireSession();
  if (auth.error) throw new UnauthorizedError("Please Sign Up or Sign In before booking.");

  const idempotencyKey = req.headers.get("idempotency-key")?.trim();
  if (idempotencyKey) {
    const cached = getIdempotentResponse(`booking:${auth.user.id}:${idempotencyKey}`);
    if (cached) {
      return NextResponse.json(cached.body, { status: cached.status });
    }
  }

  const body = await req.json();
  const parsed = createBookingSchema.parse(body);

  const checkInDate = new Date(parsed.checkInDate);
  const checkOutDate = parsed.checkOutDate ? new Date(parsed.checkOutDate) : undefined;
  if (checkOutDate && checkOutDate <= checkInDate) {
    throw new BadRequestError("checkOutDate must be after checkInDate");
  }

  const booking = await createBookingRequest({
    seekerId: auth.user.id,
    propertyId: parsed.propertyId,
    bedId: parsed.bedId,
    roomId: parsed.roomId,
    checkInDate,
    checkOutDate,
  });

  recordAuditLog({
    actorId: auth.user.id,
    actorRole: auth.user.role,
    action: "BOOKING_CREATED",
    resource: "booking",
    resourceId: booking.id,
    ip: getClientIp(req),
    metadata: { propertyId: parsed.propertyId },
  });

  const responseBody = { success: true, data: { booking } };
  if (idempotencyKey) {
    saveIdempotentResponse(`booking:${auth.user.id}:${idempotencyKey}`, 201, responseBody);
  }

  return ok({ booking }, undefined, 201);
});
