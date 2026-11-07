"use client";

import { useCallback, useEffect, useRef } from "react";
import { Mark } from "./mark";
import { usePlayback } from "./use-moving";

// The Cordo mark, assembling — the app's Home screen mark (ESP › Packages/CordoMark, `.assemble`),
// ported 1:1: three tilted ellipses in the 1024 icon space, each drawn minus the other two grown by a
// gap (that subtraction is the white negative space). The shapes pop in solid along the diagonal, one
// after another, then the overlaps are carved out in 280 ms with a slight overshoot; 2.6 s in all.
// It plays when it comes into view and again when hovered (use-moving.ts › usePlayback). Drawn on a
// canvas larger than the mark's box, so the shapes have room as they come in. Reduce Motion and no
// JavaScript see the still mark (mark.tsx).

type Ellipse = { x: number; y: number; a: number; b: number; cut: number };

const tilt = (59.8 * Math.PI) / 180;
/** The bottom-left → top-right diagonal the shapes step along. */
const diagonal = { dx: Math.cos(tilt - Math.PI / 2), dy: Math.sin(tilt - Math.PI / 2) };
const gap = 14;
const rest: Ellipse[] = [
  { x: 310.8, y: 689.5, a: 99.1, b: 99.1, cut: 1 },
  { x: 428.8, y: 613.5, a: 192.8, b: 109.9, cut: 1 },
  { x: 596.2, y: 509.0, a: 307.5, b: 175.2, cut: 1 },
];
const duration = 2.6;

const ease = {
  out: (p: number) => 1 - (1 - p) ** 3,
  back: (p: number) => {
    const c1 = 1.9;
    const c3 = c1 + 1;
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2;
  },
  spring: (p: number) => 1 - Math.exp(-6.5 * p) * Math.cos(11 * p),
};

/** From `from` to `to` between `t0` and `t1`, holding outside that range. */
function track(t: number, t0: number, t1: number, from: number, to: number, curve: (p: number) => number) {
  if (t <= t0) return from;
  if (t >= t1) return to;
  return from + (to - from) * curve((t - t0) / (t1 - t0));
}

/** The shapes `t` seconds into the assemble (CordoScene.assemble). */
function assemble(t: number): Ellipse[] {
  const cut = track(t, 0.78, 1.06, 0, 1, ease.back);
  return rest.map((base, i) => {
    const local = t - i * 0.12;
    const k = track(local, 0, 0.55, 0, 1, ease.spring);
    const d = track(local, 0, 0.55, -140, 0, ease.out);
    return {
      x: base.x + diagonal.dx * d,
      y: base.y + diagonal.dy * d,
      a: Math.max(0, base.a * k),
      b: Math.max(0, base.b * k),
      cut,
    };
  });
}

/** The mark at rest, as a box in the icon space: its shapes' extents. */
const box = (() => {
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  const edges = rest.map(({ x, y, a, b }) => {
    const w = Math.hypot(a * cos, b * sin);
    const h = Math.hypot(a * sin, b * cos);
    return [x - w, y - h, x + w, y + h];
  });
  const left = Math.min(...edges.map((e) => e[0]));
  const top = Math.min(...edges.map((e) => e[1]));
  return { left, top, width: Math.max(...edges.map((e) => e[2])) - left, height: Math.max(...edges.map((e) => e[3])) - top };
})();

/** Room around the mark's box on the canvas, as a share of the box, for the shapes coming in. */
const bleed = 0.5;

export function AnimatedMark({ className = "", title, ink }: { className?: string; title?: string; ink?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  /** Its colour, when it's given one rather than taking the text colour: a canvas only takes up a new
   *  colour when it draws, so a change of `ink` draws it again. */
  const inkRef = useRef(ink);
  /** Seconds into the assemble; null is the mark at rest. */
  const time = useRef<number | null>(0);

  const draw = useCallback(() => {
    const el = canvas.current;
    const slot = el?.parentElement;
    const context = el?.getContext("2d");
    if (!el || !slot || !context) return;
    const density = Math.min(window.devicePixelRatio || 1, 3);
    const width = slot.clientWidth;
    const height = slot.clientHeight;
    const pixelWidth = Math.round(width * (1 + 2 * bleed) * density);
    const pixelHeight = Math.round(height * (1 + 2 * bleed) * density);
    // Hidden (the nav's mark on a phone): nothing to draw on until it has a size.
    if (!pixelWidth || !pixelHeight) return;
    if (el.width !== pixelWidth || el.height !== pixelHeight) {
      el.width = pixelWidth;
      el.height = pixelHeight;
    }
    // One scratch layer per shape: the shape, then its neighbours cut out of it.
    const layer = document.createElement("canvas");
    layer.width = el.width;
    layer.height = el.height;
    const scratch = layer.getContext("2d");
    if (!scratch) return;

    const scale = Math.min(width / box.width, height / box.height);
    const offsetX = width * bleed + (width - box.width * scale) / 2 - box.left * scale;
    const offsetY = height * bleed + (height - box.height * scale) / 2 - box.top * scale;
    const fill = inkRef.current ?? getComputedStyle(el).color;
    const shapes = time.current === null ? rest : assemble(time.current);
    const visible = shapes.filter((s) => s.a > 0.3 && s.b > 0.3);
    const ellipse = (s: Ellipse, grow: number, factor: number) => {
      scratch.beginPath();
      scratch.ellipse(s.x, s.y, Math.max(0, (s.a + grow) * factor), Math.max(0, (s.b + grow) * factor), tilt, 0, Math.PI * 2);
      scratch.fill();
    };

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, el.width, el.height);
    for (const shape of visible) {
      scratch.setTransform(1, 0, 0, 1, 0, 0);
      scratch.clearRect(0, 0, layer.width, layer.height);
      scratch.setTransform(scale * density, 0, 0, scale * density, offsetX * density, offsetY * density);
      scratch.globalCompositeOperation = "source-over";
      scratch.fillStyle = fill;
      ellipse(shape, 0, 1);
      scratch.globalCompositeOperation = "destination-out";
      for (const other of visible) {
        // The gap fades in with size, so a newborn shape doesn't punch a hole.
        if (other !== shape && other.cut > 0.001) ellipse(other, gap * Math.min(1, other.a / 40), other.cut);
      }
      context.drawImage(layer, 0, 0);
    }
  }, []);

  const { ref, moving } = usePlayback<HTMLSpanElement>(
    () => {
      const start = performance.now();
      let frame = 0;
      const tick = (now: number) => {
        const t = (now - start) / 1000;
        time.current = t >= duration ? null : t;
        draw();
        if (t < duration) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    },
    { threshold: 0.6, durationMs: duration * 1000 },
  );

  useEffect(() => {
    inkRef.current = ink;
    draw();
  }, [ink, draw]);

  // Before it plays the shapes haven't come in yet; redraw whatever's showing when the size changes.
  useEffect(() => {
    const slot = canvas.current?.parentElement;
    if (!moving || !slot) return;
    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(slot);
    return () => resize.disconnect();
  }, [moving, draw]);

  return (
    <span
      ref={ref}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={`relative inline-block ${className}`}
      style={{ aspectRatio: `${box.width} / ${box.height}` }}
    >
      {moving ? (
        <canvas
          ref={canvas}
          aria-hidden
          className="pointer-events-none absolute"
          style={{
            left: `${-bleed * 100}%`,
            top: `${-bleed * 100}%`,
            width: `${(1 + 2 * bleed) * 100}%`,
            height: `${(1 + 2 * bleed) * 100}%`,
          }}
        />
      ) : (
        <Mark className="absolute inset-0 size-full" />
      )}
    </span>
  );
}
