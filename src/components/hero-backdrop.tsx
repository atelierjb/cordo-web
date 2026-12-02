"use client";

import { cubicBezier } from "motion";
import { useEffect, useRef } from "react";
import { useTuning, useTuningRef } from "./tuning";

// The landing page's ground behind the hero: night while the phone turns, fading to the pale grey
// over the last stretch of the turn — by default from 75% of the way through to the last frame
// (tuning.ts › backdrop; hero-scroll.tsx records where the last frame lands on the track as
// data-turn-end), so the problem section
// comes up on the pale grey. Without the turn (Reduce Motion), it fades as the problem section comes
// up instead, from when its top is 90% of the way down the viewport to when it's at 40%. It drives
// --page-bg on <html>, which html and body paint (globals.css), and clears it on leaving the page,
// so other pages keep the plain ground. The fade follows the scroll; it isn't motion to reduce.
//
// At the bottom of the page it turns back to night, over the closing lines (closing.tsx, marked
// data-night): tuning.ts › night says over which stretch of the viewport that heading's middle travels
// while it fades, so the footer carries straight on in night, like the hero. --page-dark (0 pale … 1
// night) goes on <html> too, with where the heading's type switches over (--night-type-at,
// --night-type-span), for type that has to stay readable as the ground changes under it
// (globals.css › .night-fade).
//
// Changing <html>'s style restyles the whole page (every element, some 1,300), so doing it on every
// frame of the hero's turn made the phone stutter on an iPhone. So the fading colour is painted by a
// layer of its own under the page (.page-ground, rendered here), and only that changes as it fades;
// <html> gets --page-bg and --page-dark only when the ground crosses from night to pale or back (for
// the nav's tone and the colour past the page's ends), and the type that follows the ground
// (.night-fade) gets --page-dark written on itself, only when it changes.

const from = 0.9;
const to = 0.4;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function HeroBackdrop({ until }: { until: string }) {
  const ground = useRef<HTMLDivElement>(null);
  /** Repaints with new settings. */
  const repaint = useRef(() => {});
  const tuning = useTuningRef("backdrop", () => repaint.current());
  const night = useTuningRef("night", () => repaint.current());
  const { typeAt, typeSpan } = useTuning("night");

  useEffect(() => {
    const target = document.getElementById(until);
    const hero = document.querySelector<HTMLElement>(".hero-scroll");
    const nightFrom = document.querySelector<HTMLElement>("[data-night]");
    const groundEl = ground.current;
    if (!target || !groundEl) return;
    const root = document.documentElement;
    let frame = 0;
    /** What's written now: only a change is written again. */
    let shownBg = "";
    let shownDark = "";
    /** Which side of halfway <html> was last told: night or pale. */
    let shownNight: boolean | null = null;
    /** Type that follows the ground's darkness (globals.css › .night-fade). */
    const fades = document.querySelectorAll<HTMLElement>(".night-fade");
    let ease = cubicBezier(...tuning.current.ease);
    let nightEase = cubicBezier(...night.current.ease);

    const update = () => {
      frame = 0;
      const { from: turnFrom, to: turnTo, space } = tuning.current;
      const turnEnd = Number(hero?.dataset.turnEnd);
      const height = window.innerHeight;
      const lit = turnEnd
        ? ease(clamp((window.scrollY / turnEnd - turnFrom) / Math.max(0.001, turnTo - turnFrom)))
        : clamp((height * from - target.getBoundingClientRect().top) / (height * (from - to)));
      let dark = 0;
      const closing = nightFrom?.getBoundingClientRect();
      if (closing) {
        const { start, end } = night.current;
        const middle = (closing.top + closing.height / 2) / height;
        dark = start > end ? nightEase(clamp((start - middle) / (start - end))) : middle <= end ? 1 : 0;
      }
      const light = clamp(lit) * (1 - clamp(dark));
      const bg = `color-mix(in ${space}, var(--color-bg) ${(light * 100).toFixed(1)}%, var(--color-night))`;
      const darkness = (1 - light).toFixed(3);
      if (bg !== shownBg) groundEl.style.background = shownBg = bg;
      const isNight = light < 0.5;
      if (isNight !== shownNight) {
        shownNight = isNight;
        root.style.setProperty("--page-bg", isNight ? "var(--color-night)" : "var(--color-bg)");
        root.style.setProperty("--page-dark", isNight ? "1" : "0");
      }
      if (darkness === shownDark) return;
      shownDark = darkness;
      for (const fade of fades) fade.style.setProperty("--page-dark", darkness);
      // For whatever takes its tone from the ground (the nav, pill-nav.tsx).
      window.dispatchEvent(new CustomEvent("cordo:ground", { detail: 1 - light }));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    repaint.current = () => {
      ease = cubicBezier(...tuning.current.ease);
      nightEase = cubicBezier(...night.current.ease);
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
      root.style.removeProperty("--page-dark");
      for (const fade of fades) fade.style.removeProperty("--page-dark");
    };
  }, [until, tuning, night]);

  // Where the heading's type switches over, as a stretch of --page-dark (globals.css › .night-fade).
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--night-type-at", String(typeAt - typeSpan / 2));
    root.style.setProperty("--night-type-span", String(Math.max(0.001, typeSpan)));
    return () => {
      root.style.removeProperty("--night-type-at");
      root.style.removeProperty("--night-type-span");
    };
  }, [typeAt, typeSpan]);

  return <div ref={ground} aria-hidden className="page-ground" />;
}
