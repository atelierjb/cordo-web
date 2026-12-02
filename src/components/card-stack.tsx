"use client";
/* eslint-disable react-hooks/refs -- vendored: the component keeps its
   settings and actions in refs that it writes during render, by design (see the note below). */

// Adapted from React Bits' Stack (https://www.reactbits.dev/components/stack, src/ts-tailwind/
// Components/Stack/Stack.tsx), © 2026 David Haz, MIT + Commons Clause. The physics are theirs: a
// thrown card clears the stack's own footprint, then turns and tucks underneath on a spring that
// carries the release velocity; the cards behind ease forward as you drag; the held card leans in
// 3D toward its motion. Changed for Cordo:
// - only the "pile" layout, so each card keeps its own small scatter (the board's loose stack);
// - behind cards fade under a veil in `veilColor` (the board's lighter blues) instead of a black shade;
// - an `exit` direction for programmatic throws (a click, autoplay, `next()`), so they go where
//   there's room instead of a random angle;
// - a `ref` handle — `next()` and `goTo(index)` — so the index beside the deck can drive it, and a
//   `paused` prop for autoplay (off screen, focus, a hidden tab), on top of pause-on-hover;
// - an optional `shadow`, and no demo images;
// - an entrance (`hide`, `popIn`: the Why it works fan's pop) and a `nudge`, a hint that the top card
//   can be thrown.

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode, Ref } from "react";
import { animate, motion, motionValue, useReducedMotion } from "motion/react";
import type { MotionValue, ValueAnimationTransition } from "motion/react";

type Vector = [number, number];
type Sample = [number, number, number];
type SpringKind = "place" | "settle" | "tuck" | "face" | "lean" | "press" | "fling";

export type CardStackHandle = {
  /** Throws the top card to the back. */
  next: () => void;
  /** Brings card `index` to the top: a throw when it's the next one, otherwise the pile reshuffles. */
  goTo: (index: number) => void;
  /** Shrinks the cards to `from` and hides them, ready for `popIn`. */
  hide: (from: number) => void;
  /** Pops the cards in, the back one first and the top one last, each growing to full size on a
   *  spring that overshoots more the higher `bounciness` (0–1) is. */
  popIn: (options: PopIn) => void;
  /** A tug at the top card, as if someone had started to throw it: it lifts, leans and slides `reach`
   *  (a share of the pile's width) the way a throw goes, the cards behind easing forward; then it all
   *  springs back. A hint that the cards can be thrown. */
  nudge: (reach: number) => void;
};

export type PopIn = { bounciness: number; delayMs: number; staggerMs: number };

interface PlaceOptions {
  delay?: number;
  lift?: number;
  kind?: SpringKind;
  velocity?: Vector | null;
  keepZ?: boolean;
}

interface PlaceAllOptions {
  stagger?: number;
  lift?: number;
  released?: number;
  velocity?: Vector | null;
  kind?: SpringKind;
}

export interface CardStackProps {
  cards: ReactNode[];
  visible?: number;
  spread?: number;
  depth?: number;
  radius?: number;
  shadow?: string;
  tilt?: number;
  threshold?: number;
  speed?: number;
  sendToBackOnClick?: boolean;
  autoplay?: boolean;
  autoplayDelay?: number;
  pauseOnHover?: boolean;
  /** External pause for autoplay (e.g. off screen, focus inside, a hidden tab). */
  paused?: boolean;
  /** Direction for throws that aren't a drag: a click, autoplay, `next()`. */
  exit?: Vector;
  /** The veil over cards further back; its opacity grows with depth. */
  veilColor?: string;
  onChange?: (index: number) => void;
  label?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<CardStackHandle>;
}

interface Placement {
  x: number;
  y: number;
  rotate: number;
  scale: number;
}

interface CardValues {
  x: MotionValue<number>;
  y: MotionValue<number>;
  rotate: MotionValue<number>;
  scale: MotionValue<number>;
  tiltX: MotionValue<number>;
  tiltY: MotionValue<number>;
  spin: MotionValue<number>;
  lift: MotionValue<number>;
  grabX: MotionValue<number>;
  grabY: MotionValue<number>;
  z: MotionValue<number>;
  opacity: MotionValue<number>;
  shade: MotionValue<number>;
  /** The entrance (`hide`, `popIn`): its own scale and opacity, on top of the pile's. */
  pop: MotionValue<number>;
  popOpacity: MotionValue<number>;
}

