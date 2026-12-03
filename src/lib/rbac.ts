export const PERMISSIONS = [
  "orders.read",
  "orders.update",
  "payments.read",
  "payments.refund",
  "products.read",
  "inventory.write",
  "brands.write",
  "customers.read",
  "discounts.write",
  "giftboxes.write",
  "rewards.write",
  "ambassadors.review",
  "suppliers.review",
  "delivery.write",
  "reports.read",
  "cms.write",
  "staff.write",
  "audit.read",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const STAFF_ROLES = ["owner", "admin", "merchandiser", "support", "finance"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

const ALL = new Set<Permission>(PERMISSIONS);

const MATRIX: Record<StaffRole, Set<Permission>> = {
  owner: ALL,
  admin: ALL,
  merchandiser: new Set([
    "products.read",
    "inventory.write",
    "brands.write",
    "discounts.write",
    "giftboxes.write",
    "cms.write",
  ]),
  support: new Set(["orders.read", "orders.update", "customers.read"]),
  finance: new Set([
    "orders.read",
    "payments.read",
    "payments.refund",
    "reports.read",
    "delivery.write",
    "audit.read",
  ]),
};

export function permissionsFor(staffRole: string | null | undefined) {
  if (!staffRole || !(staffRole in MATRIX)) return new Set<Permission>();
  return MATRIX[staffRole as StaffRole];
}

export function can(user: { role: string; staffRole?: string | null }, permission: Permission) {
  if (user.role !== "staff") return false;
  return permissionsFor(user.staffRole).has(permission);
}
