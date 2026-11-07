"use client";

import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { prefersReducedMotion } from "./intro";
import { useOnReplay } from "./tuning";

// A loose fan of cards, after React Bits' BounceCards. The cards spread across the width, overlapping,
// each leaning a little differently like a pile put down by hand. The first time the fan comes into
// view they pop in one after another, on a spring with a little overshoot. Hover a card (or focus it,
// or tap it) and it straightens, lifts and comes to the front while the others slide aside to clear it.
//
// Where it's narrow (under 640px: a phone) there's no room to slide aside, and the cards are too close
// to aim at, so it's a pile you leaf through instead: the first card sits in front, centred and
// straight, and a tap anywhere on the pile brings the next one forward (after the last, the first
// again), with a little kick. `onFront` reports which card is in front, and `goTo` (the ref) brings one
// there — for page dots. A tap is a touch that lifts where it landed, so scrolling over it never
// counts. All of it is springs stepped each frame, so a move can be cut off by the next and carries
// its speed. Reduce Motion: no pop, and the cards jump straight to their places.

/** How much each card leans, as a share of `rotation`: a loose pile, not a regular fan. */
const PATTERN = [0.6, -0.35, 0.25, -0.75, 0.45, -0.15];

export type BounceSettings = {
  /** The card's width at most, in px, and its height as a share of its width. */
  cardMax: number;
  aspect: number;
  /** On a narrow screen, the card's width as a share of the fan's. */
  cardShare: number;
  /** The largest lean, in degrees. */
  rotation: number;
  /** Drops the outer cards by this many px, so the fan curves. */
  arc: number;
  /** The hovered card's scale, and how far it lifts (a share of its height). */
  hoverScale: number;
  hoverLift: number;
  /** Room left between the hovered card and those pushed aside, in px. */
  gap: number;
  /** How much the cards overshoot as they pop in, 0–1. */
  bounciness: number;
  /** Before the first card pops in, and between cards, in ms. */
  delayMs: number;
  staggerMs: number;
};

type Body = { x: number; y: number; r: number; s: number; vx: number; vy: number; vr: number; vs: number };
type Layout = {
  wide: boolean;
  card: number;
  height: number;
  slots: { x: number; y: number; r: number }[];
  push: number;
};
export type BounceHandle = { goTo: (index: number) => void };

/** A touch that moves further than this (px) before it lifts is a scroll or a drag, not a tap. */
const TAP_SLOP = 10;
/** The kick a card gets as it's brought to the front of the pile (scale velocity). */
const KICK = -1.2;

/** Where the cards sit in a fan `width` px wide. */
function layout(count: number, width: number, s: BounceSettings): Layout {
  const wide = width >= 640;
  const card = Math.min(s.cardMax, wide ? s.cardMax : width * s.cardShare);
  const spread = count > 1 ? Math.max(0, (width - card) / (count - 1)) : 0;
  const middle = (count - 1) / 2;
  const reach = Math.max(1, middle);
  const slots = Array.from({ length: count }, (_, i) => {
    const offset = i - middle;
    return { x: offset * spread, y: s.arc * (offset / reach) ** 2, r: s.rotation * PATTERN[i % PATTERN.length] };
  });
  // Far enough that the neighbours clear the hovered card (grown by hoverScale), with `gap` between.
  const push = wide ? Math.max(0, (card * s.hoverScale) / 2 + card / 2 - spread + s.gap) : 0;
  return { wide, card, height: card * s.aspect, slots, push };
}

