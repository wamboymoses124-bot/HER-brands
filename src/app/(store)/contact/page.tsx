import { contactAction } from "@/server/actions";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-5xl">Contact</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">The planned mailbox is hello@herbrands.co.za. This form saves a message on the server. It does not send email. Address: [physical address].</p>
      {params.saved ? <p className="mt-4 text-sm">Saved. It was not emailed.</p> : null}
      {params.error ? <p className="mt-4 text-sm text-[#7a2430]">Please check the form. A message needs at least a few words.</p> : null}
      <form action={contactAction} className="mt-6 grid gap-3">
        <label className="text-sm">Name<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" name="name" required /></label>
        <label className="text-sm">Email<input className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] px-3" type="email" name="email" required /></label>
        <label className="text-sm">Topic
          <select className="mt-1 h-11 w-full rounded-2xl border border-[var(--line)] bg-white px-3" name="topic">
            {["Order", "Product", "Membership", "Ambassador", "Supplier", "Privacy", "Something else"].map((topic) => <option key={topic}>{topic}</option>)}
          </select>
        </label>
        <label className="text-sm">Message<textarea className="mt-1 min-h-32 w-full rounded-2xl border border-[var(--line)] px-3 py-2" name="message" required /></label>
        <button className="h-11 rounded-full bg-[var(--rose-deep)] text-white" type="submit">Save message</button>
      </form>
    </div>
  );
}
