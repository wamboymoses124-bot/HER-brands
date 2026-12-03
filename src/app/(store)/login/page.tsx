import { isDemoMode } from "@/lib/utils";
import { loginAction } from "@/server/actions";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

const ERRORS: Record<string, string> = {
  invalid: "Those details do not match an account.",
  rate: "Too many attempts. Wait a few minutes and try again.",
  staff: "That area is for staff accounts.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const next = params.next || "/account";
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-5xl">Sign in</h1>
      {params.error && ERRORS[params.error] ? <p className="mt-4 text-sm text-[#7a2430]" role="alert">{ERRORS[params.error]}</p> : null}
      <form action={loginAction} className="mt-6 grid gap-3">
        <input type="hidden" name="next" value={next} />
        <label className="text-sm">Email<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="email" type="email" autoComplete="email" required /></label>
        <label className="text-sm">Password<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="password" type="password" autoComplete="current-password" required /></label>
        <button className="h-11 rounded-full bg-[var(--rose-deep)] text-white" type="submit">Sign in</button>
      </form>
      <p className="mt-4 text-sm">No account yet? <Link className="underline" href="/register">Register</Link></p>
      <p className="mt-2 text-sm text-[var(--muted)]">Password reset is not connected, because email is not connected.</p>
      {isDemoMode() ? (
        <div className="mt-6 rounded-2xl bg-[var(--beige)] p-4 text-sm">
          <p className="font-medium">Demonstration accounts</p>
          <p className="mt-1">Password for each: DemoHouse!2026</p>
          <ul className="mt-2 grid gap-1">
            <li>customer@demo.herbrands.test</li>
            <li>admin@demo.herbrands.test</li>
            <li>ambassador@demo.herbrands.test</li>
            <li>supplier@demo.herbrands.test</li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
