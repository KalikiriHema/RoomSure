import { prisma } from "@/lib/prisma";
import { verifyPropertyAccess } from "./rbac.service";
import { calculateLockInEndDate } from "./billing.service";
import { UserRole } from "@prisma/client";

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

/**
 * Creates a Request-to-Book with a maximum 24-hour owner/warden confirmation window.
 */
export async function createBookingRequest(input: {
  seekerId: string;
  propertyId: string;
  bedId?: string;
  roomId?: string;
  checkInDate: Date;
  checkOutDate?: Date;
}) {
  const expiresAt = new Date(Date.now() + TWENTY_FOUR_HOURS_MS);

  return prisma.booking.create({
    data: {
      seekerId: input.seekerId,
      propertyId: input.propertyId,
      bedId: input.bedId,
      roomId: input.roomId,
      checkInDate: input.checkInDate,
      checkOutDate: input.checkOutDate,
      status: "PENDING_CONFIRMATION",
      expiresAt,
    },
  });
}

/**
 * Owner or assigned Warden confirms a pending booking, locks the bed, and creates a Tenancy.
 */
export async function confirmBookingRequest(input: {
  bookingId: string;
  actorUserId: string;
  actorRole: UserRole;
}) {
  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    include: { property: { include: { stayTerms: true } } },
  });

  if (!booking) {
    throw new Error("Booking not found.");
  }
  if (booking.status !== "PENDING_CONFIRMATION") {
    throw new Error(`Booking is already ${booking.status}.`);
  }
  if (booking.expiresAt < new Date()) {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "EXPIRED" },
    });
    throw new Error("Booking request has expired (24-hour window passed).");
  }

  const access = await verifyPropertyAccess(
    input.actorUserId,
    input.actorRole,
    booking.propertyId
  );
  if (!access.allowed) {
    throw new Error(access.reason);
  }

  const lockInMonths = booking.property.stayTerms?.lockInMonths ?? 0;
  const lockInEndDate = calculateLockInEndDate(booking.checkInDate, lockInMonths);

  return prisma.$transaction(async (tx) => {
    const updatedBooking = await tx.booking.update({
      where: { id: booking.id },
      data: {
        status: "CONFIRMED",
        confirmedByUserId: input.actorUserId,
      },
    });

    if (booking.bedId) {
      await tx.bed.update({
        where: { id: booking.bedId },
        data: { status: "OCCUPIED" },
      });
    }

    const tenancy = await tx.tenancy.create({
      data: {
        tenantId: booking.seekerId,
        propertyId: booking.propertyId,
        bedId: booking.bedId,
        joinDate: booking.checkInDate,
        lockInEndDate,
        status: "ACTIVE",
      },
    });

    return { booking: updatedBooking, tenancy };
  });
}

/**
 * 2-second Walk-in Quick-Block: allows Owner/Warden to immediately block a bed for an offline walk-in.
 */
export async function quickBlockBed(input: {
  bedId: string;
  propertyId: string;
  actorUserId: string;
  actorRole: UserRole;
}) {
  const access = await verifyPropertyAccess(
    input.actorUserId,
    input.actorRole,
    input.propertyId
  );
  if (!access.allowed) {
    throw new Error(access.reason);
  }

  return prisma.bed.update({
    where: { id: input.bedId },
    data: { status: "BLOCKED" },
  });
}
