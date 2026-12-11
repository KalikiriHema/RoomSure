import { UserRole } from "@prisma/client";

export type Permission =
  | "platform:pricing:write"
  | "platform:jobs:manage"
  | "payout:approve_account"
  | "payout:release"
  | "payout:hold"
  | "payout:view_own"
  | "property:create"
  | "property:edit_own"
  | "property:delete_own"
  | "property:moderate_any"
  | "media:capture_live"
  | "media:verify"
  | "ocr:import"
  | "staff:assign_warden"
  | "rent:mark_cash_manual"
  | "rent:view_own"
  | "rent:pay_online"
  | "booking:create"
  | "review:create"
  | "audit:read";

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  SUPER_ADMIN: [
    "platform:pricing:write",
    "platform:jobs:manage",
    "payout:approve_account",
    "payout:release",
    "payout:hold",
    "payout:view_own",
    "property:moderate_any",
    "media:verify",
    "audit:read",
  ],
  OWNER: [
    "property:create",
    "property:edit_own",
    "property:delete_own",
    "media:capture_live",
    "ocr:import",
    "staff:assign_warden",
    "payout:view_own",
    "rent:mark_cash_manual",
    "rent:view_own",
  ],
  WARDEN: ["media:capture_live", "ocr:import", "rent:mark_cash_manual"],
  SEEKER: ["booking:create", "rent:pay_online", "rent:view_own", "review:create"],
} as const;

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
