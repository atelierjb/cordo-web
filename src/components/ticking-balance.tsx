"use client";

import { animate, type AnimationPlaybackControls } from "motion";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { prefersReducedMotion } from "./intro";
import { useOnReplay, useTuning } from "./tuning";

const subscribeMotion = (onChange: () => void) => {
  const list = window.matchMedia("(prefers-reduced-motion: reduce)");
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};

// The Total deposits number, counting as it does on the app's Home screen (the ESP app's
// CountUpNumber.swift). The first time it comes into view it counts up from `rampBy` below its
// number — slow first ticks, faster and faster as it nears it, the whole count taking `rampMs` however
// many numbers it covers — each number snapping in crisply (no roll, no morph), and lands with a pop:
// a quick ease-out up to `popScale`, then a spring back to size with no bounce. From there it ticks up
// by one every `tickMs`, popping each time, as a new deposit does in the app — while the card is on
// screen and the tab is visible. Reduce Motion: the number stands still, no pop. (Its timings:
// tuning.ts › balance.)

/** Per-tick delays that shrink (the count accelerates) and add up to `total` ms: weights falling
 *  linearly from 1 for the first tick to 0.22 for the last, as in the app. */
function acceleratingIntervals(count: number, total: number) {
  if (count <= 1) return [total];
  const weights = Array.from({ length: count }, (_, i) => 1 - 0.78 * (i / (count - 1)));
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => (w / sum) * total);
}

/** The landing pop: up on SwiftUI's .easeOut (the same curve as Motion's easeOut), then back to size
 *  on a spring with no bounce. A pop still running is cut short by the next. */
export function popOnce(
  el: HTMLElement | null,
  running: { current: AnimationPlaybackControls | null },
  { popScale, popUpMs, popBackMs }: { popScale: number; popUpMs: number; popBackMs: number },
) {
  if (!el) return;
  running.current?.stop();
  const up = animate(el, { scale: popScale }, { duration: popUpMs / 1000, ease: "easeOut" });
  running.current = up;
  up.then(() => {
    if (running.current !== up) return;
    running.current = animate(el, { scale: 1 }, { type: "spring", visualDuration: popBackMs / 1000, bounce: 0 });
  });
}

type Phase = "waiting" | "counting" | "ticking";

export function TickingBalance({
  from,
  className = "",
  style,
}: {
  from: number;
  className?: string;
  style?: CSSProperties;
}) {
  const { tickMs, rampBy, rampMs, popScale, popUpMs, popBackMs } = useTuning("balance");
  const [count, setCount] = useState(from);
  const [phase, setPhase] = useState<Phase>("waiting");
  /** Bumped by the panel's Replay, to wait and count up again. */
  const [round, setRound] = useState(0);
  const root = useRef<HTMLParagraphElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const popping = useRef<AnimationPlaybackControls | null>(null);

  /** Whether it may move: false on the server and under Reduce Motion (it then shows its number). */
  const moving = useSyncExternalStore(subscribeMotion, () => !prefersReducedMotion(), () => false);
  /** Before it's seen it waits at the start of the count, below its number. */
  const waiting = moving && phase === "waiting";

  useOnReplay(() => {
    popping.current?.stop();
    // Motion leaves the pop's last value on the inline transform.
    if (number.current) number.current.style.transform = "";
    setPhase("waiting");
    setRound((r) => r + 1);
  });

  // Count up the first time it comes into view.
  useEffect(() => {
    const el = root.current;
    if (!el || !waiting) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setCount(Math.max(0, from - rampBy));
        setPhase("counting");
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [waiting, round, from, rampBy]);

  // The count: one number at a time, each after a shorter wait than the last, then the pop.
  useEffect(() => {
    if (phase !== "counting") return;
    const start = Math.max(0, from - rampBy);
    const values = Array.from({ length: from - start }, (_, i) => start + i + 1);
    const intervals = acceleratingIntervals(values.length, rampMs);
    let timer = 0;
    let index = 0;
    const next = () => {
      if (index >= values.length) {
        popOnce(number.current, popping, { popScale, popUpMs, popBackMs });
        setPhase("ticking");
        return;
      }
      timer = window.setTimeout(() => {
        setCount(values[index]);
        index++;
        next();
      }, intervals[index]);
    };
    next();
    return () => window.clearTimeout(timer);
  }, [phase, from, rampBy, rampMs, popScale, popUpMs, popBackMs]);

  // Then up by one, popping, steadily, while it's on screen.
  useEffect(() => {
    const el = root.current;
    if (!el || phase !== "ticking") return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    observer.observe(el);
    const timer = window.setInterval(() => {
      if (!visible || document.hidden) return;
      setCount((c) => c + 1);
      popOnce(number.current, popping, { popScale, popUpMs, popBackMs });
    }, tickMs);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [phase, tickMs, popScale, popUpMs, popBackMs]);

  useEffect(() => () => popping.current?.stop(), []);

  return (
    <p ref={root} className={className} style={style}>
      <span className="sr-only">A growing number of deposits</span>
      {/* Tabular figures: every digit is the same width (Untitled Sans tnum), so the number never
          shifts as it counts. It pops from its bottom-right corner, where it's pinned in the card, so
          it grows up and into the card rather than past its edge (the card clips, for the watermark). */}
      <span ref={number} aria-hidden className="block origin-bottom-right leading-none tabular-nums">
        {waiting ? Math.max(0, from - rampBy) : count}
      </span>
    </p>
  );
}
