"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "./intro";
import { cubicBezier, useTuning } from "./tuning";

// The Total deposits number, always ticking up by one — an odometer: each digit is a column of
// 0–9 that rolls to its new value, so only the digits that change move. It runs only while the card
// is on screen and the tab is visible. Reduce Motion: the number stands still.

/** One digit column. A 9 → 0 rolls on to a second 0 below the 9, then snaps back to the top one. */
function Digit({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const [animate, setAnimate] = useState(true);
  const previous = useRef(value);
  const { rollMs, rollEase } = useTuning("balance");

  useEffect(() => {
    if (value === previous.current) return;
    const wrapped = value === 0 && previous.current === 9;
    previous.current = value;
    setAnimate(true);
    setShown(wrapped ? 10 : value);
  }, [value]);

  return (
    // Masked top and bottom only (clip-path, not overflow), so a glyph's ink can spill past its
    // column sideways — the tight tracking makes columns narrower than the digits.
    <span className="relative inline-block h-[1em] align-top" style={{ clipPath: "inset(0 -0.5em)" }}>
      <span
        className="flex flex-col"
        style={{
          transform: `translateY(${-shown}em)`,
          transition: animate ? `transform ${rollMs}ms ${cubicBezier(rollEase)}` : "none",
        }}
        onTransitionEnd={() => {
          if (shown === 10) {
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

export function TickingBalance({
  from,
  className = "",
  style,
}: {
  from: number;
  className?: string;
  style?: CSSProperties;
}) {
  const [count, setCount] = useState(from);
  const root = useRef<HTMLParagraphElement>(null);
  const { tickMs } = useTuning("balance");

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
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
  }, [tickMs]);

  const digits = String(count).split("").map(Number);
  return (
    <p ref={root} className={className} style={style}>
      <span className="sr-only">A growing number of deposits</span>
      {/* Tabular figures: every digit is the same width (Untitled Sans tnum), so the number never shifts.
          A block-level row: without overflow:hidden, each column's baseline is its strip's last digit,
          so an inline row would line up on that and grow ~10em taller than it looks. */}
      <span aria-hidden className="flex leading-none tabular-nums">
        {digits.map((d, i) => (
          // Keyed from the right, so the ones digit stays the ones digit when a new column appears.
          <Digit key={digits.length - i} value={d} />
        ))}
      </span>
    </p>
  );
}
