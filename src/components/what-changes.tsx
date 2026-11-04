"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "./intro";
import { ProgressiveBlur } from "./progressive-blur";
import { useOnReplay, useTuning } from "./tuning";
import { Highlight } from "./ui";

// What changes: a list of three cards, each a before line over its with-Cordo line — and, the first time they
// come into view, the page's argument played once. Card by card, the "before" line appears and a
// progressive blur fades in over it, left to right — its end dissolving while its start stays sharp,
// the way the problem section's week fades from memory — then the "with Cordo" line comes in beneath
// it and stays, and its difference is marked: a Three short prompts highlight sweeps in behind it
// from the left; the 249 counts up like the Total deposits card. Reduce Motion and no JavaScript see
// the finished cards, both lines readable (globals.css, .what-changes).

/** Each "with Cordo" line: the words before its highlight, the highlight (a number counts up), after. */
const pairs = [
  { before: "One hard day rewrites the whole week.", lead: "One hard day sits next to ", mark: [249, " things you did"], trail: "." },
  { before: "Monday’s win is gone by Friday.", lead: "Monday’s win is ", mark: ["still there"], trail: " months later." },
  { before: "You walk into the big moment on a feeling.", lead: "You walk in ", mark: ["knowing"], trail: " what you’ve already done." },
] as const;

// The timings are in tuning.ts › whatChanges: `staggerMs` between one card's start and the next's;
// within a card, the blur starts at `blurAtMs`, the "with Cordo" line appears at `afterAtMs`, once
// the before line has started to blur, and its highlight sweeps in at `markAtMs`.

/** The count runs up the last stretch, so the number stays three digits wide. */
const countFrom = 200;

const lineClass = "text-[clamp(1.125rem,1rem+0.45vw,1.375rem)] leading-[1.25] tracking-[-0.02em] text-balance";

export function WhatChanges() {
  const [started, setStarted] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const t = useTuning("whatChanges");
  const { durationMs: blurMs } = useTuning("blur");
  /** Bumped by the panel's Replay, to wait for the cards to come into view again. */
  const [round, setRound] = useState(0);
  useOnReplay("whatChanges", () => {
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
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [round]);

  return (
    <div
      ref={root}
      className="what-changes flex w-full max-w-[720px] flex-col gap-2"
      data-started={started}
      style={
        {
          "--wc-before-ms": `${t.beforeMs}ms`,
          "--wc-after-at": `${t.afterAtMs}ms`,
          "--wc-after-ms": `${t.afterMs}ms`,
          "--wc-mark-at": `${t.markAtMs}ms`,
          "--wc-mark-ms": `${t.markMs}ms`,
          "--blur-ms": `${blurMs}ms`,
        } as CSSProperties
      }
    >
      {pairs.map(({ before, lead, mark, trail }, i) => (
        // One card per pair, as a list: the before line, then the with-Cordo line beneath it.
        <div
          key={before}
          className="flex flex-col items-start gap-2 rounded-tile bg-tile px-6 py-6 text-left sm:items-center sm:px-8 sm:py-7 sm:text-center"
          style={
            {
              "--wc-delay": `${i * t.staggerMs}ms`,
              "--blur-delay": `${i * t.staggerMs + t.blurAtMs}ms`,
            } as CSSProperties
          }
        >
          <p className={`${lineClass} text-muted-strong`}>
            {/* The blur hugs the line (with room for the blurred ink), so it dissolves the line's end.
                Only the words fade in: a fading parent would be the blur's backdrop root. */}
            <span className="progressive-blur-line relative -mx-[0.5em] -my-[0.3em] inline-block px-[0.5em] py-[0.3em]">
              <span className="wc-before inline-block">{before}</span>
              <ProgressiveBlur />
            </span>
          </p>
          <p className={`wc-after ${lineClass}`}>
            {lead}
            <Highlight boxClassName="wc-mark origin-left">
              {mark.map((part, p) =>
                typeof part === "number" ? (
                  <CountUp key={p} to={part} start={started} delay={i * t.staggerMs + t.afterAtMs} />
                ) : (
                  part
                ),
              )}
            </Highlight>
            {trail}
          </p>
        </div>
      ))}
    </div>
  );
}

/** A number that counts up once, from `countFrom`, when `start` turns true (after `delay`). */
function CountUp({ to, start, delay }: { to: number; start: boolean; delay: number }) {
  const [value, setValue] = useState(to);
  const { countMs } = useTuning("whatChanges");

  useEffect(() => {
    if (!start) return;
    let frame = 0;
    const timer = window.setTimeout(() => {
      const begin = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - begin) / countMs);
        const eased = 1 - (1 - t) ** 3;
        setValue(Math.round(countFrom + (to - countFrom) * eased));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [start, to, delay, countMs]);

  return <span className="tabular-nums">{value}</span>;
}
