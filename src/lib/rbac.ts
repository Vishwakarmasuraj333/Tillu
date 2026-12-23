import type { AdminRole, AdminSessionUser, Permission } from "@/types/admin";

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  sales_manager: "Sales Manager",
  event_manager: "Event Manager",
  support_staff: "Support Staff",
};

export const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  super_admin: [
    "overview:read",
    "organizations:read",
    "organizations:write",
    "customers:read",
    "customers:write",
    "events:read",
    "events:write",
    "subscriptions:read",
    "subscriptions:write",
    "enquiries:read",
    "enquiries:write",
    "enquiries:export",
    "analytics:read",
    "notifications:read",
    "audit:read",
    "users:read",
    "users:write",
  ],
  admin: [
    "overview:read",
    "organizations:read",
    "organizations:write",
    "customers:read",
    "customers:write",
    "events:read",
    "events:write",
    "subscriptions:read",
    "subscriptions:write",
    "enquiries:read",
    "enquiries:write",
    "enquiries:export",
    "analytics:read",
    "notifications:read",
    "audit:read",
    "users:read",
  ],
  sales_manager: [
    "overview:read",
    "organizations:read",
    "organizations:write",
    "customers:read",
    "customers:write",
    "subscriptions:read",
    "enquiries:read",
    "enquiries:write",
    "enquiries:export",
    "analytics:read",
    "notifications:read",
  ],
  event_manager: [
    "overview:read",
    "organizations:read",
    "customers:read",
    "events:read",
    "events:write",
    "enquiries:read",
    "analytics:read",
    "notifications:read",
  ],
  support_staff: [
    "overview:read",
    "organizations:read",
    "customers:read",
    "enquiries:read",
    "enquiries:write",
    "notifications:read",
  ],
};

export function hasPermission(role: AdminRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAccessOrganization(
  user: AdminSessionUser,
  organizationId: string
): boolean {
  if (user.role === "super_admin" || user.organizationId === null) return true;
  return user.organizationId === organizationId;
}

export const VERIFIED_PLAN_RATES_GBP: Record<
  "standard" | "essential" | "enterprise" | "custom",
  number | null
> = {
  standard: 99,
  essential: 199,
  enterprise: 299,
  custom: null,
};
