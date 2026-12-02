"use client";

import { createContext, useContext, useEffect, useRef, useSyncExternalStore } from "react";

// The landing page's motion settings, in one place. Components read them with `useTuning`; in
// development the DialKit panel (dials.tsx) changes them live, section by section. In production
// nothing writes to the store, so these defaults are the page's values — when a tuning is right,
// copy it here.

type Bezier = [number, number, number, number];

/** The landing page's sections, as the panel groups them (dial-section.tsx marks them on the page). */
export type SectionId =
  | "hero"
  | "problem"
  | "reframe"
  | "prompts"
  | "bento"
  | "flipBack"
  | "privacy"
  | "why"
  | "closing";

/** Headings, tiles and visuals rising into view (reveal.tsx). */
const reveal = {
  distance: 64,
  durationMs: 800,
  ease: [0.23, 1, 0.32, 1] as Bezier,
  /** Between one element and the next in a group. */
  staggerMs: 80,
  scale: 1,
  fade: true,
  /** How far into the viewport an element's top comes before it plays, as a share of its height. */
  threshold: 0.1,
  /** Visuals (cards, stacks, the fading week) travel and scale on their own; the rest is shared. */
  visualDistance: 64,
  visualScale: 1,
};
export type RevealSettings = typeof reveal;

/** A card pile (card-stack.tsx). */
const stack = { spread: 0.7, depth: 0.5, tilt: 18, speed: 0.85 };

