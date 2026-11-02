"use client";

import { useEffect } from "react";

// The landing page's ground behind the hero: night while the phone turns, fading to the pale grey
// over the last stretch of the turn — from 70% of the way through to the last frame
// (hero-scroll.tsx records where that lands on the track as data-turn-end), so the problem section
// comes up on the pale grey. Without the turn (Reduce Motion), it fades as the problem section comes
// up instead, from when its top is 90% of the way down the viewport to when it's at 40%. It drives
// --page-bg on <html>, which html and body paint (globals.css), and clears it on leaving the page,
// so other pages keep the plain ground. The fade follows the scroll; it isn't motion to reduce.

const turnFrom = 0.7;
const from = 0.9;
const to = 0.4;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function HeroBackdrop({ until }: { until: string }) {
  useEffect(() => {
    const target = document.getElementById(until);
    const hero = document.querySelector<HTMLElement>(".hero-scroll");
    if (!target) return;
    const root = document.documentElement;
    let frame = 0;

    const update = () => {
      frame = 0;
      const turnEnd = Number(hero?.dataset.turnEnd);
      const height = window.innerHeight;
      const light = turnEnd
        ? clamp((window.scrollY / turnEnd - turnFrom) / (1 - turnFrom))
        : clamp((height * from - target.getBoundingClientRect().top) / (height * (from - to)));
      root.style.setProperty(
        "--page-bg",
        `color-mix(in oklab, var(--color-bg) ${(light * 100).toFixed(1)}%, var(--color-night))`,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      root.style.removeProperty("--page-bg");
    };
  }, [until]);

  return null;
}
