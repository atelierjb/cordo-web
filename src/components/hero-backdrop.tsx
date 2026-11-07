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
// At the bottom of the page it turns back to night, over Why it works: why-section.tsx marks where
// each of its cards lands (data-night-lands, page scroll px), and tuning.ts › night says between
// which of them the fade runs (in cards, fractions in between), so the footer's blue box sits on
// night like the hero. --page-dark (0 pale … 1 night) goes on <html> too, with where the heading's
// type switches over (--night-type-at, --night-type-span), for type that has to stay readable as the
// ground changes under it (globals.css › .night-fade).

const from = 0.9;
const to = 0.4;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The scroll at card `at` (1-based, fractional) from the cards' landings, carried on past either end. */
function atCard(lands: number[], at: number) {
  const i = Math.min(lands.length - 2, Math.max(0, Math.floor(at - 1)));
  return lands[i] + (lands[i + 1] - lands[i]) * (at - 1 - i);
}

export function HeroBackdrop({ until }: { until: string }) {
  /** Repaints with new settings. */
  const repaint = useRef(() => {});
  const tuning = useTuningRef("backdrop", () => repaint.current());
  const night = useTuningRef("night", () => repaint.current());
  const { typeAt, typeSpan } = useTuning("night");

  useEffect(() => {
    const target = document.getElementById(until);
    const hero = document.querySelector<HTMLElement>(".hero-scroll");
    if (!target) return;
    const root = document.documentElement;
    let frame = 0;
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
      const lands = document
        .querySelector<HTMLElement>("[data-night-lands]")
        ?.dataset.nightLands?.split(",")
        .map(Number);
      let dark = 0;
      if (lands && lands.length > 1) {
        const start = atCard(lands, night.current.start);
        const end = atCard(lands, night.current.end);
        dark = end > start ? nightEase(clamp((window.scrollY - start) / (end - start))) : window.scrollY >= end ? 1 : 0;
      }
      const light = clamp(lit) * (1 - clamp(dark));
      root.style.setProperty(
        "--page-bg",
        `color-mix(in ${space}, var(--color-bg) ${(light * 100).toFixed(1)}%, var(--color-night))`,
      );
      root.style.setProperty("--page-dark", (1 - light).toFixed(3));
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

  return null;
}
