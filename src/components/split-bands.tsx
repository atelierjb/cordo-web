"use client";

import { useEffect, useState } from "react";
import { useTuning } from "./tuning";
import { usePlayback } from "./use-moving";

// Your progress, area by area: the app's Split overview (ESP › OverviewView, "Split") in the site's colours —
// every focus area as a band, the tile's own colour with a blue outline, stacked smallest to biggest, each as tall as
// its share of what's banked. The first time it's in view, and again when its tile is hovered
// (use-moving.ts › usePlayback), the bands rise from equal strips to their shares, all together, and
// the percentages count up with them: the strips hold a moment, so the equal start is seen, then
// every band grows on one ease-in-out (a stagger can start the lower ones first, as the app does).
// Timings: tuning.ts › split. Reduce Motion and no JavaScript see the finished split.

/** Top to bottom: the smallest share first. */
const shares = [
  { name: "Craft", percent: 16 },
  { name: "Patience", percent: 21 },
  { name: "Courage", percent: 27 },
  { name: "Composure", percent: 36 },
];
/** A band before it rises (and the least any band is): room for its line of type, which is the
 *  calendar's day-number size (deposit-calendar.tsx). */
const strip = 28;
/** Between bands, as the app's tile gap. */
const gap = 4;

/** Even growth from the strips: an ease-in-out (cubic), so no band leaps ahead at the start. */
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function SplitBands({ className = "" }: { className?: string }) {
  const { riseMs, staggerMs, holdMs } = useTuning("split");
  /** The clock: 0 before it starts, 1 once every band has risen. */
  const [progress, setProgress] = useState(0);
  const [height, setHeight] = useState(0);
  /** The rise, after the strips have held for `holdMs`. */
  const total = riseMs + staggerMs * (shares.length - 1);

  const { ref, moving } = usePlayback<HTMLDivElement>(
    () => {
      setProgress(0);
      const start = performance.now() + holdMs;
      let frame = 0;
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / total));
        setProgress(t);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    },
    { durationMs: holdMs + total },
  );

  // The bands share the box's height; measured, so it can follow the tile.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const resize = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    resize.observe(el);
    return () => resize.disconnect();
  }, [ref]);

  const clock = moving ? progress : 1;
  const usable = Math.max(0, height - gap * (shares.length - 1));

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`Your progress split by focus area: ${shares.map((s) => `${s.name} ${s.percent}%`).join(", ")}.`}
      className={`split-bands flex flex-col justify-end gap-1 ${className}`}
      data-ready={moving}
    >
      {shares.map(({ name, percent }, index) => {
        // The bottom band rises first; each one above starts a stagger later.
        const fromBottom = shares.length - 1 - index;
        const rise = easeInOutCubic(Math.min(1, Math.max(0, (clock * total - staggerMs * fromBottom) / riseMs)));
        const target = Math.max(strip, (usable * percent) / 100);
        return (
          <div
            key={name}
            aria-hidden
            className="flex shrink-0 items-start justify-between overflow-hidden rounded-tile border border-blue bg-tile px-3 py-2 text-[10px] leading-[12px] sm:text-[11px]"
            style={{ height: height ? strip + (target - strip) * rise : undefined, flexGrow: height ? 0 : percent }}
          >
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-blue" />
              {name}
            </span>
            <span className="split-percent tabular-nums">{Math.round(percent * rise)}%</span>
          </div>
        );
      })}
    </div>
  );
}
