"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function MobileNav({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="grid h-10 w-10 place-items-center rounded-full md:hidden" aria-expanded={open} aria-label="Open menu" onClick={() => setOpen(true)}>
        <Menu size={20} />
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 bg-[var(--cream)] px-6 py-6">
          <div className="flex justify-end">
            <button type="button" className="grid h-10 w-10 place-items-center rounded-full" aria-label="Close menu" onClick={() => setOpen(false)}>
              <X size={20} />
            </button>
          </div>
          <nav className="mt-6 grid gap-1" aria-label="Mobile">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="border-b border-[var(--line)] py-3 font-serif text-4xl" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </>
  );
}
