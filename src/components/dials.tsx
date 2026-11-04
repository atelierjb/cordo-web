"use client";

import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";
import { useEffect } from "react";
import { defaults as d, replay, setTuning } from "./tuning";

// Development only (dials-mount.tsx): a DialKit panel per section of the landing page, writing into
// the tuning store (tuning.ts) that the components read. Tweaks persist in this browser across
// reloads; "Copy" in the panel gives the values to paste back into tuning.ts's defaults.

type Bezier = [number, number, number, number];

/** A DialKit easing control, from a duration in ms and a cubic-bezier. */
const easing = (durationMs: number, ease: Bezier) => ({ type: "easing" as const, duration: durationMs / 1000, ease });
/** A curve over the scroll: only its shape counts — its editor's Duration does nothing here. */
const curve = (ease: Bezier) => easing(1000, ease);

/**
 * An easing control's value as CSS timing. Its editor can switch to a spring, which CSS can't run:
 * then the curve stays as it was and only the spring's visual duration is taken.
 */
function toCss(value: { type: string; duration?: number; ease?: number[]; visualDuration?: number }, fallback: Bezier) {
  if (value.type === "easing" && value.duration !== undefined && value.ease?.length === 4) {
    return { ms: Math.round(value.duration * 1000), ease: value.ease as Bezier };
  }
  return { ms: Math.round((value.visualDuration ?? value.duration ?? 0.5) * 1000), ease: fallback };
}

const options = (id: string, onAction?: () => void) => ({
  id: `cordo-${id}`,
  persist: true,
  defaultCollapsed: true,
  onAction,
});

