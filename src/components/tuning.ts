"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

// The landing page's motion settings, in one place. Components read them with `useTuning`; in
// development the DialKit panel (dials.tsx) changes them live. In production nothing writes to the
// store, so these defaults are the page's values — when a tuning is right, copy it here.

type Bezier = [number, number, number, number];

export const defaults = {
  /** The hero phone rising and turning with the scroll (hero-scroll.tsx). Shares are of the turn's scroll. */
  heroScroll: {
    /** The last frame lands at this multiple of the scroll it takes the copy to leave the viewport. */
    overrun: 1.65,
    /** After the last frame, the stage holds for this share of the turn's scroll before letting go. */
    hold: 0,
    /** The phone reaches the middle at this share of the turn… */
    riseShare: 0.85,
    /** …on this curve: an ease-in-out that runs a touch past the middle and settles back. */
    riseEase: [0.455, 0.03, 0.57, 1.08] as Bezier,
    /** How the frames pace out over the scroll: about linear, as the render was timed. */
    turnEase: [0, 0, 1, 0.99] as Bezier,
    /** The flat phone first lies `fold` px above the viewport's bottom edge and at least `gap` px
     *  below the copy; where that's too little room it starts smaller, down to `minScale`. */
    fold: 24,
    gap: 48,
    minScale: 0.6,
  },
  /** The ground fading from night to the pale grey over the end of the turn (hero-backdrop.tsx). */
  backdrop: {
    /** The fade's start and end, as shares of the turn's scroll (1 = the last frame). */
    from: 0.7,
    to: 1,
    ease: [0, 0, 1, 1] as Bezier,
    /** The colour space the mix runs through: it sets the colours in between. */
    space: "oklab" as "oklab" | "oklch" | "srgb",
  },
  /** Section headings and tiles rising into view (reveal.tsx). */
  reveal: {
    distance: 64,
    durationMs: 800,
    ease: [0.23, 1, 0.32, 1] as Bezier,
    /** Between one element and the next in a group. */
    staggerMs: 80,
    scale: 1,
    fade: true,
    /** How far into the viewport an element's top comes before it plays, as a share of its height. */
    threshold: 0.1,
  },
  /** The hero's E·S·P rings walking through a deposit (esp-rings.tsx). */
  rings: { stepMs: 1600 },
  /** The problem section's week, stacking up and fading (fading-week.tsx). */
  fadingWeek: {
    stepMs: 1100,
    fadeMs: 550,
    fadeEase: [0.16, 1, 0.3, 1] as Bezier,
    /** Each row back is this size of the one in front… */
    shrink: 0.92,
    /** …and each step back this share of the one before. */
    closeUp: 0.92,
  },
  /** Three short prompts (esp-prompts.tsx). */
  prompts: { stepMs: 4200, typeMs: 16 },
  /** The Total deposits odometer (ticking-balance.tsx). */
  balance: { tickMs: 1600, rollMs: 450, rollEase: [0.23, 1, 0.32, 1] as Bezier },
  /** Both card piles: Flip back (stack-deck.tsx) and Why it works (why-section.tsx). */
  stacks: { spread: 0.7, depth: 0.5, tilt: 18, speed: 0.85, autoplayMs: 6000 },
  /** What changes, card by card (what-changes.tsx); each `…AtMs` is from the card's start. */
  whatChanges: {
    staggerMs: 450,
    beforeMs: 600,
    blurAtMs: 900,
    afterAtMs: 1700,
    afterMs: 500,
    markAtMs: 2000,
    markMs: 600,
    countMs: 900,
  },
  /** The progressive blur fading in over a line (progressive-blur.tsx). */
  blur: { durationMs: 1800, headlineDelayMs: 400 },
};

export type Tuning = typeof defaults;
export type TuningKey = keyof Tuning;
export type Replayable = "reveal" | "whatChanges" | "blur";

let current: Tuning = defaults;
const replays: Record<Replayable, number> = { reveal: 0, whatChanges: 0, blur: 0 };
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const emit = () => listeners.forEach((listener) => listener());

export function setTuning<K extends TuningKey>(key: K, value: Tuning[K]) {
  current = { ...current, [key]: value };
  emit();
}

/** Plays a one-time animation again (the panel's Replay buttons). */
export function replay(key: Replayable) {
  replays[key] += 1;
  emit();
}

/** One section's settings; the defaults on the server and while hydrating. */
export function useTuning<K extends TuningKey>(key: K): Tuning[K] {
  return useSyncExternalStore(
    subscribe,
    () => current[key],
    () => defaults[key],
  );
}

/**
 * For an effect that mustn't restart when a setting changes (a scroll handler, frames loading): the
 * latest settings in a ref, and `onChange` after each change (never on mount).
 */
export function useTuningRef<K extends TuningKey>(key: K, onChange: () => void) {
  const value = useTuning(key);
  const ref = useRef(value);
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  useEffect(() => {
    if (ref.current === value) return;
    ref.current = value;
    latest.current();
  }, [value]);
  return ref;
}

/** Calls `run` each time `key` is replayed — never on mount. */
export function useOnReplay(key: Replayable, run: () => void) {
  const count = useSyncExternalStore(
    subscribe,
    () => replays[key],
    () => 0,
  );
  const latest = useRef(run);
  const seen = useRef(count);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    if (count === seen.current) return;
    seen.current = count;
    latest.current();
  }, [count]);
}

export const cubicBezier = ([x1, y1, x2, y2]: Bezier) => `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`;
