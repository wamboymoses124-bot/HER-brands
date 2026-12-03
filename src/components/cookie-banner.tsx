"use client";

import { useEffect, useState } from "react";

export function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    if (!window.localStorage.getItem("hb-consent")) setOpen(true);
  }, []);

  async function save(nextAnalytics: boolean, nextMarketing: boolean) {
    const visitorId = window.localStorage.getItem("hb-visitor") ?? crypto.randomUUID();
    window.localStorage.setItem("hb-visitor", visitorId);
    window.localStorage.setItem("hb-consent", JSON.stringify({ analytics: nextAnalytics, marketing: nextMarketing, necessary: true }));
    await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId, analytics: nextAnalytics, marketing: nextMarketing }),
    });
    setOpen(false);
  }

  if (!open) return null;
  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-3xl border border-[var(--line)] bg-white p-4 shadow-2xl md:p-5" role="dialog" aria-labelledby="cookie-title">
      <p id="cookie-title" className="font-serif text-2xl">Cookies, only if you say so</p>
      <p className="mt-1 text-sm text-[var(--muted)]">Necessary cookies keep the basket and sign-in working. Analytics and marketing stay off unless you opt in.</p>
      <div className="mt-3 grid gap-2 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked disabled /> Necessary, always on</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={analytics} onChange={(event) => setAnalytics(event.target.checked)} /> Analytics</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={marketing} onChange={(event) => setMarketing(event.target.checked)} /> Marketing</label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="h-10 rounded-full bg-[var(--rose-deep)] px-4 text-sm text-white" onClick={() => save(false, false)}>Necessary only</button>
        <button type="button" className="h-10 rounded-full border border-[var(--line)] px-4 text-sm" onClick={() => save(analytics, marketing)}>Save my choices</button>
      </div>
    </div>
  );
}
