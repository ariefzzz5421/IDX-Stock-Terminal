"use client";

import { useState } from "react";

/**
 * Logo tile for the /global board. CompanyLogo can't be used there: its
 * resolver checks the IDX catalogue first, and some US tickers collide with
 * IDX codes — META would render PT Nusantara Infrastructure's logo instead
 * of Meta Platforms'. This tile loads the verified global logo URL directly
 * and falls back to CompanyLogo's monogram treatment if it ever fails.
 */

const PALETTE = [
  { bg: "#1d3a5c", fg: "#7cc0f5" },
  { bg: "#1f4438", fg: "#6fdcaa" },
  { bg: "#4a2733", fg: "#ff9aa6" },
  { bg: "#453317", fg: "#ffc46b" },
  { bg: "#33294f", fg: "#b9a3ff" },
  { bg: "#14424a", fg: "#67d5e0" },
  { bg: "#4a3320", fg: "#ffb082" },
  { bg: "#2c3f1e", fg: "#a9d96b" },
  { bg: "#432040", fg: "#f090e0" },
  { bg: "#1b3350", fg: "#8aa9ff" },
];

function paletteFor(code: string) {
  let hash = 2166136261;
  for (let index = 0; index < code.length; index++) {
    hash ^= code.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return PALETTE[(hash >>> 0) % PALETTE.length];
}

const SIZES = {
  sm: { box: "h-6 w-6", text: "text-[9px]", pixels: 24 },
  md: { box: "h-8 w-8", text: "text-[11px]", pixels: 32 },
} as const;

export function GlobalLogo({
  code,
  logoUrl,
  size = "sm",
}: {
  code: string;
  logoUrl: string;
  size?: keyof typeof SIZES;
}) {
  const [failed, setFailed] = useState(false);
  const { box, text, pixels } = SIZES[size];

  if (!failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt={`${code} company logo`}
        width={pixels}
        height={pixels}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`${box} shrink-0 border border-rule bg-white object-contain p-0.5`}
      />
    );
  }

  const { bg, fg } = paletteFor(code);
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: bg, color: fg }}
      className={`${box} ${text} grid shrink-0 place-items-center border border-rule font-bold tracking-[0.02em]`}
    >
      {code.slice(0, 2)}
    </span>
  );
}
