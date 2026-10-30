// The app's compound loop, ported 1:1 from ESP/Packages/CordoMark (CordoGeometry, CordoMotion,
// CordoRenderer) so the site's loader moves exactly like the app's. Change them together.

export type Ellipse = {
  x: number;
  y: number;
  /** Long semi-axis (along the tilt). */
  a: number;
  /** Short semi-axis (along the growth diagonal). */
  b: number;
  /** How much this shape carves its neighbours, 0…1. */
  cut: number;
  opacity: number;
  /** Drawing order: lower draws first (behind). */
  layer: number;
  /** Replaces the gap in the cutter this shape applies to its neighbours. */
  cutGrow?: number;
  /** Replaces the gap in the cutters its neighbours apply to this shape. */
  carvedGrow?: number;
};

const shape = (x: number, y: number, a: number, b: number): Ellipse => ({ x, y, a, b, cut: 1, opacity: 1, layer: 0 });

/** The 1024 × 1024 icon frame from Figma; the mark sits inside it with the icon's clear space. */
export const frame = 1024;
const tilt = (59.8 * Math.PI) / 180;
/** Short-axis direction: the bottom-left → top-right diagonal the shapes step along. */
const diagonal = { dx: Math.cos(tilt - Math.PI / 2), dy: Math.sin(tilt - Math.PI / 2) };
const gap = 14;

const small = shape(310.8, 689.5, 99.1, 99.1);
const medium = shape(428.8, 613.5, 192.8, 109.9);
const large = shape(596.2, 509.0, 307.5, 175.2);
export const rest: Ellipse[] = [small, medium, large];

/** Medium → large is one similarity: ×1.595 about a fixed point on the shared baseline. */
const growth = large.a / medium.a;
const growthOrigin = {
  x: (large.x - growth * medium.x) / (1 - growth),
  y: (large.y - growth * medium.y) / (1 - growth),
};

/** The large ellipse `n` steps further along the progression (n = 1 is the next, unseen size). */
function step(n: number): Ellipse {
  const s = growth ** n;
  return shape(
    growthOrigin.x + s * (large.x - growthOrigin.x),
    growthOrigin.y + s * (large.y - growthOrigin.y),
    large.a * s,
    large.b * s,
  );
}

const ease = {
  inOut: (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2),
  snapInOut: (p: number) => {
    const c2 = 1.2 * 1.525;
    return p < 0.5
      ? ((2 * p) ** 2 * ((c2 + 1) * 2 * p - c2)) / 2
      : ((2 * p - 2) ** 2 * ((c2 + 1) * (p * 2 - 2) + c2) + 2) / 2;
  },
};

/** Interpolates from `from` to `to` between `t0` and `t1`, holding outside that range. */
function track(t: number, t0: number, t1: number, from: number, to: number, curve: (p: number) => number) {
  if (t <= t0) return from;
  if (t >= t1) return to;
  return from + (to - from) * curve((t - t0) / (t1 - t0));
}

function mix(from: Ellipse, to: Ellipse, p: number): Ellipse {
  return {
    ...shape(from.x + (to.x - from.x) * p, from.y + (to.y - from.y) * p, 0, 0),
    a: Math.max(0, from.a + (to.a - from.a) * p),
    b: Math.max(0, from.b + (to.b - from.b) * p),
    cut: from.cut + (to.cut - from.cut) * p,
  };
}

/** One step of the compound loop, in seconds. Phase 0 and `loopPeriod` both look exactly like the logo. */
export const loopPeriod = 1.25;

/**
 * The large ellipse grows one step and dissolves there, sliding behind the others as it fades: its
 * white gap shrinks away in the first half of the fade, so no white outline ever shows over the grey.
 */
function handOff(phase: number, n: number): Ellipse {
  const s = step(n);
  s.opacity = 1 - track(phase, 0.35, 0.9, 0, 1, ease.inOut);
  const carved = ease.inOut(Math.min(1, Math.max(0, (s.opacity - 0.5) / 0.5)));
  s.cut = s.opacity;
  s.layer = -1;
  s.cutGrow = gap * carved - 2 * (1 - carved);
  s.carvedGrow = gap * carved - 6 * (1 - carved);
  return s;
}

/** Each shape grows into the next size; a new circle is born in the bottom-left. */
export function loop(t: number): Ellipse[] {
  const phase = t % loopPeriod;
  const newborn = shape(small.x - diagonal.dx * 190, small.y - diagonal.dy * 190, 0, 0);
  const slots = [newborn, ...rest];
  return [0, 1, 2, 3].map((k) => {
    const p = track(phase - k * 0.06, 0, 0.7, 0, 1, ease.snapInOut);
    return k === 3 ? handOff(phase, p) : mix(slots[k], slots[k + 1], p);
  });
}

function ellipsePath(ctx: CanvasRenderingContext2D, e: Ellipse, grow = 0, scale = 1) {
  const ra = Math.max(0, (e.a + grow) * scale);
  const rb = Math.max(0, (e.b + grow) * scale);
  ctx.beginPath();
  ctx.ellipse(e.x, e.y, ra, rb, tilt, 0, Math.PI * 2);
}

/**
 * Draws the shapes into `ctx` (already transformed into icon space), each minus its neighbours grown
 * by the gap — that subtraction is the white negative space. Every shape gets its own `layer` canvas
 * so its cut-outs never punch through the shapes drawn before it.
 */
export function draw(ctx: CanvasRenderingContext2D, layer: CanvasRenderingContext2D, shapes: Ellipse[], ink: string) {
  const visible = shapes
    .filter((s) => s.a > 0.3 && s.b > 0.3 && s.opacity > 0.002)
    .sort((l, r) => l.layer - r.layer);
  const transform = ctx.getTransform();
  for (const [i, s] of visible.entries()) {
    layer.setTransform(1, 0, 0, 1, 0, 0);
    layer.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
    layer.setTransform(transform);
    layer.globalCompositeOperation = "source-over";
    layer.fillStyle = ink;
    ellipsePath(layer, s);
    layer.fill();
    layer.globalCompositeOperation = "destination-out";
    for (const [j, other] of visible.entries()) {
      if (j === i || other.cut <= 0.001) continue;
      if (s.carvedGrow !== undefined) ellipsePath(layer, other, s.carvedGrow, other.cut);
      else ellipsePath(layer, other, other.cutGrow ?? gap * Math.min(1, other.a / 40), other.cut);
      layer.fill();
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = s.opacity;
    ctx.drawImage(layer.canvas, 0, 0);
    ctx.restore();
  }
}