export const defaults = {
  /** The hero phone rising and turning with the scroll (hero-scroll.tsx). Shares are of the turn's scroll. */
  heroScroll: {
    /** The last frame lands at this multiple of the scroll it takes the copy to leave the viewport. */
    overrun: 1.65,
    /** After the last frame, the stage holds for this share of the turn's scroll before letting go.
     *  None: scroll that moves nothing on screen reads as the page being taken over. */
    hold: 0,
    /** The turn follows the scroll a moment behind (s: how long it takes to make up most of the
     *  distance; 0 locks it to the scroll), so a scroll glides into the frames rather than stepping
     *  them. Only the turn: the rise stays with the scroll, as it sits under the scrolling copy. */
    follow: 0.14,
    /** The phone reaches the middle at this share of the turn… */
    riseShare: 0.85,
    /** …on this curve: an ease-in-out that runs a touch past the middle and settles back. */
    riseEase: [0.455, 0.03, 0.57, 1.08] as Bezier,
    /** How the frames pace out over the scroll: about linear, as the render was timed. */
    turnEase: [0, 0, 1, 0.99] as Bezier,
    /** The render's frame the turn starts on: the earlier ones are skipped, so the phone starts tilted
     *  up rather than nearly edge-on (0 = edge-on; up to 60). */
    startFrame: 24,
    /** The flat phone first lies `fold` px above the viewport's bottom edge and at least `gap` px
     *  below the copy; where that's too little room it starts lower, partly under the fold. Always at
     *  full size: growing while it turns reads as a second, separate movement. */
    fold: 20,
    gap: 48,
  },
  /** Where a scroll by wheel, trackpad or finger comes to rest close to a resting place — the hero
   *  phone landed (live), or a section that fits the viewport centred in it — the page drifts the
   *  rest of the way (scroll-settle.tsx). `idleMs` after the last scroll; only within `ahead` of the
   *  viewport's height in the direction it was going, or `behind` back the way it came (the phone's
   *  landing reaches further: `phoneAhead`, `phoneBehind`, as a step short of it leaves the screen
   *  dead); taking up to `maxMs` on `ease`. Any wheel, touch or key stops it at once. */
  settle: {
    idleMs: 220,
    ahead: 0.16,
    behind: 0.08,
    phoneAhead: 0.3,
    phoneBehind: 0.16,
    maxMs: 700,
    ease: [0.45, 0, 0.2, 1] as Bezier,
  },
  /** The ground fading from night to the pale grey over the end of the turn (hero-backdrop.tsx). */
  backdrop: {
    /** The fade's start and end, as shares of the turn's scroll (1 = the last frame). */
    from: 0.75,
    to: 1,
    ease: [0, 0, 1, 1] as Bezier,
    /** The colour space the mix runs through: it sets the colours in between. */
    space: "oklab" as "oklab" | "oklch" | "srgb",
  },
  /** The page-wide reveal… */
  reveal,
  /** …and a section's own, where it has one (null or missing: it follows the page-wide reveal). The
   *  hero's copy and phone step in further apart, as the page's opening. */
  revealBySection: {
    hero: { ...reveal, staggerMs: 165 },
    /** What you get: no travel — the heading fades in, the tiles fade and grow from 95%. */
    bento: { ...reveal, distance: 0, staggerMs: 200, visualDistance: 0, visualScale: 0.95 },
  } as Partial<Record<SectionId, RevealSettings | null>>,
  /** The hero's E·S·P rings walking through a deposit (esp-rings.tsx). */
  rings: { stepMs: 1500 },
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
  /** The Total deposits number (ticking-balance.tsx), counting as on the app's Home screen
   *  (CountUpNumber.swift): up from `rampBy` below its number over `rampMs`, faster and faster, then a
   *  pop — up to `popScale` over `popUpMs`, back on a no-bounce spring over `popBackMs`; then up by
   *  one, popping, every `tickMs`. The count and the pop's timing are the app's own; the pop is much
   *  smaller than the app's 1.42 — at this size, that much read as a bounce. */
  balance: {
    tickMs: 1600,
    rampBy: 10,
    rampMs: 550,
    popScale: 1.08,
    popUpMs: 130,
    popBackMs: 360,
  },
  /** The fleeting-feeling piles (feeling-piles.tsx): a deposit every `stepMs`; each square lands,
   *  sinks or fades over `dropMs`. */
  piles: { stepMs: 800, dropMs: 525 },
  /** The Split bands (split-bands.tsx): equal strips for `holdMs`, then each rises over `riseMs`,
   *  `staggerMs` after the one below (0: all together). */
  split: { holdMs: 400, riseMs: 1200, staggerMs: 200 },
  /** The deposits calendar (deposit-calendar.tsx): "today" moves on a day every `dayMs`. */
  calendar: { dayMs: 700 },
  /** The Flip back pile (stack-deck.tsx), which moves on by itself every `autoplayMs`. It pops in as
   *  it comes into view, like Why it works' fan: from `popFrom` of its size, the back card first,
   *  `popStaggerMs` apart, `popDelayMs` after it's in view, overshooting by `bounciness`. `nudgeAfterMs`
   *  after the top card has landed it gives a little tug, `nudge` of the pile's width the way a throw
   *  goes, and springs back: a hint that it can be thrown. */
  flipBackStack: {
    ...stack,
    autoplayMs: 6000,
    popFrom: 0.5,
    bounciness: 0.6,
    popDelayMs: 150,
    popStaggerMs: 90,
    nudgeAfterMs: 500,
    nudge: 0.07,
  },
  /** Why it works' fan of cards (bounce-cards.tsx): each at most `cardMax` px wide (on a phone,
   *  `cardShare` of the width), `aspect` times as tall — the cards' original 22:27 — leaning up to
   *  `rotation`°, the outer ones dropped by `arc` px. They pop in `delayMs` after the fan is in view,
   *  `staggerMs` apart, overshooting by `bounciness`; the one you point at grows to `hoverScale` and
   *  lifts `hoverLift` of its height, the others clearing it by `gap` px. */
  whyFan: {
    cardMax: 340,
    aspect: 27 / 22,
    cardShare: 0.8,
    rotation: 8,
    arc: 24,
    hoverScale: 1.06,
    hoverLift: 0.04,
    gap: 16,
    bounciness: 0.6,
    delayMs: 150,
    staggerMs: 70,
  },
  /** The ground turning night over the closing lines (hero-backdrop.tsx): it starts as the heading's
   *  middle is `start` of the way down the viewport (1: its bottom edge) and is night when it's at
   *  `end`, on `ease`. Its type switches from dark to light while the fade is `typeAt` of the way
   *  through, over `typeSpan` of it. */
  night: { start: 0.95, end: 0.55, ease: [0, 0, 1, 1] as Bezier, typeAt: 0.5, typeSpan: 0.1 },
  /** The closing lines (closing.tsx), filling in with the scroll like the reframe (scroll-fill.tsx).
   *  `faint` is as faint as the night's light type gets and still reads (3:1, for type this large,
   *  against the night: 0.37 at least). */
  closing: { faint: 0.38, soft: 2.5, linePause: 1, startAt: 0.75, endAt: 0.35 },
  /** The reframe (reframe.tsx), tied to the scroll: every word starts at `faint` (the grey's
   *  opacity) and they fill in, `soft` words at a time, with a `linePause` (in words) between the lines,
   *  while the heading's middle travels from `startAt` to `endAt` of the viewport's height (1: the
   *  bottom). Then "what you did" is marked, sweeping in over `markMs`. */
  reframe: { faint: 0.12, soft: 2.5, linePause: 0.6, startAt: 0.75, endAt: 0.5, markMs: 600 },
  /** The progressive blur fading in over the problem's headline (progressive-blur.tsx), starting
   *  `headlineDelayMs` after it's in view. */
  blur: {
    problem: { durationMs: 1800, headlineDelayMs: 400 },
  },
};

export type Tuning = typeof defaults;
export type TuningKey = keyof Tuning;

let current: Tuning = defaults;
const replays: Partial<Record<SectionId, number>> = {};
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

/** Gives a section its own reveal, or (null) has it follow the page-wide one again. */
export function setSectionReveal(section: SectionId, value: RevealSettings | null) {
  setTuning("revealBySection", { ...current.revealBySection, [section]: value });
}

/** Plays a section's one-time animations again (the panel's Replay buttons). */
export function replay(...sections: SectionId[]) {
  for (const section of sections) replays[section] = (replays[section] ?? 0) + 1;
  emit();
}

/** One group of settings; the defaults on the server and while hydrating. */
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

/** The section a component sits in (dial-section.tsx), or null outside one. */
export const SectionContext = createContext<SectionId | null>(null);
export const useSection = () => useContext(SectionContext);

/** The reveal for the section a component sits in: its own, or the page-wide one. */
export function useReveal(): RevealSettings {
  const section = useSection();
  const pageWide = useTuning("reveal");
  const bySection = useTuning("revealBySection");
  return (section && bySection[section]) || pageWide;
}

/** Calls `run` each time the section it sits in is replayed — never on mount. */
export function useOnReplay(run: () => void) {
  const section = useSection();
  const count = useSyncExternalStore(
    subscribe,
    () => (section ? (replays[section] ?? 0) : 0),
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
