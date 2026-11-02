"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./intro";

// The problem section's visual: a week of good moments stacking up and fading. Each day arrives at
// the top; the ones before it are pushed back — down, smaller and fainter — so by Friday, Monday is
// barely there. The stack is drawn in perspective: each row back is 92% the size of the one before
// and sits a shorter step behind it, so the gaps close up toward the far end. It holds, fades and
// plays again while it's on screen. Reduce Motion (and no JavaScript) see the finished stack, still.

const days = [
  { day: "Mon", line: "Spoke up first in the standup." },
  { day: "Tue", line: "Held my read through the whole client call." },
  { day: "Wed", line: "Shipped the fix even though it was late." },
  { day: "Thu", line: "Asked for the feedback I was avoiding." },
  { day: "Fri", line: "Gave the talk I’d been dreading." },
];

const stepMs = 1100;
/** The whole stack fades out together before the week starts again — quick at first, then a soft
 *  tail (a strong ease-out). */
const fadeMs = 550;
/** After the last day, the fade starts so that it ends one step after Friday arrived: Monday comes
 *  in on the beat, so the loop has no break in its tempo. */
const holdMs = stepMs - fadeMs;
const fadeEase = "cubic-bezier(0.16, 1, 0.3, 1)";
/** How faint a day's words get at each depth (0 = the front)… */
const fade = [1, 0.5, 0.32, 0.2, 0.1];
/** …and how far its card has faded into the page, in % (the card stays opaque, so nothing behind it
 *  shows through — it fades by turning into the background colour, border and shadow going with it). */
const away = [0, 35, 60, 80, 92];

/** Perspective: each row back is `shrink` the size of the one in front… */
const shrink = 0.92;
/** …and each step back is `closeUp` of the one before (the first step is --row-step). */
const closeUp = 0.92;
// Every row keeps its words centred and its full size; the steps are tight, so the row in front
// covers part of each line behind it — a real stack, where the older days half-hide.
/** How many first-steps down a row at `depth` sits: 1 + closeUp + closeUp² + … */
const offset = (depth: number) => (1 - closeUp ** depth) / (1 - closeUp);
const deepest = days.length - 1;
/** The stack's height when full: the deepest row's offset plus its (shrunken) height. */
const stackHeight = `calc(${offset(deepest).toFixed(4)} * var(--row-step) + ${(shrink ** deepest).toFixed(4)} * var(--row-h))`;

const noSubscribe = () => () => {};

export function FadingWeek() {
  const reduceMotion = useSyncExternalStore(noSubscribe, prefersReducedMotion, () => false);
  const [shown, setShown] = useState(days.length);
  const [started, setStarted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [running, setRunning] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  /** The count the timers last set (kept outside render so the loop can resume where it was). */
  const shownRef = useRef(days.length);
  const startedRef = useRef(false);

  // Run only while on screen and the tab is visible; the first time, start from an empty week.
  useEffect(() => {
    const el = root.current;
    if (!el || reduceMotion) return;
    let onScreen = false;
    const update = () => setRunning(onScreen && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen && !startedRef.current) {
          startedRef.current = true;
          setStarted(true);
          shownRef.current = 0;
          setShown(0);
        }
        update();
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [reduceMotion]);

  // The loop: add a day every step; after the last, hold, fade out and start again.
  useEffect(() => {
    if (!running || reduceMotion) return;
    let n = shownRef.current;
    let timer = 0;
    const next = () => {
      if (n < days.length) {
        n += 1;
        shownRef.current = n;
        setShown(n);
        timer = window.setTimeout(next, n === days.length ? holdMs : stepMs);
        return;
      }
      setLeaving(true);
      timer = window.setTimeout(() => {
        n = 0;
        shownRef.current = 0;
        setShown(0);
        setLeaving(false);
        // One frame with no days, so Monday mounts afresh and drops in, rather than sliding up from
        // where it sat at the back of the old week.
        timer = window.setTimeout(next, 50);
      }, fadeMs);
    };
    timer = window.setTimeout(next, n === 0 ? 250 : stepMs);
    return () => window.clearTimeout(timer);
  }, [running, reduceMotion]);

  const count = reduceMotion ? days.length : shown;

  return (
    <div
      ref={root}
      className="fading-week relative mx-auto w-full max-w-[600px] [--row-h:84px] [--row-step:45px] sm:[--row-h:76px] sm:[--row-step:42px]"
      // The fade-out is on the stack, not the rows: each row's entrance animation holds its own
      // opacity, which would turn a row-level fade into an instant cut.
      style={{ height: stackHeight, opacity: leaving ? 0 : 1, transition: `opacity ${fadeMs}ms ${fadeEase}` }}
      data-started={started || reduceMotion}
      aria-label="A week of things you did, fading from memory"
      role="img"
    >
      {days.slice(0, count).map(({ day, line }, i) => {
        const depth = count - 1 - i;
        return (
          <div
            key={day}
            className="fading-week-row absolute inset-x-0 top-0 flex h-[var(--row-h)] items-center justify-between gap-4 rounded-tile border px-5 sm:px-6"
            style={{
              backgroundColor: `color-mix(in srgb, var(--color-bg) ${away[depth]}%, var(--color-tile))`,
              borderColor: `color-mix(in srgb, var(--color-hairline) ${100 - away[depth]}%, transparent)`,
              boxShadow: depth === 0 ? "0 1px 2px rgba(22, 26, 34, 0.04)" : "none",
              zIndex: days.length - depth,
              translate: `0 calc(${offset(depth).toFixed(4)} * var(--row-step))`,
              scale: `${(shrink ** depth).toFixed(4)}`,
            }}
          >
            <span
              // The front day may take two lines on a phone; the ones behind show one, trailing off.
              className={`fading-week-words text-[16px] leading-snug tracking-[-0.02em] sm:line-clamp-1 sm:text-[19px] ${
                depth === 0 ? "line-clamp-2" : "line-clamp-1"
              }`}
              style={{ opacity: fade[depth] }}
            >
              {line}
            </span>
            <span
              className="fading-week-words shrink-0 rounded-tile bg-hairline px-2.5 py-1.5 text-[13px] text-muted-strong"
              style={{ opacity: fade[depth] }}
            >
              {day}
            </span>
          </div>
        );
      })}
    </div>
  );
}
