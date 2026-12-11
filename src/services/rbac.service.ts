import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

export type PropertyAccessResult =
  | { allowed: true; role: "OWNER" | "WARDEN" | "SUPER_ADMIN" }
  | { allowed: false; reason: string };

/**
 * Verifies whether a user has management access to a specific property.
 * - SUPER_ADMIN: full access
 * - OWNER: must own the property
 * - WARDEN: must be explicitly assigned to that specific propertyId
 */
export async function verifyPropertyAccess(
  userId: string,
  userRole: UserRole,
  propertyId: string
): Promise<PropertyAccessResult> {
  if (userRole === "SUPER_ADMIN") {
    return { allowed: true, role: "SUPER_ADMIN" };
  }

  if (userRole === "OWNER") {
    const property = await prisma.property.findFirst({
      where: { id: propertyId, ownerId: userId },
      select: { id: true },
    });
    if (!property) {
      return { allowed: false, reason: "Property not found or not owned by user." };
    }
    return { allowed: true, role: "OWNER" };
  }

  if (userRole === "WARDEN") {
    const assignment = await prisma.wardenAssignment.findUnique({
      where: {
        wardenId_propertyId: {
          wardenId: userId,
          propertyId,
        },
      },
      select: { id: true },
    });
    if (!assignment) {
      return { allowed: false, reason: "Warden is not assigned to this property." };
    }
    return { allowed: true, role: "WARDEN" };
  }

  return { allowed: false, reason: "Insufficient permissions." };
}

/**
 * Financial & payout settings are strictly restricted to the Property Owner (or Super Admin).
 * Wardens cannot view or modify bank/Razorpay settings or delete members.
 */
export async function verifyOwnerOnlyAccess(
  userId: string,
  propertyId: string,
  userRole?: UserRole
): Promise<boolean> {
  if (userRole === "SUPER_ADMIN") return true;

  const property = await prisma.property.findFirst({
    where: { id: propertyId, ownerId: userId },
    select: { id: true },
  });
  return Boolean(property);
}

/**
 * Platform-wide Super Admin rights (property verification, dispute resolution, commission audits).
 */
export function verifySuperAdminAccess(userRole: UserRole): boolean {
  return userRole === "SUPER_ADMIN";
}

/**
 * Records an immutable audit log entry for sensitive mutations
 * (cash rent marking, booking confirmations, payout holds/releases, role changes).
 */
export async function recordAuditLog(params: {
  actorId: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  beforeState?: unknown;
  afterState?: unknown;
  ipAddress?: string;
}) {
  return prisma.auditLog.create({
    data: {
      actorId: params.actorId,
      actorRole: params.actorRole,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      beforeState: params.beforeState ? (params.beforeState as object) : undefined,
      afterState: params.afterState ? (params.afterState as object) : undefined,
      ipAddress: params.ipAddress,
    },
  });
}
