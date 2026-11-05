"use client";

import { DialRoot, useDialKitController } from "dialkit";
import "dialkit/styles.css";
import { useEffect, useRef } from "react";
import {
  defaults as d,
  replay,
  setSectionReveal,
  setTuning,
  type RevealSettings,
  type SectionId,
} from "./tuning";

// Development only (dials-mount.tsx): DialKit panels for the landing page, section by section,
// writing into the tuning store (tuning.ts) that the components read. On top, the page-wide reveal;
// below it, one panel per section, in page order, holding that section's animations — and a "Custom
// reveal" switch that gives the section its own reveal instead of the page-wide one. The panels
// follow the page: the section across the middle of the viewport opens, the others close. Tweaks
// persist in this browser across reloads; "Copy parameters" gives the values to paste back into
// tuning.ts.

type Bezier = [number, number, number, number];
type Range = [number, number, number, number];

/** A slider: its default, min, max and step. */
const range = (value: number, min: number, max: number, step: number): Range => [value, min, max, step];
/** A DialKit easing control, from a duration in ms and a cubic-bezier. */
const easing = (durationMs: number, ease: Bezier) => ({ type: "easing" as const, duration: durationMs / 1000, ease });
/** A curve over the scroll: only its shape counts — its editor's Duration does nothing here. */
const curve = (ease: Bezier) => easing(1000, ease);
const action = { type: "action" as const };

type Transition = { type: string; duration?: number; ease?: number[]; visualDuration?: number };

/**
 * An easing control's value as CSS timing. Its editor can switch to a spring, which CSS can't run:
 * then the curve stays as it was and only the spring's visual duration is taken.
 */
function toCss(value: Transition, fallback: Bezier) {
  if (value.type === "easing" && value.duration !== undefined && value.ease?.length === 4) {
    return { ms: Math.round(value.duration * 1000), ease: value.ease as Bezier };
  }
  return { ms: Math.round((value.visualDuration ?? value.duration ?? 0.5) * 1000), ease: fallback };
}

/** The reveal controls, starting from `r`. */
const revealControls = (r: RevealSettings) => ({
  motion: easing(r.durationMs, r.ease),
  distance: range(r.distance, 0, 200, 1),
  stagger: range(r.staggerMs, 0, 300, 5),
  scale: range(r.scale, 0.8, 1, 0.01),
  fade: r.fade,
  threshold: range(r.threshold, 0, 0.5, 0.01),
  visuals: { distance: range(r.visualDistance, 0, 200, 1), scale: range(r.visualScale, 0.8, 1, 0.01) },
});

type RevealValues = {
  motion: Transition;
  distance: number;
  stagger: number;
  scale: number;
  fade: boolean;
  threshold: number;
  visuals: { distance: number; scale: number };
};

function fromReveal(v: RevealValues): RevealSettings {
  const { ms, ease } = toCss(v.motion, d.reveal.ease);
  return {
    distance: v.distance,
    durationMs: ms,
    ease,
    staggerMs: v.stagger,
    scale: v.scale,
    fade: v.fade,
    threshold: v.threshold,
    visualDistance: v.visuals.distance,
    visualScale: v.visuals.scale,
  };
}

/** A section's reveal controls: on its own reveal where tuning.ts gives it one, else on the page-wide
 *  one, with its own controls folded below. */
const hasOwnReveal = (id: SectionId) => Boolean(d.revealBySection[id]);
const sectionReveal = (id: SectionId) => ({
  customReveal: hasOwnReveal(id),
  reveal: { _collapsed: true, ...revealControls(d.revealBySection[id] ?? d.reveal) },
});

const sectionsWithReveal: SectionId[] = ["hero", "problem", "prompts", "grow", "whatChanges", "flipBack", "why", "privacy"];

const panel = (id: string, onAction?: () => void) => ({ id: `cordo-${id}`, persist: true, defaultCollapsed: true, onAction });
const section = (id: SectionId) => panel(`section-${id}`, () => replay(id));

