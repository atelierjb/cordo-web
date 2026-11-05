"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { prefersReducedMotion } from "./intro";
import { useOnReplay, useSection, useTuning } from "./tuning";

/**
 * A progressive blur over its positioned parent, sharp on the left and blurring towards the right:
 * four backdrop blurs, each stronger and starting a band further right (globals.css,
 * .progressive-blur). It fades in when the nearest `[data-started]` ancestor turns "true", after
 * `--blur-delay`; `--blur-scale` scales its strength to the type it covers. Without JavaScript or
 * under Reduce Motion it isn't drawn.
 */
export function ProgressiveBlur() {
  return (
    <span aria-hidden className="progressive-blur">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

/**
 * A line of type that blurs out to the right once it's in view: the What changes headline's
 * "From a fleeting feeling". `scale` sizes the blur to the type (1 suits ~22px text).
 */
export function BlurredLine({ children, scale = 1, delayMs }: { children: ReactNode; scale?: number; delayMs?: number }) {
  const [started, setStarted] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const { durationMs, headlineDelayMs } = useTuning("blur")[useSection() === "whatChanges" ? "whatChanges" : "problem"];
  /** Bumped by the panel's Replay, to wait for the line to come into view again. */
  const [round, setRound] = useState(0);
  useOnReplay(() => {
    setStarted(false);
    setRound((r) => r + 1);
  });

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setStarted(true);
        observer.disconnect();
      },
      { threshold: 1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [round]);

  return (
    // Room around the line, so the blur's box (its edges softened, below) sits clear of the ink.
    <span
      ref={root}
      data-started={started}
      className="progressive-blur-line relative -mx-[0.5em] -my-[0.3em] inline-block px-[0.5em] py-[0.3em]"
      style={
        {
          "--blur-scale": scale,
          "--blur-delay": `${delayMs ?? headlineDelayMs}ms`,
          "--blur-ms": `${durationMs}ms`,
        } as CSSProperties
      }
    >
      {children}
      <ProgressiveBlur />
    </span>
  );
}
