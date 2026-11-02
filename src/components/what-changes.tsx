"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "./intro";
import { ProgressiveBlur } from "./progressive-blur";
import { Highlight } from "./ui";

// What changes: three pairs, before and with Cordo — and, the first time they come into view, the
// page's argument played once. Pair by pair, the "before" line appears and then a progressive blur
// fades in over it, left to right — the end of the line dissolving while its start stays sharp, the
// way the problem section's week fades from memory — while its "with Cordo" line comes up and
// stays, and the difference in it is marked: a Three short prompts highlight sweeps in behind it
// from the left; the 249 counts up like the Total deposits card. Reduce Motion and no JavaScript see the finished pairs, both sides readable
// (globals.css, .what-changes).

/** Each "with Cordo" line: the words before its highlight, the highlight (a number counts up), after. */
const pairs = [
  { before: "One hard day rewrites the whole week.", lead: "One hard day sits next to ", mark: [249, " things you did"], trail: "." },
  { before: "Monday’s win is gone by Friday.", lead: "Monday’s win is ", mark: ["still there"], trail: " months later." },
  { before: "You walk into the big moment on a feeling.", lead: "You walk in ", mark: ["knowing"], trail: " what you’ve already done." },
] as const;

/** Between one pair's start and the next's. */
const staggerMs = 450;
/** When, within a pair, the "with Cordo" line appears (its highlight sweeps in 300ms later). */
const afterMs = 1200;
const countMs = 900;
/** The count runs up the last stretch, so the number stays three digits wide. */
const countFrom = 200;

const lineClass = "text-[clamp(1.125rem,1rem+0.45vw,1.375rem)] leading-[1.25] tracking-[-0.02em] text-balance";

export function WhatChanges() {
  const [started, setStarted] = useState(false);
  const root = useRef<HTMLDivElement>(null);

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
  }, []);

  return (
    <div ref={root} className="what-changes grid w-full max-w-[1000px] gap-2 md:grid-cols-2" data-started={started}>
      <p className="pb-2 text-sm text-muted-strong max-md:hidden">Before</p>
      <p className="pb-2 text-sm text-blue max-md:hidden">With Cordo</p>
      {pairs.map(({ before, lead, mark, trail }, i) => (
        // On a phone each pair stacks, before above after, with its own labels.
        <div
          key={before}
          className="contents max-md:mb-4 max-md:flex max-md:flex-col max-md:gap-2"
          style={{ "--wc-delay": `${i * staggerMs}ms`, "--blur-delay": `${i * staggerMs + 900}ms` } as CSSProperties}
        >
          <div className="relative isolate flex min-h-[136px] flex-col items-center justify-center gap-2 overflow-hidden rounded-tile border border-hairline px-8 py-6 md:px-10">
            <span className="text-xs text-muted-strong md:hidden">Before</span>
            <p className={`wc-before ${lineClass} text-muted-strong`}>{before}</p>
            <ProgressiveBlur />
          </div>
          {/* A solid light tile, no outline — set against the outlined before tile. */}
          <div className="flex min-h-[136px] flex-col items-center justify-center gap-2 rounded-tile bg-tile px-8 py-6 md:px-10">
            <span className="wc-after text-xs text-blue md:hidden">With Cordo</span>
            <p className={`wc-after ${lineClass}`}>
              {lead}
              <Highlight boxClassName="wc-mark origin-left">
                {mark.map((part, p) =>
                  typeof part === "number" ? (
                    <CountUp key={p} to={part} start={started} delay={i * staggerMs + afterMs} />
                  ) : (
                    part
                  ),
                )}
              </Highlight>
              {trail}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/** A number that counts up once, from `countFrom`, when `start` turns true (after `delay`). */
function CountUp({ to, start, delay }: { to: number; start: boolean; delay: number }) {
  const [value, setValue] = useState(to);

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
  }, [start, to, delay]);

  return <span className="tabular-nums">{value}</span>;
}
