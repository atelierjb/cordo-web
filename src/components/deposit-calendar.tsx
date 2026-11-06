"use client";

import { useState } from "react";
import { useTuning } from "./tuning";
import { usePlayback } from "./use-moving";

// All your deposits: a month of the app's Deposits calendar (ESP › EntriesCalendarView), simplified —
// seven columns of day tiles, Monday first. A day with a deposit is solid blue with a dot; an empty
// day is a quiet tile, not a gap (nothing here counts a streak); today is outlined in ink. The month
// is made up, near-full, ending on today. The first time it's in view, and again when its tile is
// hovered (use-moving.ts › usePlayback), it plays the month through: every day goes quiet, and
// "today" walks from the 1st to the 30th, a day every `dayMs` (tuning.ts › calendar), each banked
// day turning blue as it's reached. Reduce Motion and no JavaScript see the finished month.

/** Weekday the 1st falls on, Monday = 0: blank tiles before it. */
const leading = 4;
const days = 31;
const today = 30;
/** Days with nothing banked. */
const empty = new Set([1, 6, 11, 16, 21, 26, 31]);

export function DepositCalendar({ className = "" }: { className?: string }) {
  const { dayMs } = useTuning("calendar");
  /** The day the month has reached (0: not started). */
  const [reached, setReached] = useState(0);

  const { ref, moving } = usePlayback<HTMLDivElement>(
    () => {
      // Every day fades back to quiet first (the tiles' own transition), then the month plays.
      setReached(0);
      let day = 0;
      const next = () => {
        day += 1;
        setReached(day);
        if (day < today) timer = window.setTimeout(next, dayMs);
      };
      let timer = window.setTimeout(next, dayMs);
      return () => window.clearTimeout(timer);
    },
    { durationMs: (today + 1) * dayMs },
  );

  const shown = moving ? reached : today;
  const banked = days - empty.size - 1; // 31 is still to come

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`A month of deposits: ${banked} days with something banked, a few quiet ones in between.`}
      className={`deposit-calendar grid grid-cols-7 gap-1 ${className}`}
      data-ready={moving}
    >
      {Array.from({ length: leading }, (_, i) => (
        <span key={`blank-${i}`} aria-hidden />
      ))}
      {Array.from({ length: days }, (_, i) => {
        const day = i + 1;
        const on = !empty.has(day) && day <= shown;
        return (
          <span
            key={day}
            aria-hidden
            className={`flex aspect-square flex-col justify-between rounded-[3px] p-1.5 text-[10px] leading-none transition-[background-color,color,box-shadow] duration-300 ease-out motion-reduce:transition-none sm:text-[11px] ${
              on ? "bg-blue text-white" : "bg-bg text-muted-strong"
            } ${day === shown ? "ring-1 ring-ink ring-inset" : ""}`}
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
