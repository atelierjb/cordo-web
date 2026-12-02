"use client";
// @refresh reset — on any hot update (tuning.ts too) the panels remount: kept state would read new
// defaults as a switch flipped (useSectionReveal) and save the wrong values under the new fingerprint.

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
// reveal" switch that gives the section its own reveal instead of the page-wide one. Everything
// starts folded — every section, and every folder inside one — and stays as you leave it. (A curve's
// own editor always opens with its folder: DialKit has no setting for that.) Tweaks persist in this
// browser across reloads, until a default in tuning.ts changes (`fingerprint`); "Copy parameters" gives the values to paste back into tuning.ts.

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
  visuals: { _collapsed: true, distance: range(r.visualDistance, 0, 200, 1), scale: range(r.visualScale, 0.8, 1, 0.01) },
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

const sectionsWithReveal: SectionId[] = ["hero", "problem", "prompts", "bento", "flipBack", "why"];

/**
 * A short fingerprint of every default in tuning.ts. It's part of each panel's id, so the panels'
 * saved values (DialKit keeps all of them, untouched defaults too) only last until a default changes
 * in code — then every panel starts from the new defaults instead of the ones saved before.
 */
const fingerprint = (() => {
  let hash = 0;
  for (const char of JSON.stringify(d)) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
  return (hash >>> 0).toString(36);
})();

// Saved panels from earlier defaults are dead weight: clear them out of this browser.
if (typeof window !== "undefined") {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("dialkit:cordo-") && !key.endsWith(`-${fingerprint}`)) localStorage.removeItem(key);
    }
  } catch {
    // Storage blocked: nothing saved to clear.
  }
}

const panel = (id: string, onAction?: () => void) => ({
  id: `cordo-${id}-${fingerprint}`,
  persist: true,
  defaultCollapsed: true,
  onAction,
});
const section = (id: SectionId) => panel(`section-${id}`, () => replay(id));

