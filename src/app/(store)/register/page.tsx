import { registerAction } from "@/server/actions";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Register", robots: { index: false, follow: false } };

const ERRORS: Record<string, string> = {
  details: "Check your name, email and password. Use at least 10 characters with a letter and a number.",
  exists: "An account with that email already exists.",
  rate: "Too many attempts. Wait a few minutes and try again.",
};

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-5xl">Create an account</h1>
      {params.error && ERRORS[params.error] ? <p className="mt-4 text-sm text-[#7a2430]" role="alert">{ERRORS[params.error]}</p> : null}
      <form action={registerAction} className="mt-6 grid gap-3">
        <label className="text-sm">First name<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="firstName" required /></label>
        <label className="text-sm">Last name<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="lastName" required /></label>
        <label className="text-sm">Email<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="email" type="email" required /></label>
        <label className="text-sm">Phone<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="phone" placeholder="Optional" /></label>
        <label className="text-sm">Password<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="password" type="password" required /></label>
        <label className="text-sm">Referral code<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="referralCode" /></label>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="marketingOptIn" className="mt-1" /> Email me about new houses and offers. Optional, and off unless I tick this.</label>
        <button className="h-11 rounded-full bg-[var(--rose-deep)] text-white" type="submit">Register</button>
      </form>
      <p className="mt-4 text-sm">Already registered? <Link className="underline" href="/login">Sign in</Link></p>
    </div>
  );
}
