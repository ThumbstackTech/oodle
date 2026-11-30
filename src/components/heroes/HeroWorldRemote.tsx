"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { sayings } from "@/content/site";
import Oodle from "../ui/Oodle";
import PatternBg from "../ui/PatternBg";
import SpeechBubble from "../ui/SpeechBubble";
import HeroHeading from "./HeroHeading";
import { WORLDS } from "./worlds";

/** How long each world stays on screen before the next one wipes in. */
const CYCLE_MS = 2500;

type Layer = { i: number; key: number; origin: { x: string; y: string } };

/**
 * Hero — the whole hero *is* a world. It changes world on its own every CYCLE_MS: the new world
 * wipes in (clip-path circle) and its cast pops up along the bottom. No controls.
 * Pauses while a cast member is being poked, when the hero is off-screen, and for reduced motion.
 */
export default function HeroWorldRemote() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const keyRef = useRef(1);
  const inView = useInView(sectionRef, { amount: 0.3 });

  const [active, setActive] = useState(0);
  const [layers, setLayers] = useState<Layer[]>([{ i: 0, key: 0, origin: { x: "50%", y: "70%" } }]);
  // which cast member is being hovered / tapped (null = none)
  const [poked, setPoked] = useState<number | null>(null);
  const paused = poked !== null || !inView || !!reduce;

  // Auto-advance to the next world; restarts whenever the world changes or the pause state flips.
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => {
      const i = (active + 1) % WORLDS.length;
      setActive(i);
      setLayers((ls) => [...ls.slice(-1), { i, key: keyRef.current++, origin: { x: "50%", y: "100%" } }]);
    }, CYCLE_MS);
    return () => window.clearTimeout(t);
  }, [active, paused]);

  const w = WORLDS[active];

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="The three Oodle worlds"
      className="relative isolate flex min-h-[max(100svh,760px)] flex-col overflow-hidden pt-[112px] sm:pt-[128px]"
    >
      {/* World backgrounds — the newest wipes in over the previous one */}
      {layers.map((l, idx) => {
        const lw = WORLDS[l.i];
        const isNew = idx === layers.length - 1 && layers.length > 1;
        return (
          <motion.div
            key={l.key}
            className={`absolute inset-0 -z-10 ${lw.bg}`}
            initial={isNew ? { clipPath: `circle(0% at ${l.origin.x} ${l.origin.y})` } : false}
            animate={{ clipPath: `circle(150% at ${l.origin.x} ${l.origin.y})` }}
            transition={{ duration: 0.7, ease: [0.77, 0, 0.175, 1] }}
          >
            <PatternBg src={lw.pattern} className="opacity-70" />
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(ellipse 70% 55% at 50% 32%, ${lw.hex} 35%, color-mix(in srgb, ${lw.hex} 40%, transparent) 75%, transparent)`,
              }}
            />
          </motion.div>
        );
      })}

      <div className="flex flex-1 flex-col justify-center pb-6">
      <div className="px-4 sm:px-6">
        <HeroHeading tone="dark" size="lg" accent="text-sun" eyebrow={false} />
      </div>

      {/* World line */}
      <div className="relative z-20 mt-7 px-6 text-center sm:mt-8" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div
            key={w.id}
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
            transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1], delay: 0.15 }}
            className="flex flex-col items-center gap-1"
          >
            <p className="font-display text-[20px] leading-none text-sun sm:text-[26px]">{w.game}</p>
            <p className="text-[15px] font-semibold leading-snug text-cream sm:text-[18px]">{w.tagline}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      </div>

      {/* The cast — cream sticker outline keeps every Oodle readable on every world */}
      <div
        className={`relative flex h-[clamp(96px,min(26svh,23vw),220px)] ${poked !== null ? "z-40" : "z-20"} items-end justify-center gap-[3vw] px-3 max-sm:h-[clamp(96px,26vw,130px)] sm:gap-[1.5vw]`}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPoked(null)}
      >
        <AnimatePresence mode="popLayout">
          {w.cast.map((shape, k) => (
            <motion.div
              key={`${w.id}-${shape}`}
              className={`h-full origin-bottom ${k >= 4 ? "max-sm:hidden" : ""}`}
              initial={{ y: "110%", rotate: k % 2 ? 8 : -8 }}
              animate={{ y: "6%", rotate: 0 }}
              exit={{ y: "110%", transition: { duration: 0.2, ease: [0.7, 0, 0.84, 0], delay: k * 0.015 } }}
              transition={{ type: "spring", duration: 0.65, bounce: 0.35, delay: 0.15 + k * 0.04 }}
            >
              <CastMember
                world={w.id}
                shape={shape}
                k={k}
                last={k === w.cast.length - 1}
                poked={poked}
                onEnter={() => setPoked(k)}
                onTap={() => setPoked((p) => (p === k ? null : k))}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Soft hand-off into the cream section below: a tall, eased fade behind the cast melts the
          world colour into cream, and a gentler one over the cast's feet so they sink into the page. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[clamp(160px,32svh,300px)]"
        style={{
          background:
            "linear-gradient(to bottom, transparent 0%, color-mix(in srgb, var(--color-cream) 5%, transparent) 18%, color-mix(in srgb, var(--color-cream) 16%, transparent) 34%, color-mix(in srgb, var(--color-cream) 34%, transparent) 50%, color-mix(in srgb, var(--color-cream) 58%, transparent) 66%, color-mix(in srgb, var(--color-cream) 82%, transparent) 82%, var(--color-cream) 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-50 h-[clamp(48px,9svh,88px)]"
        style={{
          background:
            "linear-gradient(to bottom, transparent 0%, color-mix(in srgb, var(--color-cream) 22%, transparent) 40%, color-mix(in srgb, var(--color-cream) 62%, transparent) 72%, var(--color-cream) 100%)",
        }}
      />
    </section>
  );
}

/**
 * One member of the hero cast. Hover (or tap) and it springs up and says one of its lines;
 * its neighbours lean away to make room. The slideshow pauses while someone's being poked.
 */
function CastMember({
  world,
  shape,
  k,
  last,
  poked,
  onEnter,
  onTap,
}: {
  world: (typeof WORLDS)[number]["id"];
  shape: (typeof WORLDS)[number]["cast"][number];
  k: number;
  last: boolean;
  poked: number | null;
  onEnter: () => void;
  onTap: () => void;
}) {
  const on = poked === k;
  const near = poked !== null && Math.abs(poked - k) === 1;
  const dir = poked !== null && k > poked ? 1 : -1;
  const lines = sayings[`${world}-${shape}`] ?? [];
  const line = lines[k % Math.max(lines.length, 1)];

  return (
    <motion.button
      type="button"
      aria-label={line ? `Oodle says: ${line}` : "Oodle"}
      onPointerEnter={(e) => e.pointerType === "mouse" && onEnter()}
      // touch/pen: tap toggles · keyboard: Enter/Space toggles · mouse: hover already handles it
      onPointerUp={(e) => e.pointerType !== "mouse" && onTap()}
      onClick={(e) => e.detail === 0 && onTap()}
      className="relative block h-full cursor-pointer outline-none"
      animate={
        on
          ? { y: "-14%", scale: 1.1, rotate: k % 2 ? 4 : -4, x: 0 }
          : near
            ? { y: "2%", scale: 0.96, rotate: dir * 7, x: `${dir * 6}%` }
            : { y: 0, scale: 1, rotate: 0, x: 0 }
      }
      transition={{ type: "spring", duration: 0.45, bounce: 0.4 }}
      style={{ originY: 1 }}
    >
      <AnimatePresence>
        {on && line && (
          <motion.span
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.45 }}
            style={{ originX: k === 0 ? 0 : last ? 1 : 0.5, originY: 1 }}
            className={`pointer-events-none absolute bottom-[88%] z-30 ${k === 0 ? "left-0" : last ? "right-0" : k === 3 ? "left-1/2 -translate-x-1/2 max-sm:left-auto max-sm:right-0 max-sm:translate-x-0" : "left-1/2 -translate-x-1/2"}`}
          >
            <SpeechBubble className="max-sm:!px-2.5 max-sm:!py-1.5 max-sm:!text-[11.5px]">{line}</SpeechBubble>
          </motion.span>
        )}
      </AnimatePresence>
      <Oodle world={world} shape={shape} priority className="sticker h-full w-auto" sizes="220px" />
    </motion.button>
  );
}
