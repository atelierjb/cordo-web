"use client";

import { cubicBezier } from "motion";
import { useEffect, useRef } from "react";
import { useTuningRef } from "./tuning";

// The landing page's ground behind the hero: night while the phone turns, fading to the pale grey
// over the last stretch of the turn — by default from 70% of the way through to the last frame
// (tuning.ts › backdrop; hero-scroll.tsx records where the last frame lands on the track as
// data-turn-end), so the problem section
// comes up on the pale grey. Without the turn (Reduce Motion), it fades as the problem section comes
// up instead, from when its top is 90% of the way down the viewport to when it's at 40%. It drives
// --page-bg on <html>, which html and body paint (globals.css), and clears it on leaving the page,
// so other pages keep the plain ground. The fade follows the scroll; it isn't motion to reduce.

const from = 0.9;
const to = 0.4;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function HeroBackdrop({ until }: { until: string }) {
  /** Repaints with new settings. */
  const repaint = useRef(() => {});
  const tuning = useTuningRef("backdrop", () => repaint.current());

  useEffect(() => {
    const target = document.getElementById(until);
    const hero = document.querySelector<HTMLElement>(".hero-scroll");
    if (!target) return;
    const root = document.documentElement;
    let frame = 0;
    let ease = cubicBezier(...tuning.current.ease);

    const update = () => {
      frame = 0;
      const { from: turnFrom, to: turnTo, space } = tuning.current;
      const turnEnd = Number(hero?.dataset.turnEnd);
      const height = window.innerHeight;
      const light = turnEnd
        ? ease(clamp((window.scrollY / turnEnd - turnFrom) / Math.max(0.001, turnTo - turnFrom)))
        : clamp((height * from - target.getBoundingClientRect().top) / (height * (from - to)));
      root.style.setProperty(
        "--page-bg",
        `color-mix(in ${space}, var(--color-bg) ${(clamp(light) * 100).toFixed(1)}%, var(--color-night))`,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    repaint.current = () => {
      ease = cubicBezier(...tuning.current.ease);
      schedule();
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      repaint.current = () => {};
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      root.style.removeProperty("--page-bg");
    };
  }, [until, tuning]);

  return null;
}
