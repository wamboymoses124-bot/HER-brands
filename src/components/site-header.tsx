import { cartCount } from "@/lib/cart";
import { getCurrentUser } from "@/lib/auth";
import { Search, ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { LogoLink } from "@/components/logo";
import { MobileNav } from "@/components/mobile-nav";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/brands", label: "Brands" },
  { href: "/gifts", label: "Gifts" },
  { href: "/membership", label: "Rewards" },
  { href: "/about", label: "About" },
];

export async function SiteHeader() {
  const [count, user] = await Promise.all([cartCount(), getCurrentUser()]);
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--satin)_78%,white)] backdrop-blur-md">
      <div className="mx-auto grid h-[4.5rem] max-w-6xl grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-4 md:h-20 md:grid-cols-[auto_1fr_auto]">
        <MobileNav links={LINKS} />
        <div className="justify-self-center md:justify-self-start">
          <LogoLink />
        </div>
        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 text-sm md:flex" aria-label="Primary">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="tracking-wide hover:text-[var(--rose)]">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link href="/shop" className="grid h-10 w-10 place-items-center rounded-full" aria-label="Search the demonstration catalogue">
            <Search size={18} />
          </Link>
          <Link href={user ? "/account" : "/login"} className="grid h-10 w-10 place-items-center rounded-full" aria-label={user ? "Account" : "Sign in"}>
            <UserRound size={18} />
          </Link>
          <Link href="/basket" className="relative grid h-10 w-10 place-items-center rounded-full" aria-label={`Basket, ${count} items`}>
            <ShoppingBag size={18} />
            <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-[var(--rose-deep)] px-1 text-[10px] text-white">
              {count}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
