"use client";

import { useEffect, useState } from "react";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function InstallAppBanner() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [ios, setIos] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem("hb-install-dismissed") === "1") return;
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    if (standalone) return;
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
      setOpen(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    const apple = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (apple) {
      setIos(true);
      setOpen(true);
    }
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!open) return null;

  function dismiss() {
    window.localStorage.setItem("hb-install-dismissed", "1");
    setOpen(false);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-[#f7d5dc] px-4 py-3 text-sm" role="region" aria-label="Install app">
      <p>
        {ios
          ? "To install HER BRANDS on iPhone, tap Share, then Add to Home Screen."
          : "Install HER BRANDS on this phone or computer."}
      </p>
      <div className="flex gap-2">
        {prompt ? (
          <button
            type="button"
            className="h-10 rounded-full bg-[var(--rose-deep)] px-4 text-white"
            onClick={async () => {
              await prompt.prompt();
              dismiss();
            }}
          >
            Install app
          </button>
        ) : null}
        <button type="button" className="h-10 rounded-full border border-[var(--line)] bg-white px-4" onClick={dismiss}>
          Not now
        </button>
      </div>
    </div>
  );
}
