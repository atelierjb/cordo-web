"use client";

import { cubicBezier as bezierEasing } from "motion";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { prefersReducedMotion } from "./intro";
import { cubicBezier, useOnReplay, useTuning } from "./tuning";

const subscribeMotion = (onChange: () => void) => {
  const list = window.matchMedia("(prefers-reduced-motion: reduce)");
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};

// The Total deposits number — an odometer: each digit is a column of 0–9 that rolls to its new value,
// so only the digits that change move. The first time it comes into view it spins up to its number:
// it starts `spinCount` below and races up, fast at first, then slower and slower until it lands —
// and from there it ticks up by one, steadily, while the card is on screen and the tab is visible.
// Reduce Motion: the number stands still. (Its timings: tuning.ts › balance.)

/** Shorter than this between steps, a digit changes at once rather than rolling. */
const minRollMs = 24;

/**
 * One digit column, rolling over `duration` ms (0: at once). A 9 → 0 rolls on to a second 0 below the
 * 9, then snaps back to the top one; if the next change comes before that roll has finished, it
 * changes at once, rather than rolling back up through every digit.
 */
function Digit({ value, duration }: { value: number; duration: number }) {
  const [shown, setShown] = useState(value);
  const [animate, setAnimate] = useState(true);
  const previous = useRef(value);
  /** A 9 → 0 that hasn't snapped back to the top yet. */
  const wrapping = useRef(false);
  const { rollEase } = useTuning("balance");

  useEffect(() => {
    if (value === previous.current) return;
    const smooth = duration > 0 && !wrapping.current;
    const wrapped = smooth && value === 0 && previous.current === 9;
    previous.current = value;
    wrapping.current = wrapped;
    setAnimate(smooth);
    setShown(wrapped ? 10 : value);
  }, [value, duration]);

  return (
    // Masked top and bottom only (clip-path, not overflow), so a glyph's ink can spill past its
    // column sideways — the tight tracking makes columns narrower than the digits.
    <span className="relative inline-block h-[1em] align-top" style={{ clipPath: "inset(0 -0.5em)" }}>
      <span
        className="flex flex-col"
        style={{
          transform: `translateY(${-shown}em)`,
          transition: animate ? `transform ${duration}ms ${cubicBezier(rollEase)}` : "none",
        }}
        onTransitionEnd={() => {
          if (shown === 10) {
            wrapping.current = false;
            setAnimate(false);
            setShown(0);
          }
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => (
          <span key={i} className="block h-[1em] leading-none">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

type Phase = "waiting" | "spinning" | "ticking";

export function TickingBalance({
  from,
  className = "",
  style,
}: {
  from: number;
  className?: string;
  style?: CSSProperties;
}) {
  const { tickMs, rollMs, spinCount, spinMs, spinEase } = useTuning("balance");
  const [count, setCount] = useState(from);
  /** How long the digits roll on the latest change: shorter while it spins, so each roll finishes
   *  before the next step. Null: the usual roll. */
  const [roll, setRoll] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("waiting");
  /** Bumped by the panel's Replay, to wait and spin up again. */
  const [round, setRound] = useState(0);
  const root = useRef<HTMLParagraphElement>(null);

  /** Whether it may move: false on the server and under Reduce Motion (it then shows its number). */
  const moving = useSyncExternalStore(subscribeMotion, () => !prefersReducedMotion(), () => false);
  /** Before it's seen it waits at the start of the spin, below its number. */
  const waiting = moving && phase === "waiting";

  useOnReplay(() => {
    setPhase("waiting");
    setRound((r) => r + 1);
  });

  // Spin up the first time it comes into view.
  useEffect(() => {
    const el = root.current;
    if (!el || !waiting) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setRoll(0);
        setCount(from - spinCount);
        setPhase("spinning");
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [waiting, round, from, spinCount]);

  // The spin: where it is follows the curve, and each step rolls in the time it had since the last.
  useEffect(() => {
    if (phase !== "spinning") return;
    const start = from - spinCount;
    const ease = bezierEasing(...spinEase);
    const begin = performance.now();
    let last = start;
    let lastAt = begin;
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - begin) / spinMs);
      // Rounded down, so the last steps stretch out and it lands as the curve reaches its end (a curve
      // that runs past the end lands early: the count is held at the number, never past it).
      const value = start + Math.floor(spinCount * Math.min(1, ease(progress)));
      if (value !== last) {
        const gap = now - lastAt;
        setRoll(gap < minRollMs ? 0 : Math.min(rollMs, Math.round(gap * 0.85)));
        setCount(value);
        last = value;
        lastAt = now;
      }
      if (progress < 1) {
        frame = requestAnimationFrame(step);
        return;
      }
      setCount(from);
      setRoll(null);
      setPhase("ticking");
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [phase, from, spinCount, spinMs, spinEase, rollMs]);

  // Then up by one, steadily, while it's on screen.
  useEffect(() => {
    const el = root.current;
    if (!el || phase !== "ticking") return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    observer.observe(el);
    const timer = window.setInterval(() => {
      if (visible && !document.hidden) setCount((c) => c + 1);
    }, tickMs);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [phase, tickMs]);

  const digits = String(waiting ? from - spinCount : count).split("").map(Number);
  const duration = waiting ? 0 : (roll ?? rollMs);
  return (
    <p ref={root} className={className} style={style}>
      <span className="sr-only">A growing number of deposits</span>
      {/* Tabular figures: every digit is the same width (Untitled Sans tnum), so the number never shifts.
          A block-level row: without overflow:hidden, each column's baseline is its strip's last digit,
          so an inline row would line up on that and grow ~10em taller than it looks. */}
      <span aria-hidden className="flex leading-none tabular-nums">
        {digits.map((d, i) => (
          // Keyed from the right, so the ones digit stays the ones digit when a new column appears.
          <Digit key={digits.length - i} value={d} duration={duration} />
        ))}
      </span>
    </p>
  );
}
