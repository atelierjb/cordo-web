"use client";

import { useState, useSyncExternalStore } from "react";
import { useTuning } from "./tuning";
import { usePlayback } from "./use-moving";

// All your deposits: a month of the app's Deposits calendar (ESP › EntriesCalendarView), simplified —
// seven columns of day tiles, Monday first. A day with a deposit is solid blue with a dot; an empty
// day is a quiet tile, not a gap (nothing here counts a streak); today is outlined in ink. The month
// is made up, near-full, ending on today. The first time it's in view, and again when its tile is
// hovered (use-moving.ts › usePlayback), it plays the month through: every day goes quiet, and
// "today" walks from the 1st to the 30th, a day every `dayMs` (tuning.ts › calendar), each banked
// day turning blue as it's reached. Reduce Motion and no JavaScript see the finished month.
//
// `wide` (a double-width tile, from lg): the same month, the tiles at about the same size and the
// same gap, filling the width — two rows of 16 (the 1st to the 16th, the 17th to the 31st), without
// the weekday offset. There the walk runs on to the month's end, and then the next month appears
// underneath it and plays through to today (its 27th). The first month starts at the bottom of the
// tile; the next one opens up the room under it as it rises in, lifting the first. Reduce Motion and
// no JavaScript see both, the second up to today.

type Month = { leading: number; days: number; today: number; empty: Set<number> };
/** This month in a portrait tile; last month on a wide one. */
const first: Month = { leading: 4, days: 31, today: 30, empty: new Set([1, 6, 11, 16, 21, 26, 31]) };
/** The month after it (wide only), under way. */
const next: Month = { leading: 0, days: 30, today: 27, empty: new Set([3, 8, 14, 19, 24]) };

/** Whether the wide layout is showing (lg, 64rem): the tile is wide there and only there. */
const wideQuery = "(min-width: 64rem)";
const subscribeWide = (onChange: () => void) => {
  const list = window.matchMedia(wideQuery);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};

/**
 * A month's tiles. `shown`: the day it has reached (banked days up to it are blue); `current`: the
 * day outlined as today (0: none); `ringClass` overrides how that outline shows.
 */
function MonthGrid({
  month,
  shown,
  current,
  wide,
  ringClass = "ring-1 ring-ink ring-inset",
  className = "",
  label,
  ready,
}: {
  month: Month;
  shown: number;
  current: number;
  wide: boolean;
  ringClass?: string;
  className?: string;
  label: string;
  ready: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`deposit-calendar grid grid-cols-7 gap-1 ${wide ? "lg:grid-cols-16" : ""} ${className}`}
      data-ready={ready}
    >
      {Array.from({ length: month.leading }, (_, i) => (
        <span key={`blank-${i}`} aria-hidden className={wide ? "lg:hidden" : ""} />
      ))}
      {Array.from({ length: month.days }, (_, i) => {
        const day = i + 1;
        const on = !month.empty.has(day) && day <= shown;
        return (
          <span
            key={day}
            aria-hidden
            className={`flex aspect-square flex-col justify-between rounded-[3px] p-1.5 text-[10px] leading-none transition-[background-color,color,box-shadow] duration-300 ease-out motion-reduce:transition-none sm:text-[11px] ${
              on ? "bg-blue text-white" : "bg-bg text-muted-strong"
            } ${day === current ? ringClass : ""}`}
          >
            {day}
            <span
              className={`size-1 rounded-full bg-white transition-opacity duration-300 ease-out ${on ? "opacity-100" : "opacity-0"}`}
            />
          </span>
        );
      })}
    </div>
  );
}

const banked = (month: Month, upTo: number) =>
  Array.from({ length: upTo }, (_, i) => i + 1).filter((day) => !month.empty.has(day)).length;

export function DepositCalendar({ className = "", wide = false }: { className?: string; wide?: boolean }) {
  const { dayMs } = useTuning("calendar");
  /** Whether the two months play (a wide tile, at a width where it is wide). */
  const twoMonths = useSyncExternalStore(subscribeWide, () => wide && window.matchMedia(wideQuery).matches, () => false);
  /** How far the walk has got, a step a day: the first month's days, then (two months) the next's. */
  const [step, setStep] = useState(0);
  const steps = twoMonths ? first.days + next.today : first.today;

  const { ref, moving } = usePlayback<HTMLDivElement>(
    () => {
      // Every day fades back to quiet first (the tiles' own transition), then the walk plays.
      setStep(0);
      let reached = 0;
      const advance = () => {
        reached += 1;
        setStep(reached);
        if (reached < steps) timer = window.setTimeout(advance, dayMs);
      };
      let timer = window.setTimeout(advance, dayMs);
      return () => window.clearTimeout(timer);
    },
    { durationMs: (steps + 1) * dayMs },
  );

  // Where each month is. Still (Reduce Motion, no JavaScript): the first month at today, and from lg
  // the next month at its today too — the first month's outline hidden there, so only one day is today.
  const firstShown = moving ? Math.min(step, first.days) : first.today;
  const firstCurrent = moving ? (step <= first.days ? step : 0) : first.today;
  const nextShown = moving ? Math.max(0, step - first.days) : next.today;
  /** The next month is showing (from lg): once the first is done, or all along when it's still. */
  const nextIn = !moving || step > first.days;

  const month = (
    <MonthGrid
      month={first}
      shown={firstShown}
      current={firstCurrent}
      wide={wide}
      ringClass={wide && !moving ? "ring-1 ring-ink ring-inset lg:ring-0" : undefined}
      label={`A month of deposits: ${banked(first, first.today)} days with something banked, a few quiet ones in between.`}
      ready={moving}
    />
  );

  if (!wide) {
    return (
      <div ref={ref} className={className}>
        {month}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      {month}
      {/* The next month, from lg: no room until the first one ends; then its row opens (0fr → 1fr),
          lifting the first month, as it rises in. */}
      <div
        className="calendar-next hidden transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] lg:grid"
        style={{ gridTemplateRows: nextIn ? "1fr" : "0fr" }}
        data-ready={moving}
      >
        <div className="min-h-0 overflow-hidden">
          <MonthGrid
            month={next}
            shown={nextShown}
            current={moving ? nextShown : next.today}
            wide
            className={`deposit-calendar-next mt-3 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              nextIn ? "" : "translate-y-2 opacity-0"
            }`}
            label={`The next month, under way: ${banked(next, next.today)} days banked so far.`}
            ready={moving}
          />
        </div>
      </div>
    </div>
  );
}