interface Settings {
  visible: number;
  spread: number;
  depth: number;
  tilt: number;
  threshold: number;
  speed: number;
  sendToBackOnClick: boolean;
  count: number;
  reduceMotion: boolean;
  exit: Vector | undefined;
}

interface DragState {
  card: number;
  id: number;
  element: HTMLDivElement;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  idle: ReturnType<typeof setTimeout> | 0;
  moved: boolean;
  progress: number;
  capture?: boolean;
  samples: Sample[];
}

interface Actions {
  placeAll: (options?: PlaceAllOptions) => void;
  sendToBack: (direction: Vector | null, velocity?: Vector | null) => void;
  goTo: (index: number) => void;
  hide: (from: number) => void;
  popIn: (options: PopIn) => void;
  nudge: (reach: number) => void;
  onMove: (event: PointerEvent) => void;
  onUp: (event: PointerEvent) => void;
}

interface Listeners {
  move: (event: PointerEvent) => void;
  up: (event: PointerEvent) => void;
}

const ORIGIN: Vector = [0.5, 0.5];
const CLICK_SLOP = 6;
const FLICK_SPEED = 650;
const LEAN_SPEED = 1300;
const LEAN_REACH = 260;
const PRESS_SCALE = 1.035;
const SPRINGS: Record<SpringKind, Vector> = {
  place: [260, 24],
  settle: [320, 34],
  tuck: [240, 28],
  face: [240, 30],
  lean: [240, 28],
  press: [420, 34],
  fling: [650, 42],
};

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

/**
 * The "pile" layout: every card keeps its own offset and tilt; deeper cards shrink a little. Cordo:
 * the top card takes a third of its scatter, so the one you read sits nearly straight while the ones
 * behind show their edges (as in the app's Stack); a card straightens as it comes forward.
 */
const TOP_SCATTER = 1 / 3;
const placement = (position: number, card: number, spread: number, depth: number): Placement => {
  const scatter = spread * (position === 0 ? TOP_SCATTER : 1);
  return {
    x: (noise(card + 1) - 0.5) * scatter * 56,
    y: (noise(card + 2) - 0.5) * scatter * 44,
    rotate: (noise(card + 3) - 0.5) * scatter * 40,
    scale: 1 - position * depth * 0.03,
  };
};

const releaseVelocity = (samples: Sample[], time: number): Vector => {
  const recent = samples.filter((sample) => time - sample[2] <= 100);
  if (recent.length < 2) return [0, 0];
  const first = recent[0];
  const last = recent[recent.length - 1];
  const elapsed = Math.max((last[2] - first[2]) / 1000, 0.008);
  return [(last[0] - first[0]) / elapsed, (last[1] - first[1]) / elapsed];
};

