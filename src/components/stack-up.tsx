"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "./intro";
import { useOnReplay, useTuning } from "./tuning";

// No streaks, shown: a stack of flat isometric squares — blue outlines filled with the tile's colour, so
// each hides the lines of the ones beneath — one dropping on for each banked day. On a
// missed day a dashed outline shows where the next would go and fades — nothing lands and nothing
// comes off; the stack keeps its height. It plays once, the first time it's in view, and stays built
// (starting over from nothing would be a reset). Timings: tuning.ts › stackUp; CSS: globals.css
// (.stack-up). Reduce Motion and no JavaScript see the finished stack.

/** Nine days: 1 banked (a square drops on), 0 missed (an outline shows and fades). */
const days = [1, 1, 0, 1, 1, 0, 1, 1, 1];
const slabs = days.filter(Boolean).length;

/** Each square, seen from above at an angle, is a 2:1 diamond `w` wide; each sits `step` above the last. */
const w = 120;
const h = w / 2;
const step = 14;
const cx = w / 2;
/** Room for half the outline at the edges, so the stack is trimmed to its ink. */
const edge = 1;
/** The whole stack: the top square's top corner to the bottom one's lowest. */
const height = h + (slabs - 1) * step + 2 * edge;
/** The centre of square `k` (0: the bottom one). */
const centreY = (k: number) => height - edge - h / 2 - k * step;

const square = (y: number) => `${cx},${y - h / 2} ${cx + w / 2 - edge},${y} ${cx},${y + h / 2} ${cx - w / 2 + edge},${y}`;

/** Each day in order: a slab (and which) or an outline (and where), and when it plays. */
const timeline = days.reduce<{ kind: "slab" | "ghost"; slot: number; day: number }[]>((acc, banked, day) => {
  const placed = acc.filter((e) => e.kind === "slab").length;
  return [...acc, { kind: banked ? "slab" : "ghost", slot: placed, day }];
}, []);

export function StackUp({ className = "" }: { className?: string }) {
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const root = useRef<SVGSVGElement>(null);
  const { stepMs, dropMs } = useTuning("stackUp");

  useOnReplay(() => {
    setStarted(false);
    setRound((r) => r + 1);
  });

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setStarted(true);
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [round]);

  return (
    <svg
      ref={root}
      viewBox={`0 0 ${w} ${height}`}
      role="img"
      aria-label="Deposits stacking up, one for each banked day. On a missed day nothing is added, and nothing is taken away."
      className={`stack-up overflow-visible ${className}`}
      data-started={started}
      style={{ "--drop-ms": `${dropMs}ms`, "--step-ms": `${stepMs}ms` } as CSSProperties}
    >
      {timeline.map(({ kind, slot, day }) => {
        const y = centreY(slot);
        const at = { "--at": `${day * stepMs}ms` } as CSSProperties;
        return kind === "slab" ? (
          <polygon
            key={day}
            points={square(y)}
            className="slab fill-tile stroke-blue"
            strokeWidth={1.25}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={at}
          />
        ) : (
          <polygon
            key={day}
            points={square(y)}
            className="ghost fill-none stroke-muted-strong"
            strokeWidth={1.25}
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
            style={at}
          />
        );
      })}
    </svg>
  );
}