export function Dials() {
  const hero = useDialKit(
    "Hero phone (scroll)",
    {
      length: [d.heroScroll.overrun, 0.5, 4, 0.05],
      hold: [d.heroScroll.hold, 0, 1, 0.01],
      riseShare: [d.heroScroll.riseShare, 0.1, 1, 0.01],
      riseCurve: curve(d.heroScroll.riseEase),
      turnCurve: curve(d.heroScroll.turnEase),
      start: {
        _collapsed: true,
        fold: [d.heroScroll.fold, 0, 200, 1],
        gap: [d.heroScroll.gap, 0, 200, 1],
        minScale: [d.heroScroll.minScale, 0.2, 1, 0.01],
      },
    },
    options("hero-scroll"),
  );

  const backdrop = useDialKit(
    "Hero background",
    {
      from: [d.backdrop.from, 0, 1.5, 0.01],
      to: [d.backdrop.to, 0, 1.5, 0.01],
      curve: curve(d.backdrop.ease),
      space: { type: "select", options: ["oklab", "oklch", "srgb"] },
    },
    options("backdrop"),
  );

  const reveal = useDialKit(
    "Reveal (headings, tiles)",
    {
      motion: easing(d.reveal.durationMs, d.reveal.ease),
      distance: [d.reveal.distance, 0, 200, 1],
      stagger: [d.reveal.staggerMs, 0, 300, 5],
      scale: [d.reveal.scale, 0.8, 1, 0.01],
      fade: d.reveal.fade,
      threshold: [d.reveal.threshold, 0, 0.5, 0.01],
      replay: { type: "action" },
    },
    { ...options("reveal", () => replay("reveal")), defaultCollapsed: false },
  );

  const rings = useDialKit("Hero rings", { step: [d.rings.stepMs, 300, 4000, 50] }, options("rings"));

  const week = useDialKit(
    "Fading week",
    {
      step: [d.fadingWeek.stepMs, 300, 3000, 50],
      fade: easing(d.fadingWeek.fadeMs, d.fadingWeek.fadeEase),
      shrink: [d.fadingWeek.shrink, 0.7, 1, 0.01],
      closeUp: [d.fadingWeek.closeUp, 0.5, 1, 0.01],
    },
    options("fading-week"),
  );

  const prompts = useDialKit(
    "Three short prompts",
    { step: [d.prompts.stepMs, 1500, 10000, 100], typePerChar: [d.prompts.typeMs, 0, 60, 1] },
    options("prompts"),
  );

  const balance = useDialKit(
    "Balance",
    { tick: [d.balance.tickMs, 300, 4000, 50], roll: easing(d.balance.rollMs, d.balance.rollEase) },
    options("balance"),
  );

  const stacks = useDialKit(
    "Card stacks",
    {
      spread: [d.stacks.spread, 0, 2, 0.05],
      depth: [d.stacks.depth, 0, 1, 0.05],
      tilt: [d.stacks.tilt, 0, 45, 1],
      speed: [d.stacks.speed, 0.2, 2, 0.05],
      autoplay: [d.stacks.autoplayMs, 1000, 15000, 250],
    },
    options("stacks"),
  );

  const changes = useDialKit(
    "What changes",
    {
      stagger: [d.whatChanges.staggerMs, 0, 1500, 25],
      before: { in: [d.whatChanges.beforeMs, 0, 2000, 25], blurAt: [d.whatChanges.blurAtMs, 0, 3000, 25] },
      after: {
        at: [d.whatChanges.afterAtMs, 0, 4000, 25],
        in: [d.whatChanges.afterMs, 0, 2000, 25],
        markAt: [d.whatChanges.markAtMs, 0, 4000, 25],
        markIn: [d.whatChanges.markMs, 0, 2000, 25],
        count: [d.whatChanges.countMs, 0, 3000, 25],
      },
      replay: { type: "action" },
    },
    options("what-changes", () => replay("whatChanges")),
  );

  const blur = useDialKit(
    "Progressive blur",
    {
      fadeIn: [d.blur.durationMs, 100, 4000, 50],
      headlineDelay: [d.blur.headlineDelayMs, 0, 2000, 25],
      replay: { type: "action" },
    },
    options("blur", () => replay("blur")),
  );

  useEffect(
    () =>
      setTuning("heroScroll", {
        overrun: hero.length,
        hold: hero.hold,
        riseShare: hero.riseShare,
        riseEase: toCss(hero.riseCurve, d.heroScroll.riseEase).ease,
        turnEase: toCss(hero.turnCurve, d.heroScroll.turnEase).ease,
        fold: hero.start.fold,
        gap: hero.start.gap,
        minScale: hero.start.minScale,
      }),
    [hero],
  );

  useEffect(
    () =>
      setTuning("backdrop", {
        from: backdrop.from,
        to: backdrop.to,
        ease: toCss(backdrop.curve, d.backdrop.ease).ease,
        space: backdrop.space as typeof d.backdrop.space,
      }),
    [backdrop],
  );

  useEffect(() => {
    const { ms, ease } = toCss(reveal.motion, d.reveal.ease);
    setTuning("reveal", {
      distance: reveal.distance,
      durationMs: ms,
      ease,
      staggerMs: reveal.stagger,
      scale: reveal.scale,
      fade: reveal.fade,
      threshold: reveal.threshold,
    });
  }, [reveal]);

  useEffect(() => setTuning("rings", { stepMs: rings.step }), [rings]);

  useEffect(() => {
    const { ms, ease } = toCss(week.fade, d.fadingWeek.fadeEase);
    setTuning("fadingWeek", { stepMs: week.step, fadeMs: ms, fadeEase: ease, shrink: week.shrink, closeUp: week.closeUp });
  }, [week]);

  useEffect(() => setTuning("prompts", { stepMs: prompts.step, typeMs: prompts.typePerChar }), [prompts]);

  useEffect(() => {
    const { ms, ease } = toCss(balance.roll, d.balance.rollEase);
    setTuning("balance", { tickMs: balance.tick, rollMs: ms, rollEase: ease });
  }, [balance]);

  useEffect(
    () =>
      setTuning("stacks", {
        spread: stacks.spread,
        depth: stacks.depth,
        tilt: stacks.tilt,
        speed: stacks.speed,
        autoplayMs: stacks.autoplay,
      }),
    [stacks],
  );

  useEffect(
    () =>
      setTuning("whatChanges", {
        staggerMs: changes.stagger,
        beforeMs: changes.before.in,
        blurAtMs: changes.before.blurAt,
        afterAtMs: changes.after.at,
        afterMs: changes.after.in,
        markAtMs: changes.after.markAt,
        markMs: changes.after.markIn,
        countMs: changes.after.count,
      }),
    [changes],
  );

  useEffect(() => setTuning("blur", { durationMs: blur.fadeIn, headlineDelayMs: blur.headlineDelay }), [blur]);

  return <DialRoot position="bottom-right" />;
}
