"use client";

import { useId, useState, type CSSProperties } from "react";
import { useTuning } from "./tuning";
import { usePlayback } from "./use-moving";

// From a fleeting feeling to a record of proof, shown: two piles of flat isometric squares, filling
// at the same beat. On the right, proof: a blue-outlined square drops on for every deposit, and they
// all stay — the pile only grows. On the left, the feelings: a grey one lands on top at the same
// moment. Both piles build up from the same bottom line. The grey one fades as it grows: the lower a
// feeling sits, the fainter and blurrier — barely at all while the pile is short, fully once it's
// `kept` high. Past that each new one still lands on top, the pile sinks a step and the bottom one
// fades out — so it never holds more than `kept`. It plays the first time it's in view, and again
// when its tile is hovered (use-moving.ts › usePlayback), and stays as it ends. Timings: tuning.ts ›
// piles; each square moves on a CSS transition. Reduce Motion and no JavaScript see the end.

/** Each square, seen from above at an angle: a 2:1 diamond `w` wide; each sits `step` above the last. */
const w = 120;
const h = w / 2;
const step = 14;
/** Room for half the outline at the edges, so the piles are trimmed to their ink. */
const edge = 1;
/** Room around each square's drawing for its blur to spread into, inside its own box. */
const room = 6;
/** Deposits in the proof pile when it's done. */
const deposits = 16;
/** A feeling in each place from the top, once the pile is full: how much of it is left, and how
 *  blurred (a shorter pile fades less, in proportion). Gentle enough that the bottom one still reads,
 *  so the grey pile stands on the same line as the blue one. As many places as the pile holds. */
const fade = [
  { opacity: 1, blur: 0 },
  { opacity: 0.8, blur: 0.3 },
  { opacity: 0.65, blur: 0.6 },
  { opacity: 0.5, blur: 0.9 },
  { opacity: 0.4, blur: 1.2 },
  { opacity: 0.3, blur: 1.5 },
];
/** Feelings the left pile holds at most. */
const kept = fade.length;
/** How far a square falls from as it lands. */
const drop = 28;

/** The square's outline: the diamond with its corners softly rounded — each corner a curve that
 *  starts `round` (a share of the edge) back along both its sides. */
const round = 0.09;
const diamond = (() => {
  const corners = [
    [w / 2, edge],
    [w - edge, h / 2],
    [w / 2, h - edge],
    [edge, h / 2],
  ];
  const toward = (from: number[], to: number[]) => [from[0] + (to[0] - from[0]) * round, from[1] + (to[1] - from[1]) * round];
  const parts = corners.map((corner, i) => {
    const before = toward(corner, corners[(i + 3) % 4]);
    const after = toward(corner, corners[(i + 1) % 4]);
    return `${i ? "L" : "M"} ${before.join(" ")} Q ${corner.join(" ")} ${after.join(" ")}`;
  });
  return `${parts.join(" ")} Z`;
})();

/**
 * One square. Its blur (px) is drawn in the SVG itself (feGaussianBlur), not a CSS filter: iOS Safari
 * painted a CSS-filtered square that was moving and fading as its own layer, and left a magenta line
 * along its edge. The blur steps to each new strength as a square lands (it can't transition); the
 * move and the fade still glide.
 */
function Square({ tone, blur = 0, style }: { tone: "proof" | "feeling"; blur?: number; style: CSSProperties }) {
  /** Safe as-is in a url(#…) reference. */
  const id = `blur${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      viewBox={`${-room} ${-room} ${w + 2 * room} ${h + 2 * room}`}
      aria-hidden
      className="feeling-square absolute overflow-visible"
      style={{ left: -room, top: -room, width: w + 2 * room, height: h + 2 * room, ...style }}
    >
      {blur > 0 ? (
        <defs>
          <filter id={id} x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        </defs>
      ) : null}
      <path
        d={diamond}
        filter={blur > 0 ? `url(#${id})` : undefined}
        className={`fill-tile ${tone === "proof" ? "stroke-blue" : "stroke-muted-strong"}`}
        strokeWidth={1.25}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function FeelingPiles({ className = "" }: { className?: string }) {
  const { stepMs, dropMs } = useTuning("piles");
  /** Deposits made so far. */
  const [made, setMade] = useState(0);
  /** Whether the squares move on their transitions: off while a run resets, so they jump back. */
  const [live, setLive] = useState(false);

  const { ref, moving } = usePlayback<HTMLDivElement>(
    () => {
      setLive(false);
      setMade(0);
      let count = 0;
      let timer = 0;
      const next = () => {
        count += 1;
        setMade(count);
        if (count < deposits) timer = window.setTimeout(next, stepMs);
      };
      // Two frames: the reset paints without transitions before the first square comes in.
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          setLive(true);
          next();
        });
      });
      return () => {
        cancelAnimationFrame(frame);
        window.clearTimeout(timer);
      };
    },
    { threshold: 0.6, durationMs: deposits * stepMs + dropMs },
  );

  const shown = moving ? made : deposits;

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Two piles. Fleeting feelings: each new one buries the last, and only the latest few are left. Proof: one square for every deposit, kept, so the pile keeps growing."
      className={`feeling-piles flex items-end justify-between ${className}`}
      data-live={live}
      data-ready={moving}
      style={{ "--drop-ms": `${dropMs}ms` } as CSSProperties}
    >
      {/* The feelings: the newest on top; place 0 is the top of the pile, which stands on the bottom
          line and grows up to `kept` high. */}
      <div className="relative" style={{ width: w, height: h + (kept - 1) * step }}>
        {Array.from({ length: deposits }, (_, k) => {
          const place = shown - 1 - k;
          const waiting = place < 0;
          const gone = place >= kept;
          // How high the pile is now (or will be, when this one lands), and how far into its fade.
          const high = Math.min(waiting ? k + 1 : shown, kept);
          const fading = kept > 1 ? (high - 1) / (kept - 1) : 1;
          const look = fade[Math.min(Math.max(place, 0), kept - 1)];
          const top = (kept - high + Math.max(place, 0)) * step;
          return (
            <Square
              key={k}
              tone="feeling"
              blur={gone ? 2 : look.blur * fading}
              style={{
                translate: `0 ${waiting ? top - drop : gone ? kept * step : top}px`,
                opacity: waiting || gone ? 0 : 1 - (1 - look.opacity) * fading,
              }}
            />
          );
        })}
      </div>

      {/* The proof: every deposit stays; the first at the bottom. */}
      <div className="relative" style={{ width: w, height: h + (deposits - 1) * step }}>
        {Array.from({ length: deposits }, (_, k) => {
          const landed = k < shown;
          const at = (deposits - 1 - k) * step;
          return (
            <Square
              key={k}
              tone="proof"
              style={{ translate: `0 ${landed ? at : at - drop}px`, opacity: landed ? 1 : 0 }}
            />
          );
        })}
      </div>
    </div>
  );
}