export function Dials() {
  const pageWide = useDialKitController(
    "Reveal · page-wide",
    {
      reveal: { _collapsed: true, ...revealControls(d.reveal) },
      /** Drifting to a resting place once a scroll stops near one (scroll-settle.tsx). */
      settle: {
        _collapsed: true,
        idle: range(d.settle.idleMs, 50, 1000, 10),
        ahead: range(d.settle.ahead, 0, 0.5, 0.01),
        behind: range(d.settle.behind, 0, 0.5, 0.01),
        phoneAhead: range(d.settle.phoneAhead, 0, 0.6, 0.01),
        phoneBehind: range(d.settle.phoneBehind, 0, 0.6, 0.01),
        motion: easing(d.settle.maxMs, d.settle.ease),
      },
      replayAll: { ...action, label: "Replay all" },
    },
    panel("reveal", () => replay(...sectionsWithReveal)),
  );

  const hero = useDialKitController(
    "Hero",
    {
      ...sectionReveal("hero"),
      phone: {
        _collapsed: true,
        length: range(d.heroScroll.overrun, 0.5, 4, 0.05),
        hold: range(d.heroScroll.hold, 0, 1, 0.01),
        follow: range(d.heroScroll.follow, 0, 0.5, 0.01),
        riseShare: range(d.heroScroll.riseShare, 0.1, 1, 0.01),
        riseCurve: curve(d.heroScroll.riseEase),
        turnCurve: curve(d.heroScroll.turnEase),
        /** The render's frame the turn starts on: higher starts the phone more tilted up. */
        tilt: range(d.heroScroll.startFrame, 0, 60, 1),
        start: {
          _collapsed: true,
          fold: range(d.heroScroll.fold, 0, 200, 1),
          gap: range(d.heroScroll.gap, 0, 200, 1),
        },
      },
      background: {
        _collapsed: true,
        from: range(d.backdrop.from, 0, 1.5, 0.01),
        to: range(d.backdrop.to, 0, 1.5, 0.01),
        curve: curve(d.backdrop.ease),
        space: { type: "select" as const, options: ["oklab", "oklch", "srgb"] },
      },
      rings: { _collapsed: true, step: range(d.rings.stepMs, 300, 4000, 50) },
      replay: action,
    },
    section("hero"),
  );

  const problem = useDialKitController(
    "The problem",
    {
      ...sectionReveal("problem"),
      headlineBlur: {
        _collapsed: true,
        fadeIn: range(d.blur.problem.durationMs, 100, 4000, 50),
        delay: range(d.blur.problem.headlineDelayMs, 0, 2000, 25),
      },
      fadingWeek: {
        _collapsed: true,
        step: range(d.fadingWeek.stepMs, 300, 3000, 50),
        fade: easing(d.fadingWeek.fadeMs, d.fadingWeek.fadeEase),
        shrink: range(d.fadingWeek.shrink, 0.7, 1, 0.01),
        closeUp: range(d.fadingWeek.closeUp, 0.5, 1, 0.01),
      },
      replay: action,
    },
    section("problem"),
  );

  const reframe = useDialKitController(
    "Reframe",
    {
      words: {
        _collapsed: true,
        faint: range(d.reframe.faint, 0, 0.6, 0.01),
        soft: range(d.reframe.soft, 0.5, 8, 0.1),
        linePause: range(d.reframe.linePause, 0, 6, 0.1),
      },
      scroll: {
        _collapsed: true,
        startAt: range(d.reframe.startAt, 0.3, 1.5, 0.01),
        endAt: range(d.reframe.endAt, 0, 1, 0.01),
      },
      mark: { _collapsed: true, sweep: range(d.reframe.markMs, 100, 2000, 25) },
    },
    section("reframe"),
  );

  const prompts = useDialKitController(
    "Three short prompts",
    {
      ...sectionReveal("prompts"),
      prompts: {
        _collapsed: true,
        step: range(d.prompts.stepMs, 1500, 10000, 100),
        typePerChar: range(d.prompts.typeMs, 0, 60, 1),
      },
      replay: action,
    },
    section("prompts"),
  );

  const bento = useDialKitController(
    "What you get",
    {
      ...sectionReveal("bento"),
      piles: {
        _collapsed: true,
        step: range(d.piles.stepMs, 100, 1500, 25),
        drop: range(d.piles.dropMs, 100, 1500, 25),
      },
      split: {
        _collapsed: true,
        hold: range(d.split.holdMs, 0, 2000, 25),
        rise: range(d.split.riseMs, 100, 3000, 25),
        stagger: range(d.split.staggerMs, 0, 500, 5),
      },
      calendar: {
        _collapsed: true,
        day: range(d.calendar.dayMs, 30, 800, 10),
      },
      balance: {
        _collapsed: true,
        count: {
          _collapsed: true,
          from: range(d.balance.rampBy, 0, 60, 1),
          time: range(d.balance.rampMs, 100, 3000, 10),
        },
        pop: {
          _collapsed: true,
          scale: range(d.balance.popScale, 1, 2, 0.01),
          up: range(d.balance.popUpMs, 0, 600, 5),
          back: range(d.balance.popBackMs, 50, 1200, 10),
        },
        tick: range(d.balance.tickMs, 300, 4000, 50),
      },
      replay: action,
    },
    section("bento"),
  );

  const flipBack = useDialKitController(
    "Flip back",
    {
      ...sectionReveal("flipBack"),
      stack: {
        _collapsed: true,
        spread: range(d.flipBackStack.spread, 0, 2, 0.05),
        depth: range(d.flipBackStack.depth, 0, 1, 0.05),
        tilt: range(d.flipBackStack.tilt, 0, 45, 1),
        speed: range(d.flipBackStack.speed, 0.2, 2, 0.05),
        autoplay: range(d.flipBackStack.autoplayMs, 1000, 15000, 250),
      },
      entrance: {
        _collapsed: true,
        from: range(d.flipBackStack.popFrom, 0, 1, 0.05),
        bounciness: range(d.flipBackStack.bounciness, 0, 1, 0.05),
        delay: range(d.flipBackStack.popDelayMs, 0, 800, 10),
        stagger: range(d.flipBackStack.popStaggerMs, 0, 300, 5),
        nudgeAfter: range(d.flipBackStack.nudgeAfterMs, 0, 2000, 50),
        nudge: range(d.flipBackStack.nudge, 0, 0.25, 0.005),
      },
      replay: action,
    },
    section("flipBack"),
  );

  const why = useDialKitController(
    "Why it works",
    {
      ...sectionReveal("why"),
      fan: {
        _collapsed: true,
        cardMax: range(d.whyFan.cardMax, 200, 480, 5),
        cardShare: range(d.whyFan.cardShare, 0.5, 1, 0.01),
        rotation: range(d.whyFan.rotation, 0, 25, 0.5),
        arc: range(d.whyFan.arc, -80, 80, 1),
      },
      hover: {
        _collapsed: true,
        scale: range(d.whyFan.hoverScale, 1, 1.3, 0.01),
        lift: range(d.whyFan.hoverLift, 0, 0.2, 0.005),
        gap: range(d.whyFan.gap, -60, 80, 1),
      },
      pop: {
        _collapsed: true,
        bounciness: range(d.whyFan.bounciness, 0, 1, 0.05),
        delay: range(d.whyFan.delayMs, 0, 1500, 25),
        stagger: range(d.whyFan.staggerMs, 0, 300, 5),
      },
      replay: action,
    },
    section("why"),
  );

  const closing = useDialKitController(
    "Closing lines",
    {
      words: {
        _collapsed: true,
        faint: range(d.closing.faint, 0, 0.6, 0.01),
        soft: range(d.closing.soft, 0.5, 8, 0.1),
        linePause: range(d.closing.linePause, 0, 6, 0.1),
      },
      scroll: {
        _collapsed: true,
        startAt: range(d.closing.startAt, 0.3, 1.5, 0.01),
        endAt: range(d.closing.endAt, 0, 1, 0.01),
      },
      night: {
        _collapsed: true,
        start: range(d.night.start, 0.3, 1.5, 0.01),
        end: range(d.night.end, 0, 1, 0.01),
        curve: curve(d.night.ease),
        typeAt: range(d.night.typeAt, 0, 1, 0.01),
        typeSpan: range(d.night.typeSpan, 0.01, 1, 0.01),
      },
    },
    section("closing"),
  );


  // ── Into the store ──────────────────────────────────────────────────────────────────────────────

  const pw = pageWide.values.reveal;
  useEffect(() => setTuning("reveal", fromReveal(pw)), [pw]);
  const st = pageWide.values.settle;
  useEffect(() => {
    const motion = toCss(st.motion, d.settle.ease);
    setTuning("settle", {
      idleMs: st.idle,
      ahead: st.ahead,
      behind: st.behind,
      phoneAhead: st.phoneAhead,
      phoneBehind: st.phoneBehind,
      maxMs: motion.ms,
      ease: motion.ease,
    });
  }, [st]);

  const h = hero.values;
  useEffect(() => {
    setTuning("heroScroll", {
      overrun: h.phone.length,
      hold: h.phone.hold,
      follow: h.phone.follow,
      riseShare: h.phone.riseShare,
      riseEase: toCss(h.phone.riseCurve, d.heroScroll.riseEase).ease,
      turnEase: toCss(h.phone.turnCurve, d.heroScroll.turnEase).ease,
      fold: h.phone.start.fold,
      gap: h.phone.start.gap,
      startFrame: h.phone.tilt,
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

  const rf = reframe.values;
  useEffect(
    () =>
      setTuning("reframe", {
        faint: rf.words.faint,
        soft: rf.words.soft,
        linePause: rf.words.linePause,
        startAt: rf.scroll.startAt,
        endAt: rf.scroll.endAt,
        markMs: rf.mark.sweep,
      }),
    [rf],
  );

  const pm = prompts.values;
  useEffect(() => setTuning("prompts", { stepMs: pm.prompts.step, typeMs: pm.prompts.typePerChar }), [pm]);

  const bt = bento.values;
  useEffect(() => {
    setTuning("piles", { stepMs: bt.piles.step, dropMs: bt.piles.drop });
    setTuning("split", { holdMs: bt.split.hold, riseMs: bt.split.rise, staggerMs: bt.split.stagger });
    setTuning("calendar", { dayMs: bt.calendar.day });
    setTuning("balance", {
      tickMs: bt.balance.tick,
      rampBy: bt.balance.count.from,
      rampMs: bt.balance.count.time,
      popScale: bt.balance.pop.scale,
      popUpMs: bt.balance.pop.up,
      popBackMs: bt.balance.pop.back,
    });
  }, [bt]);

  const fb = flipBack.values;
  useEffect(
    () =>
      setTuning("flipBackStack", {
        spread: fb.stack.spread,
        depth: fb.stack.depth,
        tilt: fb.stack.tilt,
        speed: fb.stack.speed,
        autoplayMs: fb.stack.autoplay,
        popFrom: fb.entrance.from,
        bounciness: fb.entrance.bounciness,
        popDelayMs: fb.entrance.delay,
        popStaggerMs: fb.entrance.stagger,
        nudgeAfterMs: fb.entrance.nudgeAfter,
        nudge: fb.entrance.nudge,
      }),
    [fb],
  );

  useEffect(
    () =>
      setTuning("blur", {
        problem: { durationMs: pr.headlineBlur.fadeIn, headlineDelayMs: pr.headlineBlur.delay },
      }),
    [pr],
  );

  const wy = why.values;
  useEffect(
    () =>
      setTuning("whyFan", {
        ...d.whyFan,
        cardMax: wy.fan.cardMax,
        cardShare: wy.fan.cardShare,
        rotation: wy.fan.rotation,
        arc: wy.fan.arc,
        hoverScale: wy.hover.scale,
        hoverLift: wy.hover.lift,
        gap: wy.hover.gap,
        bounciness: wy.pop.bounciness,
        delayMs: wy.pop.delay,
        staggerMs: wy.pop.stagger,
      }),
    [wy],
  );
  const cl = closing.values;
  useEffect(
    () =>
      setTuning("closing", {
        faint: cl.words.faint,
        soft: cl.words.soft,
        linePause: cl.words.linePause,
        startAt: cl.scroll.startAt,
        endAt: cl.scroll.endAt,
      }),
    [cl],
  );
  useEffect(
    () =>
      setTuning("night", {
        start: cl.night.start,
        end: cl.night.end,
        ease: toCss(cl.night.curve, d.night.ease).ease,
        typeAt: cl.night.typeAt,
        typeSpan: cl.night.typeSpan,
      }),
    [cl],
  );

  useSectionReveal("hero", hero, pw);
  useSectionReveal("problem", problem, pw);
  useSectionReveal("prompts", prompts, pw);
  useSectionReveal("bento", bento, pw);
  useSectionReveal("flipBack", flipBack, pw);
  useSectionReveal("why", why, pw);

  // Folded down to its icon at first; open it when it's wanted.
  return <DialRoot position="bottom-right" defaultOpen={false} />;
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