export function Dials() {
  const pageWide = useDialKitController(
    "Reveal · page-wide",
    { ...revealControls(d.reveal), replayAll: { ...action, label: "Replay all" } },
    panel("reveal", () => replay(...sectionsWithReveal)),
  );

  const hero = useDialKitController(
    "Hero",
    {
      ...sectionReveal("hero"),
      phone: {
        length: range(d.heroScroll.overrun, 0.5, 4, 0.05),
        hold: range(d.heroScroll.hold, 0, 1, 0.01),
        riseShare: range(d.heroScroll.riseShare, 0.1, 1, 0.01),
        riseCurve: curve(d.heroScroll.riseEase),
        turnCurve: curve(d.heroScroll.turnEase),
        start: {
          _collapsed: true,
          fold: range(d.heroScroll.fold, 0, 200, 1),
          gap: range(d.heroScroll.gap, 0, 200, 1),
          minScale: range(d.heroScroll.minScale, 0.2, 1, 0.01),
        },
      },
      background: {
        from: range(d.backdrop.from, 0, 1.5, 0.01),
        to: range(d.backdrop.to, 0, 1.5, 0.01),
        curve: curve(d.backdrop.ease),
        space: { type: "select" as const, options: ["oklab", "oklch", "srgb"] },
      },
      rings: { step: range(d.rings.stepMs, 300, 4000, 50) },
      replay: action,
    },
    section("hero"),
  );

  const problem = useDialKitController(
    "The problem",
    {
      ...sectionReveal("problem"),
      headlineBlur: {
        fadeIn: range(d.blur.problem.durationMs, 100, 4000, 50),
        delay: range(d.blur.problem.headlineDelayMs, 0, 2000, 25),
      },
      fadingWeek: {
        step: range(d.fadingWeek.stepMs, 300, 3000, 50),
        fade: easing(d.fadingWeek.fadeMs, d.fadingWeek.fadeEase),
        shrink: range(d.fadingWeek.shrink, 0.7, 1, 0.01),
        closeUp: range(d.fadingWeek.closeUp, 0.5, 1, 0.01),
      },
      replay: action,
    },
    section("problem"),
  );

  const prompts = useDialKitController(
    "Three short prompts",
    {
      ...sectionReveal("prompts"),
      prompts: {
        step: range(d.prompts.stepMs, 1500, 10000, 100),
        typePerChar: range(d.prompts.typeMs, 0, 60, 1),
      },
      replay: action,
    },
    section("prompts"),
  );

  const grow = useDialKitController(
    "Watch it grow",
    {
      ...sectionReveal("grow"),
      balance: {
        spin: {
          count: range(d.balance.spinCount, 0, 200, 1),
          motion: easing(d.balance.spinMs, d.balance.spinEase),
        },
        tick: range(d.balance.tickMs, 300, 4000, 50),
        roll: easing(d.balance.rollMs, d.balance.rollEase),
      },
      replay: action,
    },
    section("grow"),
  );

  const whatChanges = useDialKitController(
    "What changes",
    {
      ...sectionReveal("whatChanges"),
      cards: {
        cycle: range(d.whatChanges.cycleMs, 2000, 12000, 100),
        before: {
          in: range(d.whatChanges.beforeMs, 0, 2000, 25),
          blurAt: range(d.whatChanges.blurAtMs, 0, 3000, 25),
        },
        after: {
          at: range(d.whatChanges.afterAtMs, 0, 4000, 25),
          in: range(d.whatChanges.afterMs, 0, 2000, 25),
          markAt: range(d.whatChanges.markAtMs, 0, 4000, 25),
          markIn: range(d.whatChanges.markMs, 0, 2000, 25),
          count: range(d.whatChanges.countMs, 0, 3000, 25),
        },
      },
      blur: {
        fadeIn: range(d.blur.whatChanges.durationMs, 100, 4000, 50),
        headlineDelay: range(d.blur.whatChanges.headlineDelayMs, 0, 2000, 25),
      },
      replay: action,
    },
    section("whatChanges"),
  );

  const flipBack = useDialKitController(
    "Flip back",
    {
      ...sectionReveal("flipBack"),
      stack: {
        spread: range(d.flipBackStack.spread, 0, 2, 0.05),
        depth: range(d.flipBackStack.depth, 0, 1, 0.05),
        tilt: range(d.flipBackStack.tilt, 0, 45, 1),
        speed: range(d.flipBackStack.speed, 0.2, 2, 0.05),
        autoplay: range(d.flipBackStack.autoplayMs, 1000, 15000, 250),
      },
      replay: action,
    },
    section("flipBack"),
  );

  const why = useDialKitController(
    "Why it works",
    {
      ...sectionReveal("why"),
      stack: {
        spread: range(d.whyStack.spread, 0, 2, 0.05),
        depth: range(d.whyStack.depth, 0, 1, 0.05),
        tilt: range(d.whyStack.tilt, 0, 45, 1),
        speed: range(d.whyStack.speed, 0.2, 2, 0.05),
      },
      replay: action,
    },
    section("why"),
  );

  const privacy = useDialKitController("Yours alone", { ...sectionReveal("privacy"), replay: action }, section("privacy"));

  // ── Into the store ──────────────────────────────────────────────────────────────────────────────

  const pw = pageWide.values;
  useEffect(() => setTuning("reveal", fromReveal(pw)), [pw]);

  const h = hero.values;
  useEffect(() => {
    setTuning("heroScroll", {
      overrun: h.phone.length,
      hold: h.phone.hold,
      riseShare: h.phone.riseShare,
      riseEase: toCss(h.phone.riseCurve, d.heroScroll.riseEase).ease,
      turnEase: toCss(h.phone.turnCurve, d.heroScroll.turnEase).ease,
      fold: h.phone.start.fold,
      gap: h.phone.start.gap,
      minScale: h.phone.start.minScale,
    });
    setTuning("backdrop", {
      from: h.background.from,
      to: h.background.to,
      ease: toCss(h.background.curve, d.backdrop.ease).ease,
      space: h.background.space as typeof d.backdrop.space,
    });
    setTuning("rings", { stepMs: h.rings.step });
  }, [h]);

  const pr = problem.values;
  useEffect(() => {
    const fade = toCss(pr.fadingWeek.fade, d.fadingWeek.fadeEase);
    setTuning("fadingWeek", {
      stepMs: pr.fadingWeek.step,
      fadeMs: fade.ms,
      fadeEase: fade.ease,
      shrink: pr.fadingWeek.shrink,
      closeUp: pr.fadingWeek.closeUp,
    });
  }, [pr]);

  const pm = prompts.values;
  useEffect(() => setTuning("prompts", { stepMs: pm.prompts.step, typeMs: pm.prompts.typePerChar }), [pm]);

  const gr = grow.values;
  useEffect(() => {
    const roll = toCss(gr.balance.roll, d.balance.rollEase);
    const spin = toCss(gr.balance.spin.motion, d.balance.spinEase);
    setTuning("balance", {
      tickMs: gr.balance.tick,
      rollMs: roll.ms,
      rollEase: roll.ease,
      spinCount: gr.balance.spin.count,
      spinMs: spin.ms,
      spinEase: spin.ease,
    });
  }, [gr]);

  const fb = flipBack.values;
  useEffect(
    () =>
      setTuning("flipBackStack", {
        spread: fb.stack.spread,
        depth: fb.stack.depth,
        tilt: fb.stack.tilt,
        speed: fb.stack.speed,
        autoplayMs: fb.stack.autoplay,
      }),
    [fb],
  );

  const wc = whatChanges.values;
  useEffect(
    () =>
      setTuning("whatChanges", {
        cycleMs: wc.cards.cycle,
        beforeMs: wc.cards.before.in,
        blurAtMs: wc.cards.before.blurAt,
        afterAtMs: wc.cards.after.at,
        afterMs: wc.cards.after.in,
        markAtMs: wc.cards.after.markAt,
        markMs: wc.cards.after.markIn,
        countMs: wc.cards.after.count,
      }),
    [wc],
  );

  useEffect(
    () =>
      setTuning("blur", {
        problem: { durationMs: pr.headlineBlur.fadeIn, headlineDelayMs: pr.headlineBlur.delay },
        whatChanges: { durationMs: wc.blur.fadeIn, headlineDelayMs: wc.blur.headlineDelay },
      }),
    [pr, wc],
  );

  const wy = why.values;
  useEffect(
    () =>
      setTuning("whyStack", { spread: wy.stack.spread, depth: wy.stack.depth, tilt: wy.stack.tilt, speed: wy.stack.speed }),
    [wy],
  );

  useSectionReveal("hero", hero, pw);
  useSectionReveal("problem", problem, pw);
  useSectionReveal("prompts", prompts, pw);
  useSectionReveal("grow", grow, pw);
  useSectionReveal("flipBack", flipBack, pw);
  useSectionReveal("whatChanges", whatChanges, pw);
  useSectionReveal("why", why, pw);
  useSectionReveal("privacy", privacy, pw);

  // ── Follow the page ─────────────────────────────────────────────────────────────────────────────

  const panels = { hero, problem, prompts, grow, flipBack, whatChanges, why, privacy };
  const latestPanels = useRef(panels);
  useEffect(() => {
    latestPanels.current = panels;
  });
  useEffect(() => {
    let inView: string | undefined;
    // A line across the middle of the viewport: the section it crosses is the one being looked at.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.dialSection;
          if (!entry.isIntersecting || !id || id === inView) continue;
          inView = id;
          for (const [key, controller] of Object.entries(latestPanels.current)) controller.setOpen(key === id);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("[data-dial-section]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return <DialRoot position="bottom-right" />;
}

type SectionPanel = {
  values: { customReveal: boolean; reveal: RevealValues };
  setValues: (values: never) => void;
};

/** Whether a section's saved panel (DialKit's persistence, in this browser) had "Custom reveal" on. */
function savedCustom(id: SectionId) {
  try {
    const saved = JSON.parse(localStorage.getItem(`dialkit:${section(id).id}`) ?? "null");
    return saved?.values?.customReveal === true;
  } catch {
    return false;
  }
}

/**
 * Writes a section's reveal into the store: its own while "Custom reveal" is on, else null (the
 * page-wide one). Switching it on starts the section's controls from where the page-wide reveal is.
 */
function useSectionReveal(id: SectionId, panel: SectionPanel, pageWide: RevealValues) {
  const { customReveal, reveal } = panel.values;
  /** The first render has the config's defaults: the section's own default for the switch. */
  const wasCustom = useRef(hasOwnReveal(id));
  /** DialKit restores saved values after the first render, so a saved "on" over a default "off"
   *  arrives looking like a switch: the first one is that restore and keeps its own values. */
  const restoring = useRef<boolean | null>(null);
  const setValues = panel.setValues as (values: unknown) => void;

  useEffect(() => {
    restoring.current ??= savedCustom(id) && !hasOwnReveal(id);
    const turnedOn = customReveal && !wasCustom.current;
    wasCustom.current = customReveal;
    if (turnedOn && restoring.current) {
      restoring.current = false;
    } else if (turnedOn) {
      const { motion, distance, stagger, scale, fade, threshold, visuals } = pageWide;
      setValues({ reveal: { motion, distance, stagger, scale, fade, threshold, visuals } });
      setSectionReveal(id, fromReveal(pageWide));
      return;
    }
    setSectionReveal(id, customReveal ? fromReveal(reveal) : null);
  }, [id, customReveal, reveal, pageWide, setValues]);
}
