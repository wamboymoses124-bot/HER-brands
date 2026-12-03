import { can, type Permission } from "@/lib/rbac";
import Link from "next/link";

const LINKS: { href: string; label: string; permission?: Permission }[] = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Orders", permission: "orders.read" },
  { href: "/admin/products", label: "Products", permission: "products.read" },
  { href: "/admin/brands", label: "Brands", permission: "brands.write" },
  { href: "/admin/inventory", label: "Inventory", permission: "inventory.write" },
  { href: "/admin/customers", label: "Customers", permission: "customers.read" },
  { href: "/admin/discounts", label: "Discounts", permission: "discounts.write" },
  { href: "/admin/gift-boxes", label: "Gift boxes", permission: "giftboxes.write" },
  { href: "/admin/rewards", label: "Rewards", permission: "rewards.write" },
  { href: "/admin/ambassadors", label: "Ambassadors", permission: "ambassadors.review" },
  { href: "/admin/suppliers", label: "Suppliers", permission: "suppliers.review" },
  { href: "/admin/payments", label: "Payments", permission: "payments.read" },
  { href: "/admin/delivery", label: "Delivery", permission: "delivery.write" },
  { href: "/admin/reports", label: "Reports", permission: "reports.read" },
  { href: "/admin/content", label: "Content", permission: "cms.write" },
  { href: "/admin/staff", label: "Staff", permission: "staff.write" },
  { href: "/admin/audit", label: "Audit", permission: "audit.read" },
];

export function AdminShell({
  user,
  title,
  children,
}: {
  user: { firstName: string; staffRole: string | null; role: string };
  title: string;
  children: React.ReactNode;
}) {
  const links = LINKS.filter((link) => !link.permission || can(user, link.permission));
  return (
    <div className="min-h-screen bg-[#f6f1ee] text-[var(--ink)]">
      <p className="safe-top bg-[var(--ink)] px-4 pb-2 text-center text-xs text-white">Staff demonstration. Payments are not connected. Figures are unpaid sample orders.</p>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto md:block md:space-y-1" aria-label="Staff">
          <Link href="/" className="mb-3 block font-serif text-2xl">HER</Link>
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="block whitespace-nowrap rounded-full px-3 py-1 text-sm hover:bg-white">{link.label}</Link>
          ))}
        </nav>
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{user.firstName} · {user.staffRole}</p>
          <h1 className="text-4xl">{title}</h1>
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
