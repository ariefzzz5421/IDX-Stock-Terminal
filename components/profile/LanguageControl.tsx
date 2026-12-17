"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

export type ProfileLanguage = "id" | "en";

function subscribe(callback: () => void) {
  window.addEventListener("idx-language-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("idx-language-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getLanguage(): ProfileLanguage {
  try { return localStorage.getItem("idx-language") === "en" ? "en" : "id"; }
  catch { return "id"; }
}

export function useProfileLanguage() {
  return useSyncExternalStore(subscribe, getLanguage, () => "id" as ProfileLanguage);
}

export function LanguageControl() {
  const router = useRouter();
  const language = useProfileLanguage();
  return (
    <div className="grid gap-2 px-4 pb-4 sm:grid-cols-2">
      {([ { code: "id", flag: "🇮🇩", label: "Bahasa Indonesia" }, { code: "en", flag: "🇬🇧", label: "Bahasa Inggris" } ] as const).map((option) => (
        <button key={option.code} type="button" onClick={() => {
          localStorage.setItem("idx-language", option.code);
          document.cookie = `idx-language=${option.code}; Path=/; Max-Age=31536000; SameSite=Lax`;
          document.documentElement.lang = option.code;
          window.dispatchEvent(new Event("idx-language-change"));
          router.refresh();
        }} aria-pressed={language === option.code}
          className={`flex min-h-12 items-center gap-3 border px-3 text-left text-sm transition-colors ${language === option.code ? "border-amber bg-amber/10 text-ink-hi" : "border-rule-hi text-ink hover:border-amber"}`}>
          <span className="text-lg" aria-hidden="true">{option.flag}</span><span>{option.label}</span><span className="ml-auto text-amber">{language === option.code ? "✓" : ""}</span>
        </button>
      ))}
    </div>
  );
}

export function LanguageToggle() {
  const router = useRouter();
  const language = useProfileLanguage();
  const next = language === "id" ? "en" : "id";
  return <button type="button" aria-label={language === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"} title={language === "id" ? "English" : "Bahasa Indonesia"}
    onClick={() => { localStorage.setItem("idx-language", next); document.cookie = `idx-language=${next}; Path=/; Max-Age=31536000; SameSite=Lax`; document.documentElement.lang = next; window.dispatchEvent(new Event("idx-language-change")); router.refresh(); }}
    className="flex min-h-11 shrink-0 items-center gap-1 border-r border-rule px-2 text-[11px] font-bold text-ink transition-colors hover:bg-panel-hi hover:text-amber">
    <span aria-hidden="true" className="text-sm leading-none">{language === "id" ? "🇮🇩" : "🇬🇧"}</span>{language.toUpperCase()}
  </button>;
}
