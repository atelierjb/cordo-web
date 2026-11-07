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
//
// `wide` (a double-width tile, from lg): the same month at about one and a half times the size, in
// rows of eleven, without the weekday offset: three rows that fill the width.

const month = { leading: 4, days: 31, today: 30, empty: new Set([1, 6, 11, 16, 21, 26, 31]) };
const banked = Array.from({ length: month.today }, (_, i) => i + 1).filter((day) => !month.empty.has(day)).length;

export function DepositCalendar({ className = "", wide = false }: { className?: string; wide?: boolean }) {
  const { dayMs } = useTuning("calendar");
  /** How far the walk has got: the day it has reached. */
  const [step, setStep] = useState(0);

  const { ref, moving } = usePlayback<HTMLDivElement>(
    () => {
      // Every day fades back to quiet first (the tiles' own transition), then the walk plays.
      setStep(0);
      let reached = 0;
      const advance = () => {
        reached += 1;
        setStep(reached);
        if (reached < month.today) timer = window.setTimeout(advance, dayMs);
      };
      let timer = window.setTimeout(advance, dayMs);
      return () => window.clearTimeout(timer);
    },
    { durationMs: (month.today + 1) * dayMs },
  );

  /** The day reached; still (Reduce Motion, no JavaScript), today. */
  const shown = moving ? step : month.today;

  return (
    <div ref={ref} className={className}>
      <div
        role="img"
        aria-label={`A month of deposits: ${banked} days with something banked, a few quiet ones in between.`}
        className={`deposit-calendar grid grid-cols-7 gap-1 ${wide ? "lg:grid-cols-11 lg:gap-1.5" : ""}`}
        data-ready={moving}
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
                wide ? "lg:rounded-[4px] lg:p-2 lg:text-[13px]" : ""
              } ${on ? "bg-blue text-white" : "bg-bg text-muted-strong"} ${
                day === shown ? `ring-1 ring-ink ring-inset ${wide ? "lg:ring-[1.5px]" : ""}` : ""
              }`}
            >
              {day}
              <span
                className={`size-1 rounded-full bg-white transition-opacity duration-300 ease-out ${
                  wide ? "lg:size-1.5" : ""
                } ${on ? "opacity-100" : "opacity-0"}`}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
}
