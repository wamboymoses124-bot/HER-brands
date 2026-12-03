"use client";

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      className="underline"
      onClick={() => {
        window.localStorage.removeItem("hb-consent");
        window.location.reload();
      }}
    >
      Cookie settings
    </button>
  );
}