export function BounceCards({
  items,
  settings,
  className = "",
  label,
  id,
  onFront,
  ref,
}: {
  items: ReactNode[];
  settings: BounceSettings;
  className?: string;
  label: string;
  id?: string;
  /** Which card is in front of the pile, where it's narrow. */
  onFront?: (index: number) => void;
  ref?: Ref<BounceHandle>;
}) {
  const root = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const settingsRef = useRef(settings);
  const [width, setWidth] = useState(0);
  const count = items.length;
  const fan = layout(count, width, settings);
  const fanRef = useRef(fan);
  /** Wakes the loop; restarts the pop (Replay). */
  const wake = useRef(() => {});
  const restart = useRef(() => {});
  const goTo = useRef<(index: number) => void>(() => {});
  const onFrontRef = useRef(onFront);
  useImperativeHandle(ref, () => ({ goTo: (index) => goTo.current(index) }), []);

  useEffect(() => {
    onFrontRef.current = onFront;
    settingsRef.current = settings;
    fanRef.current = fan;
    wake.current();
  });

  // The fan's width, as it changes.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useOnReplay(() => restart.current());

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    /** Cards start small and unseen, and pop in from `shown` (ms, the loop's clock); null: not yet. */
    const start = reduce ? 1 : 0.5;
    const bodies: Body[] = [];
    /** `hovered`: the card brought forward (-1: none) — where it's narrow, the card in front of the pile. */
    const state = { hovered: -1, layer: -2, clock: 0, shown: null as number | null, wide: null as boolean | null };
    let frame = 0;
    let last = 0;
    let alive = true;

    const body = (i: number) => {
      const slot = fanRef.current.slots[i] ?? { x: 0, y: 0, r: 0 };
      return (bodies[i] ??= { x: slot.x, y: slot.y, r: slot.r, s: start, vx: 0, vy: 0, vr: 0, vs: 0 });
    };
    const step = (value: number, velocity: number, target: number, stiffness: number, damping: number, dt: number) => {
      const next = velocity + ((target - value) * stiffness - velocity * damping) * dt;
      return [value + next * dt, next] as const;
    };

    const tick = (now: number) => {
      frame = 0;
      if (!alive) return;
      const s = settingsRef.current;
      const f = fanRef.current;
      // Not measured yet: the cards are still in their plain grid (globals.css › .bounce-cards).
      if (!f.card) return;
      // Into (or out of) the narrow pile: it always has a card in front; the fan, none until hovered.
      if (state.wide !== f.wide) {
        state.wide = f.wide;
        state.hovered = f.wide ? -1 : 0;
        onFrontRef.current?.(Math.max(0, state.hovered));
      }
      const dt = last ? Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000)) : 1 / 60;
      last = now;
      state.clock += dt * 1000;
      const popStiffness = 170;
      const popDamping = 2 * (1 - 0.85 * s.bounciness) * Math.sqrt(popStiffness);
      const moveStiffness = 210;
      const moveDamping = 2 * 0.72 * Math.sqrt(moveStiffness);
      const substeps = Math.ceil(dt / (1 / 240));
      const h = dt / substeps;
      let moving = 0;

      for (let i = 0; i < count; i++) {
        const card = cards.current[i];
        if (!card) continue;
        const b = body(i);
        const slot = f.slots[i];
        const appeared = reduce || (state.shown !== null && state.clock - state.shown >= s.delayMs + i * s.staggerMs);
        let tx = slot.x;
        let ty = slot.y;
        let tr = slot.r;
        let ts = appeared ? 1 : start;
        if (state.hovered >= 0 && appeared) {
          if (i === state.hovered) {
            // In the narrow pile the card in front also comes to the middle.
            if (!f.wide) tx = 0;
            ty = slot.y - f.height * s.hoverLift;
            tr = 0;
            ts = s.hoverScale;
          } else tx = slot.x + Math.sign(i - state.hovered) * f.push;
        }
        if (reduce) {
          Object.assign(b, { x: tx, y: ty, r: tr, s: ts, vx: 0, vy: 0, vr: 0, vs: 0 });
        } else {
          for (let k = 0; k < substeps; k++) {
            [b.x, b.vx] = step(b.x, b.vx, tx, moveStiffness, moveDamping, h);
            [b.y, b.vy] = step(b.y, b.vy, ty, moveStiffness, moveDamping, h);
            [b.r, b.vr] = step(b.r, b.vr, tr, moveStiffness, moveDamping, h);
            [b.s, b.vs] = step(b.s, b.vs, ts, popStiffness, popDamping, h);
          }
        }
        moving +=
          Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr) + Math.abs(b.vs) * 100 +
          Math.abs(tx - b.x) + Math.abs(ty - b.y) + Math.abs(tr - b.r) + Math.abs(ts - b.s) * 100 +
          (appeared || state.shown === null ? 0 : 1);
        card.style.transform = `translate(-50%, -50%) translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) rotate(${b.r.toFixed(3)}deg) scale(${Math.max(0, b.s).toFixed(4)})`;
        // Unseen until it pops: fading in over the first stretch of its growth.
        card.style.opacity = reduce ? "1" : String(Math.min(1, Math.max(0, (b.s - start) / ((1 - start) * 0.4))));
      }

      if (state.layer !== state.hovered) {
        state.layer = state.hovered;
        cards.current.forEach((card, i) => {
          if (!card) return;
          card.style.zIndex = String(i === state.hovered ? count + 1 : i + 1);
          card.toggleAttribute("data-active", i === state.hovered);
        });
      }
      if (moving > 0.02) frame = requestAnimationFrame(tick);
    };

    const run = () => {
      if (frame || !alive) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    wake.current = run;

    // Pop in the first time the fan is well into view.
    let observer: IntersectionObserver | undefined;
    const watch = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer?.disconnect();
          state.shown = state.clock;
          run();
        },
        { rootMargin: "0px 0px -20% 0px" },
      );
      observer.observe(el);
    };
    watch();
    restart.current = () => {
      if (reduce) return;
      for (const b of bodies) Object.assign(b, { s: start, vs: 0 });
      state.shown = null;
      state.wide = null;
      run();
      watch();
    };

    /** The card under the pointer: the nearest slot across, if the pointer is over the fan. */
    const pick = (event: PointerEvent) => {
      const f = fanRef.current;
      const rect = el.getBoundingClientRect();
      const px = event.clientX - rect.left - rect.width / 2;
      const py = event.clientY - rect.top - rect.height / 2;
      let best = -1;
      let distance = Infinity;
      f.slots.forEach((slot, i) => {
        const gap = Math.abs(px - slot.x);
        if (gap < distance) {
          distance = gap;
          best = i;
        }
      });
      if (best < 0) return -1;
      if (Math.abs(py - f.slots[best].y) > f.height / 2 + 12 || distance > f.card / 2 + 12) return -1;
      // A little stickiness, so the pointer between two cards doesn't flick back and forth.
      if (state.hovered >= 0 && state.hovered !== best) {
        const current = f.slots[state.hovered];
        if (current && Math.abs(px - current.x) - distance < 6) return state.hovered;
      }
      return best;
    };
    const hover = (next: number) => {
      if (next === state.hovered) return;
      state.hovered = next;
      if (!fanRef.current.wide && next >= 0) onFrontRef.current?.(next);
      run();
    };
    /** Brings a card to the front with a kick, as a tap on the pile does. */
    const bring = (index: number) => {
      if (index === state.hovered) return;
      if (!reduce && bodies[index]) bodies[index].vs += KICK;
      hover(index);
    };
    goTo.current = bring;

    // A press: where it landed, to tell a tap from a scroll when it lifts.
    let press: { id: number; x: number; y: number } | null = null;
    const onDown = (event: PointerEvent) => {
      press = { id: event.pointerId, x: event.clientX, y: event.clientY };
    };
    const onUp = (event: PointerEvent) => {
      const tap =
        press?.id === event.pointerId &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) < TAP_SLOP;
      press = null;
      if (!tap) return;
      // The narrow pile: the next card, whatever was tapped. The fan: the card tapped (a mouse has
      // already brought it forward by hovering).
      if (!fanRef.current.wide) bring((state.hovered + 1) % count);
      else if (event.pointerType !== "mouse") hover(pick(event));
    };
    const onCancel = () => (press = null);
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && fanRef.current.wide) hover(pick(event));
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && fanRef.current.wide) hover(-1);
    };
    // A tap off the fan puts a tapped card back (the narrow pile keeps its front card).
    const onOutside = (event: PointerEvent) => {
      if (fanRef.current.wide && !el.contains(event.target as Node)) hover(-1);
    };
    const onFocus = (event: FocusEvent) => {
      const index = cards.current.indexOf(event.target as HTMLDivElement);
      if (index >= 0) hover(index);
    };
    const onBlur = (event: FocusEvent) => {
      if (fanRef.current.wide && !el.contains(event.relatedTarget as Node)) hover(-1);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("focusin", onFocus);
    el.addEventListener("focusout", onBlur);
    document.addEventListener("pointerdown", onOutside);
    run();
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      wake.current = () => {};
      restart.current = () => {};
      goTo.current = () => {};
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("focusin", onFocus);
      el.removeEventListener("focusout", onBlur);
      document.removeEventListener("pointerdown", onOutside);
    };
  }, [count]);

  // Tall enough for a lifted, grown card and the arc.
  const height = fan.height * settings.hoverScale + Math.abs(settings.arc) + fan.height * settings.hoverLift * 2 + 24;

  return (
    <div
      ref={root}
      id={id}
      role="group"
      aria-label={label}
      className={`bounce-cards ${className}`}
      data-ready={width > 0 || undefined}
      data-pile={(width > 0 && !fan.wide) || undefined}
      style={{ height: width ? height : undefined, "--bounce-card-w": `${fan.card}px` } as CSSProperties}
    >
      {items.map((item, i) => (
        <div
          key={i}
          ref={(el) => {
            cards.current[i] = el;
          }}
          tabIndex={0}
          className="bounce-cards__card"
          style={{ zIndex: i + 1, aspectRatio: `1 / ${settings.aspect}` }}
        >
          {item}
        </div>
      ))}
    </div>
  );
}