export function CardStack({
  cards,
  visible = 3,
  spread = 0.5,
  depth = 0.5,
  radius = 4,
  shadow,
  tilt = 30,
  threshold = 90,
  speed = 1,
  sendToBackOnClick = true,
  autoplay = false,
  autoplayDelay = 3000,
  pauseOnHover = false,
  paused = false,
  exit,
  veilColor = "#ffffff",
  onChange,
  label = "Card stack",
  className = "",
  style,
  ref,
}: CardStackProps) {
  const count = cards.length;
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState(() => Array.from({ length: count }, (_, index) => index));
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const orderRef = useRef(order);
  const valuesRef = useRef(new Map<number, CardValues>());
  const elementsRef = useRef(new Map<number, HTMLDivElement>());
  const flyingRef = useRef(new Map<number, { turned: boolean }>());
  const dragRef = useRef<DragState | null>(null);
  const aliveRef = useRef(true);
  const mountedRef = useRef(false);
  const settingsRef = useRef<Settings | null>(null);
  const actionsRef = useRef<Actions | null>(null);
  const listenersRef = useRef<Listeners | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  settingsRef.current = {
    visible: clamp(Math.round(visible), 1, Math.max(count, 1)),
    spread: clamp(spread, 0, 2),
    depth: clamp(depth, 0, 1),
    tilt: clamp(tilt, 0, 89),
    threshold: Math.max(threshold, 0),
    speed: clamp(speed, 0.2, 4),
    sendToBackOnClick,
    count,
    reduceMotion: !!reduceMotion,
    exit,
  };

  const valuesFor = (index: number): CardValues => {
    let values = valuesRef.current.get(index);
    if (!values) {
      const s = settingsRef.current!;
      const position = Math.max(0, orderRef.current.indexOf(index));
      const start = placement(s.reduceMotion ? Math.min(position, s.visible - 1) : 0, index, s.spread, s.depth);
      values = {
        x: motionValue(start.x),
        y: motionValue(start.y),
        rotate: motionValue(start.rotate),
        scale: motionValue(start.scale),
        tiltX: motionValue(0),
        tiltY: motionValue(0),
        spin: motionValue(0),
        lift: motionValue(1),
        grabX: motionValue(0.5),
        grabY: motionValue(0.5),
        z: motionValue(s.count - position),
        opacity: motionValue(position < s.visible ? 1 : 0),
        shade: motionValue(0),
        pop: motionValue(1),
        popOpacity: motionValue(1),
      };
      valuesRef.current.set(index, values);
    }
    return values;
  };

  const springFor = (s: Settings, kind: SpringKind, extra: ValueAnimationTransition<number> = {}): ValueAnimationTransition<number> => {
    if (s.reduceMotion) return { duration: 0.2, ease: "easeOut", delay: extra.delay || 0 };
    const [stiffness, damping] = SPRINGS[kind];
    return {
      type: "spring",
      stiffness: stiffness * s.speed * s.speed,
      damping: damping * s.speed,
      restDelta: 0.01,
      restSpeed: 0.5,
      ...extra,
    };
  };

  const settleFace = (values: CardValues, s: Settings, delay = 0) => {
    const transition = springFor(s, "face", { delay });
    animate(values.tiltX, 0, transition);
    animate(values.tiltY, 0, transition);
    animate(values.spin, 0, transition);
    animate(values.lift, 1, transition);
  };

  const placeCard = (
    index: number,
    position: number,
    { delay = 0, lift = 0, kind = "place", velocity = null, keepZ = false }: PlaceOptions = {},
  ) => {
    const s = settingsRef.current!;
    const values = valuesFor(index);
    const shown = Math.min(position, s.visible - 1);
    const target = placement(shown, index, s.spread, s.depth);
    if (lift > 0 && shown > 0) {
      const ahead = placement(shown - 1, index, s.spread, s.depth);
      target.x = mix(target.x, ahead.x, lift);
      target.y = mix(target.y, ahead.y, lift);
      target.rotate = mix(target.rotate, ahead.rotate, lift);
      target.scale = mix(target.scale, ahead.scale, lift);
    }
    const motionSpring = springFor(s, kind, { delay });
    const fade: ValueAnimationTransition<number> = {
      duration: s.reduceMotion ? 0.2 : 0.35 / s.speed,
      ease: "easeOut",
      delay,
    };
    if (!keepZ) values.z.set(s.count - position);
    animate(values.x, target.x, velocity ? { ...motionSpring, velocity: velocity[0] } : motionSpring);
    animate(values.y, target.y, velocity ? { ...motionSpring, velocity: velocity[1] } : motionSpring);
    animate(values.rotate, target.rotate, motionSpring);
    animate(values.scale, target.scale, motionSpring);
    settleFace(values, s, delay);
    animate(values.opacity, position < s.visible ? 1 : 0, fade);
    // The veil: none on the top card, then the board's lighter blues further back.
    animate(values.shade, Math.min(0.86, shown * 0.76 * (1 - lift)), fade);
  };

  const placeAll = ({ stagger = 0, lift = 0, released = -1, velocity = null, kind = "place" }: PlaceAllOptions = {}) => {
    const drag = dragRef.current;
    orderRef.current.forEach((index, position) => {
      const flight = flyingRef.current.get(index);
      if (flight && !flight.turned) return;
      if (drag && drag.moved && drag.card === index) return;
      const isReleased = index === released;
      placeCard(index, position, {
        delay: position * stagger,
        lift: position > 0 ? lift : 0,
        kind: flight ? "tuck" : isReleased ? "settle" : kind,
        velocity: isReleased ? velocity : null,
        keepZ: !!flight,
      });
    });
  };

  const commit = (next: number[]) => {
    orderRef.current = next;
    setOrder(next);
  };

  const sendToBack = (direction: Vector | null, velocity: Vector | null = null) => {
    const s = settingsRef.current!;
    const current = orderRef.current;
    if (current.length < 2) return;
    const top = current[0];
    if (flyingRef.current.has(top)) return;
    const next = [...current.slice(1), top];
    if (s.reduceMotion) {
      commit(next);
      return;
    }
    let [dx, dy] = direction || s.exit || [Math.cos(noise(top + 9) * 6.283), Math.sin(noise(top + 9) * 6.283)];
    const length = Math.hypot(dx, dy) || 1;
    dx /= length;
    dy /= length;
    const bounds = rootRef.current?.getBoundingClientRect();
    const width = bounds?.width || 240;
    const height = bounds?.height || 240;
    const clearance = Math.min(width / Math.max(Math.abs(dx), 0.01), height / Math.max(Math.abs(dy), 0.01));
    const home = placement(0, top, s.spread, s.depth);
    const travel = clearance * 1.12 + 40;
    const out = [home.x + dx * travel, home.y + dy * travel];
    const values = valuesFor(top);
    const launch = springFor(s, "fling");
    const flight = { turned: false };
    flyingRef.current.set(top, flight);
    values.z.set(s.count + 1);
    animate(values.x, out[0], velocity ? { ...launch, velocity: velocity[0] } : launch);
    animate(values.y, out[1], velocity ? { ...launch, velocity: velocity[1] } : launch);
    settleFace(values, s);
    commit(next);
    const span = Math.max(Math.hypot(out[0] - values.x.get(), out[1] - values.y.get()), 1);
    let landed = false;
    const turn = () => {
      flight.turned = true;
      const position = orderRef.current.indexOf(top);
      if (position >= 0) placeCard(top, position, { kind: "tuck", keepZ: !landed });
    };
    const land = () => {
      landed = true;
      if (flyingRef.current.get(top) === flight) flyingRef.current.delete(top);
      const position = orderRef.current.indexOf(top);
      if (position >= 0) values.z.set(settingsRef.current!.count - position);
    };
    const fallback = setTimeout(() => {
      if (!flight.turned) turn();
      if (!landed) land();
    }, 1500 / s.speed);
    const clearOfPile = () => {
      const element = elementsRef.current.get(top);
      if (!element) return true;
      const mine = element.getBoundingClientRect();
      for (const [index, other] of elementsRef.current) {
        if (index === top || flyingRef.current.has(index) || valuesFor(index).opacity.get() < 0.5) continue;
        const box = other.getBoundingClientRect();
        if (mine.left < box.right && mine.right > box.left && mine.top < box.bottom && mine.bottom > box.top) {
          return false;
        }
      }
      return true;
    };
    const watch = () => {
      if (!aliveRef.current || (flight.turned && landed)) {
        clearTimeout(fallback);
        return;
      }
      const x = values.x.get();
      const y = values.y.get();
      const outward = values.x.getVelocity() * dx + values.y.getVelocity() * dy;
      if (!flight.turned && (Math.hypot(out[0] - x, out[1] - y) <= span * 0.06 || outward < 0)) turn();
      if (!landed && (clearOfPile() || (flight.turned && outward < 0))) land();
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  };

  /** Card `index` to the top: one throw when it's next, otherwise the pile reshuffles in place. */
  const goTo = (index: number) => {
    const current = orderRef.current;
    const at = current.indexOf(index);
    if (at <= 0 || dragRef.current) return;
    if (at === 1) return sendToBack(null);
    commit([...current.slice(at), ...current.slice(0, at)]);
  };

  const lean = (drag: DragState) => {
    const s = settingsRef.current!;
    if (s.reduceMotion) return;
    const values = valuesFor(drag.card);
    const offsetX = values.x.get() - drag.homeX;
    const offsetY = values.y.get() - drag.homeY;
    const sideways = clamp(drag.vx / LEAN_SPEED, -1, 1) * 0.7 + clamp(offsetX / LEAN_REACH, -1, 1) * 0.3;
    const upward = clamp(-drag.vy / LEAN_SPEED, -1, 1) * 0.7 + clamp(-offsetY / LEAN_REACH, -1, 1) * 0.3;
    const follow = springFor(s, "lean");
    animate(values.tiltY, sideways * s.tilt, follow);
    animate(values.tiltX, upward * s.tilt, follow);
    animate(values.spin, clamp(offsetX / LEAN_REACH, -1, 1) * 6, follow);
  };

  const onMove = (event: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.id) return;
    const s = settingsRef.current!;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    const values = valuesFor(drag.card);
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < CLICK_SLOP) return;
      drag.moved = true;
      values.x.stop();
      values.y.stop();
      drag.originX = values.x.get() - dx;
      drag.originY = values.y.get() - dy;
      try {
        drag.element.setPointerCapture(drag.id);
      } catch {
        drag.capture = false;
      }
      setDragging(true);
    }
    values.x.set(drag.originX + dx);
    values.y.set(drag.originY + dy);
    drag.samples.push([event.clientX, event.clientY, event.timeStamp]);
    if (drag.samples.length > 12) drag.samples.shift();
    [drag.vx, drag.vy] = releaseVelocity(drag.samples, event.timeStamp);
    lean(drag);
    clearTimeout(drag.idle);
    drag.idle = setTimeout(() => {
      if (dragRef.current !== drag) return;
      drag.vx = 0;
      drag.vy = 0;
      lean(drag);
    }, 70);
    const progress = clamp(Math.hypot(dx, dy) / Math.max(s.threshold, 1), 0, 1);
    if (Math.abs(progress - drag.progress) > 0.02) {
      drag.progress = progress;
      placeAll({ lift: progress * 0.4, kind: "settle" });
    }
  };

  const onUp = (event: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.id) return;
    dragRef.current = null;
    clearTimeout(drag.idle);
    window.removeEventListener("pointermove", listenersRef.current!.move);
    window.removeEventListener("pointerup", listenersRef.current!.up);
    window.removeEventListener("pointercancel", listenersRef.current!.up);
    try {
      drag.element.releasePointerCapture(drag.id);
    } catch {
      drag.capture = false;
    }
    const s = settingsRef.current!;
    if (!drag.moved) {
      if (event.type === "pointerup" && s.sendToBackOnClick) sendToBack(null);
      else settleFace(valuesFor(drag.card), s);
      return;
    }
    setDragging(false);
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    const [vx, vy] = releaseVelocity(drag.samples, event.timeStamp);
    const distance = Math.hypot(dx, dy);
    const pace = Math.hypot(vx, vy);
    const flick = pace > FLICK_SPEED && distance > 16 && vx * dx + vy * dy > 0;
    if (event.type === "pointerup" && s.count > 1 && (distance > s.threshold || flick)) {
      sendToBack(pace > 300 ? [vx, vy] : [dx, dy], [vx, vy]);
    } else {
      placeAll({ released: drag.card, velocity: [clamp(vx, -3000, 3000), clamp(vy, -3000, 3000)] });
    }
  };

  const onDown = (event: ReactPointerEvent<HTMLDivElement>, index: number) => {
    if (event.button !== 0 || dragRef.current) return;
    if (orderRef.current[0] !== index || flyingRef.current.has(index)) return;
    const s = settingsRef.current!;
    const values = valuesFor(index);
    const home = placement(0, index, s.spread, s.depth);
    const bounds = event.currentTarget.getBoundingClientRect();
    values.grabX.set(clamp((event.clientX - bounds.left) / Math.max(bounds.width, 1), 0, 1));
    values.grabY.set(clamp((event.clientY - bounds.top) / Math.max(bounds.height, 1), 0, 1));
    if (!s.reduceMotion) animate(values.lift, PRESS_SCALE, springFor(s, "press"));
    dragRef.current = {
      card: index,
      id: event.pointerId,
      element: event.currentTarget,
      startX: event.clientX,
      startY: event.clientY,
      originX: 0,
      originY: 0,
      homeX: home.x,
      homeY: home.y,
      vx: 0,
      vy: 0,
      idle: 0,
      moved: false,
      progress: 0,
      samples: [[event.clientX, event.clientY, event.timeStamp]],
    };
    if (event.pointerType === "mouse") event.preventDefault();
    window.addEventListener("pointermove", listenersRef.current!.move);
    window.addEventListener("pointerup", listenersRef.current!.up);
    window.addEventListener("pointercancel", listenersRef.current!.up);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (["ArrowRight", "ArrowDown", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      sendToBack(null);
    }
  };

  const hide = (from: number) => {
    if (settingsRef.current!.reduceMotion) return;
    for (const index of orderRef.current) {
      const values = valuesFor(index);
      values.pop.stop();
      values.popOpacity.stop();
      values.pop.set(from);
      values.popOpacity.set(0);
    }
  };

  const popIn = ({ bounciness, delayMs, staggerMs }: PopIn) => {
    const s = settingsRef.current!;
    // The same spring as the Why it works fan (bounce-cards.tsx): damped less the bouncier it is.
    const stiffness = 170;
    const damping = 2 * (1 - 0.85 * clamp(bounciness, 0, 1)) * Math.sqrt(stiffness);
    orderRef.current.forEach((index, position) => {
      const values = valuesFor(index);
      if (s.reduceMotion) {
        values.pop.set(1);
        values.popOpacity.set(1);
        return;
      }
      // Dealt onto the pile: the back of the visible cards first, the top one last.
      const delay = (delayMs + (s.visible - 1 - Math.min(position, s.visible - 1)) * staggerMs) / 1000;
      animate(values.pop, 1, { type: "spring", stiffness, damping, delay, restDelta: 0.001 });
      // Unseen until it pops, fading in over the first stretch of its growth.
      animate(values.popOpacity, 1, { duration: 0.2, ease: "easeOut", delay });
    });
  };

  const nudge = (reach: number) => {
    const s = settingsRef.current!;
    const top = orderRef.current[0];
    if (s.reduceMotion || s.count < 2 || dragRef.current || top === undefined || flyingRef.current.has(top)) return;
    let [dx, dy] = s.exit ?? [-1, -0.35];
    const length = Math.hypot(dx, dy) || 1;
    dx /= length;
    dy /= length;
    const distance = reach * (rootRef.current?.offsetWidth || 300);
    const values = valuesFor(top);
    const home = placement(0, top, s.spread, s.depth);
    // Out, as a drag would take it: lifted, leaning the way it goes, the cards behind coming forward.
    const pull = springFor(s, "lean");
    animate(values.lift, PRESS_SCALE, springFor(s, "press"));
    animate(values.x, home.x + dx * distance, pull);
    animate(values.y, home.y + dy * distance, pull);
    animate(values.tiltY, dx * s.tilt * 0.35, pull);
    animate(values.tiltX, -dy * s.tilt * 0.35, pull);
    animate(values.spin, clamp((dx * distance) / LEAN_REACH, -1, 1) * 6, pull);
    orderRef.current.forEach((index, position) => {
      if (position > 0) placeCard(index, position, { lift: 0.25, kind: "settle" });
    });
    // …and back, unless someone has taken hold of it meanwhile.
    setTimeout(() => {
      if (!aliveRef.current || dragRef.current || orderRef.current[0] !== top || flyingRef.current.has(top)) return;
      placeAll({ kind: "settle" });
    }, 240 / s.speed);
  };

  actionsRef.current = { placeAll, sendToBack, goTo, onMove, onUp, hide, popIn, nudge };
  if (!listenersRef.current) {
    listenersRef.current = {
      move: (event: PointerEvent) => actionsRef.current!.onMove(event),
      up: (event: PointerEvent) => actionsRef.current!.onUp(event),
    };
  }

  useImperativeHandle(
    ref,
    () => ({
      next: () => actionsRef.current!.sendToBack(null),
      goTo: (index: number) => actionsRef.current!.goTo(index),
      hide: (from: number) => actionsRef.current!.hide(from),
      popIn: (options: PopIn) => actionsRef.current!.popIn(options),
      nudge: (reach: number) => actionsRef.current!.nudge(reach),
    }),
    [],
  );

  useIsomorphicLayoutEffect(() => {
    orderRef.current = order;
    actionsRef.current!.placeAll({ stagger: mountedRef.current ? 0 : 0.06 });
    mountedRef.current = true;
  }, [order, visible, spread, depth, speed, count]);

  const top = order[0];
  const changedRef = useRef(false);
  useEffect(() => {
    if (!changedRef.current) {
      changedRef.current = true;
      return;
    }
    if (top !== undefined) onChangeRef.current?.(top);
  }, [top]);

  useEffect(() => {
    if (!autoplay || reduceMotion || paused || count < 2 || dragging || (pauseOnHover && hovered)) return undefined;
    const timer = setTimeout(() => actionsRef.current!.sendToBack(null), Math.max(300, autoplayDelay));
    return () => clearTimeout(timer);
  }, [autoplay, autoplayDelay, pauseOnHover, hovered, dragging, paused, reduceMotion, order, count]);

  useEffect(() => {
    aliveRef.current = true;
    const values = valuesRef.current;
    const listeners = listenersRef.current!;
    return () => {
      aliveRef.current = false;
      if (dragRef.current) clearTimeout(dragRef.current.idle);
      window.removeEventListener("pointermove", listeners.move);
      window.removeEventListener("pointerup", listeners.up);
      window.removeEventListener("pointercancel", listeners.up);
      values.forEach((group) => Object.values(group).forEach((value) => value.stop()));
    };
  }, []);

  const [originX, originY] = ORIGIN;

  return (
    <div
      ref={rootRef}
      className={`group relative h-full w-full outline-none ${className}`.trim()}
      style={style}
      tabIndex={0}
      role="group"
      aria-label={label}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {cards.map((card, index) => {
        const values = valuesFor(index);
        const isTop = order[0] === index;
        return (
          <motion.div
            key={index}
            ref={(element: HTMLDivElement | null) => {
              if (element) elementsRef.current.set(index, element);
              else elementsRef.current.delete(index);
            }}
            className="absolute inset-0 select-none will-change-transform [-webkit-tap-highlight-color:transparent]"
            data-top={isTop ? "" : undefined}
            aria-hidden={isTop ? undefined : true}
            style={{
              x: values.x,
              y: values.y,
              rotate: values.rotate,
              scale: values.scale,
              zIndex: values.z,
              opacity: values.opacity,
              originX,
              originY,
              cursor: isTop ? (dragging ? "grabbing" : "grab") : "default",
              touchAction: isTop ? "pan-y" : "auto",
            }}
            onPointerDown={(event) => onDown(event, index)}
          >
            {/* The entrance (hide, popIn): its own scale and fade, around the card's lean. */}
            <motion.div className="absolute inset-0" style={{ scale: values.pop, opacity: values.popOpacity }}>
              <motion.div
                className={`absolute inset-0 overflow-hidden will-change-transform ${
                  isTop
                    ? "group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-blue group-focus-visible:outline"
                    : ""
                }`}
                style={{
                  rotateX: values.tiltX,
                  rotateY: values.tiltY,
                  rotate: values.spin,
                  scale: values.lift,
                  originX: values.grabX,
                  originY: values.grabY,
                  transformPerspective: 800,
                  borderRadius: radius,
                  boxShadow: shadow ?? "none",
                }}
              >
                <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: radius }}>
                  {card}
                </div>
                <motion.div
                  className="pointer-events-none absolute inset-0"
                  style={{ opacity: values.shade, borderRadius: radius, backgroundColor: veilColor }}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
