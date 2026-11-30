import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";

type Tone = "sun" | "cream" | "ink";

const TONES: Record<Tone, string> = {
  sun: "bg-sun text-ink",
  cream: "bg-cream text-ink",
  ink: "bg-ink text-cream",
};

/** The card peeking out behind each tone — the buttons swap colours (yellow ↔ cream). */
const BACK: Record<Tone, string> = {
  sun: "bg-cream",
  cream: "bg-sun",
  ink: "bg-sun",
};

/**
 * "Card stack" CTA: a solid front card (label + inline arrow) with a contrasting card peeking out
 * behind it. On hover the two fan apart like picking a card; presses down on :active.
 */
export function Button({
  href,
  children,
  tone = "sun",
  size = "md",
  className = "",
  disabled = false,
  onClick,
}: {
  href: string;
  children: ReactNode;
  tone?: Tone;
  size?: "sm" | "md";
  className?: string;
  /** Renders inert (no link, not focusable) and visibly muted. */
  disabled?: boolean;
  /** Optional click handler (e.g. open a modal instead of navigating). */
  onClick?: (e: ReactMouseEvent<HTMLAnchorElement>) => void;
}) {
  const sizes = size === "sm" ? "h-10 px-4 text-[14px] gap-2" : "h-[50px] px-6 text-[15px] gap-2.5";
  const radius = size === "sm" ? "rounded-[10px]" : "rounded-[12px]";
  return (
    <a
      href={disabled ? undefined : href}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      onClick={onClick}
      className={`group relative isolate inline-flex whitespace-nowrap font-semibold tracking-[-0.005em] transition-transform duration-[160ms] ease-(--ease-out) active:scale-[0.97] ${disabled ? "pointer-events-none opacity-55 saturate-50" : ""} ${className}`}
    >
      {/* the card behind — fans out on hover */}
      <span
        aria-hidden
        className={`absolute inset-0 -z-10 ${radius} ${BACK[tone]} translate-x-[4px] translate-y-[4px] rotate-[2deg] transition-transform duration-300 ease-(--ease-out) [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-[7px] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-y-[3px] [@media(hover:hover)_and_(pointer:fine)]:group-hover:rotate-[4deg]`}
      />
      {/* the front card */}
      <span
        className={`inline-flex w-full items-center justify-center ${radius} ${TONES[tone]} ${sizes} shadow-[0_1px_2px_rgb(30_34_45/0.14),0_8px_18px_-10px_rgb(30_34_45/0.4)] transition-transform duration-300 ease-(--ease-out) [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-[2px] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-rotate-[0.75deg]`}
      >
        {children}
        <svg
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden
          className="h-4 w-4 shrink-0 transition-transform duration-200 ease-(--ease-out) [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-1"
        >
          <path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </a>
  );
}

export function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-3.5 py-1.5 text-[13px] font-semibold leading-none text-ink ${className}`}
    >
      {children}
    </span>
  );
}
