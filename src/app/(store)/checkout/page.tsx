import { getCurrentUser } from "@/lib/auth";
import { readCart } from "@/lib/cart";
import { priceCart } from "@/lib/price-cart";
import { PROVINCES } from "@/lib/provinces";
import { formatZar } from "@/lib/format";
import { applyCodesAction, placeOrderAction } from "@/server/actions";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

const ERRORS: Record<string, string> = {
  address: "Check the South African address. Postal codes are 4 digits, and the phone number should start with 0.",
  email: "Enter an email address so we can show you this unpaid order later.",
  empty: "The basket is empty.",
  cart: "Something in the basket needs attention before it can be saved.",
  stock: "Demonstration stock changed. Review the basket.",
  discount: "That discount code is not active.",
  ambassador: "That ambassador code is not approved.",
};

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const [cart, user] = await Promise.all([readCart(), getCurrentUser()]);
  const priced = cart ? await priceCart(cart) : null;
  const jarAmbassador = cart?.ambassadorCode ?? "";
  if (!cart || !priced || priced.lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <h1 className="text-5xl">Checkout</h1>
        <p className="mt-4 rounded-3xl border border-[var(--rose)] bg-[var(--satin)] px-4 py-4 text-sm">Payments are not connected. There is nothing in the basket to save.</p>
        <p className="mt-4"><Link className="underline" href="/shop">Return to the shop</Link></p>
      </div>
    );
  }
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1.2fr_0.8fr]">
      <div>
        <h1 className="text-5xl">Checkout</h1>
        <div className="mt-4 rounded-3xl border border-[var(--rose)] bg-[var(--satin)] px-4 py-4 text-sm" role="note">
          <p className="font-medium">Payments are not connected.</p>
          <p className="mt-1">Saving this order does not take money and does not mark it as paid. Shopify, Yoco, PayFast and Ozow are not configured. No card details are requested.</p>
        </div>
        {params.error && ERRORS[params.error] ? <p className="mt-4 text-sm text-[#7a2430]" role="alert">{ERRORS[params.error]}</p> : null}
        {priced.problems.map((problem) => <p key={problem} className="mt-2 text-sm text-[#7a2430]">{problem}</p>)}
        <form action={applyCodesAction} className="mt-6 grid gap-3 md:grid-cols-2">
          <label className="text-sm">Discount code
            <input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="discountCode" defaultValue={cart.discountCode} placeholder="DEMO10" />
          </label>
          <label className="text-sm">Ambassador code
            <input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="ambassadorCode" defaultValue={jarAmbassador} />
          </label>
          <button className="h-11 rounded-full border border-[var(--line)] px-4 text-sm md:col-span-2 md:w-fit" type="submit">Apply codes</button>
        </form>
        <form action={placeOrderAction} className="mt-6 grid gap-3 md:grid-cols-2">
          {!user ? (
            <label className="text-sm md:col-span-2">Email
              <input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="email" type="email" required autoComplete="email" />
            </label>
          ) : <p className="text-sm md:col-span-2">Signed in as {user.email}. <Link className="underline" href="/login?next=/checkout">Not you?</Link></p>}
          <label className="text-sm md:col-span-2">Recipient<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="recipient" required autoComplete="name" /></label>
          <label className="text-sm">Phone<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="phone" required autoComplete="tel" placeholder="0820000000" /></label>
          <label className="text-sm">Street<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="line1" required autoComplete="address-line1" /></label>
          <label className="text-sm">Line 2<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="line2" autoComplete="address-line2" /></label>
          <label className="text-sm">Suburb<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="suburb" required /></label>
          <label className="text-sm">City<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="city" required autoComplete="address-level2" /></label>
          <label className="text-sm">Province
            <select className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] bg-white px-3" name="province" required defaultValue="Gauteng">
              {PROVINCES.map((province) => <option key={province}>{province}</option>)}
            </select>
          </label>
          <label className="text-sm">Postal code<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="postalCode" required inputMode="numeric" autoComplete="postal-code" /></label>
          <label className="text-sm md:col-span-2">Note<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="note" /></label>
          <button className="h-12 rounded-full bg-[var(--ink)] text-white md:col-span-2" type="submit" disabled={priced.problems.length > 0 || priced.lines.length === 0}>Save unpaid order</button>
        </form>
        <p className="mt-3 text-xs text-[var(--muted)]">Guest checkout does not need an account. You can track with the order number and email.</p>
      </div>
      <aside className="panel h-fit p-5">
        <h2 className="text-3xl">Summary</h2>
        <ul className="mt-3 grid gap-2 text-sm">
          {priced.lines.filter((line) => line.kind === "product").map((line) => (
            <li key={line.id} className="flex justify-between gap-3"><span>{line.title} × {line.quantity}</span><span>{formatZar(line.lineTotalCents)}</span></li>
          ))}
        </ul>
        <dl className="mt-4 grid gap-1 border-t border-[var(--line)] pt-3 text-sm">
          <div className="flex justify-between"><dt>Packaging</dt><dd>{formatZar(priced.packagingCents)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{formatZar(priced.deliveryCents)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>-{formatZar(priced.discountCents)}</dd></div>
          <div className="flex justify-between text-lg"><dt>Total</dt><dd>{formatZar(priced.totalCents)}</dd></div>
        </dl>
        <p className="mt-3 text-xs">Points are not added, because the order is not paid. {user ? null : "Sign in is optional."}</p>
      </aside>
    </div>
  );
}
