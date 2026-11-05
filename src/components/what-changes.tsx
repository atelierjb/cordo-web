"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
import { PageDots } from "./page-dots";
import { ProgressiveBlur } from "./progressive-blur";
import { useOnReplay, useTuning } from "./tuning";
import { Highlight } from "./ui";

// What changes: three cards, each a before line over its with-Cordo line — shown one at a time, in one
// spot, each playing the page's argument as it comes up: the "before" line appears and a progressive
// blur fades in over it, left to right — its end dissolving while its start stays sharp, the way the
// problem section's week fades from memory — then the "with Cordo" line comes in beneath it and stays,
// and its difference is marked: a Three short prompts highlight sweeps in behind it from the left; the
// 249 counts up like the Total deposits card. Then the next card crossfades in. It moves on by itself
// while it's on screen; the dots (or a click on the card) pick one. Reduce Motion and no JavaScript see
// the three finished cards as a list, both lines readable (globals.css, .what-changes).

/** Each "with Cordo" line: the words before its highlight, the highlight (a number counts up), after. */
const pairs = [
  { before: "One hard day rewrites the whole week.", lead: "One hard day sits next to ", mark: [249, " things you did"], trail: "." },
  { before: "Monday’s win is gone by Friday.", lead: "Monday’s win is ", mark: ["still there"], trail: " months later." },
  { before: "You walk into the big moment on a feeling.", lead: "You walk in ", mark: ["knowing"], trail: " what you’ve already done." },
] as const;

// The timings are in tuning.ts › whatChanges: a card every `cycleMs`; within a card, the blur starts at
// `blurAtMs`, the "with Cordo" line appears at `afterAtMs`, once the before line has started to blur,
// and its highlight sweeps in at `markAtMs`.

/** The count runs up the last stretch, so the number stays three digits wide. */
const countFrom = 200;

const lineClass = "text-[clamp(1.125rem,1rem+0.45vw,1.375rem)] leading-[1.25] tracking-[-0.02em] text-balance";

const motionQuery = "(prefers-reduced-motion: no-preference)";
const subscribeMotion = (onChange: () => void) => {
  const list = window.matchMedia(motionQuery);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};

export function WhatChanges() {
  /** One at a time needs motion; without it (and on the server) the three show as a list. */
  const cycling = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const [active, setActive] = useState(0);
  /** Has it come into view yet (the first card waits for that to play)… */
  const [started, setStarted] = useState(false);
  /** …and is it on screen now (it only moves on while it is). */
  const [onScreen, setOnScreen] = useState(false);
  /** The cards that have played, so one that has keeps its finished look as it fades out. */
  const [played, setPlayed] = useState<ReadonlySet<number>>(() => new Set());
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const t = useTuning("whatChanges");
  const { durationMs: blurMs } = useTuning("blur").whatChanges;

  useOnReplay(() => {
    setStarted(false);
    setActive(0);
    setPlayed(new Set());
    // Back on the next frame, so the first card's animations start over.
    requestAnimationFrame(() => setStarted(onScreen));
  });

  useEffect(() => {
    const el = root.current;
    if (!el || !cycling) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setOnScreen(entry.isIntersecting);
        if (entry.isIntersecting) setStarted(true);
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cycling]);

  /** Shows card `to`; the one leaving keeps its finished look. */
  const go = (to: number) => {
    setPlayed((done) => new Set(done).add(active));
    setActive(to);
  };

  // Restarts on every change, so a card picked by hand gets its full turn too.
  useEffect(() => {
    if (!cycling || !started || !onScreen) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setPlayed((done) => new Set(done).add(active));
      setActive((active + 1) % pairs.length);
    }, t.cycleMs);
    return () => window.clearInterval(timer);
  }, [cycling, started, onScreen, active, t.cycleMs]);

  function onDotKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const to = (active + step + pairs.length) % pairs.length;
    go(to);
    document.getElementById(`${id}-dot-${to}`)?.focus();
  }

  /** "true" while a card plays, "false" before it ever has, "done" once it has (it keeps that look). */
  const stateOf = (i: number) => (!cycling ? "done" : started && i === active ? "true" : played.has(i) ? "done" : "false");

  return (
    <div
      ref={root}
      className="what-changes flex w-full max-w-[720px] flex-col items-center"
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
      {/* One spot for all three while it cycles (the tallest sets its height); a list otherwise. */}
      <div id={`${id}-cards`} className={`grid w-full ${cycling ? "[grid-template-areas:'card']" : "gap-2"}`}>
        {pairs.map(({ before, lead, mark, trail }, i) => {
          const hidden = cycling && i !== active;
          return (
            // The before line, then the with-Cordo line beneath it.
            <div
              key={before}
              className={`wc-card flex flex-col items-start justify-center gap-2 rounded-tile bg-tile px-6 py-6 text-left transition-opacity duration-300 ease-out sm:items-center sm:px-8 sm:py-7 sm:text-center ${
                cycling ? `cursor-pointer [grid-area:card] ${hidden ? "pointer-events-none opacity-0" : ""}` : ""
              }`}
              data-started={stateOf(i)}
              aria-hidden={hidden || undefined}
              onClick={() => cycling && go((i + 1) % pairs.length)}
              style={{ "--wc-delay": "0ms", "--blur-delay": `${t.blurAtMs}ms` } as CSSProperties}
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
                      <CountUp key={p} to={part} start={stateOf(i) === "true"} delay={t.afterAtMs} />
                    ) : (
                      part
                    ),
                  )}
                </Highlight>
                {trail}
              </p>
            </div>
          );
        })}
      </div>
      {cycling ? (
        <PageDots
          className="mt-4"
          count={pairs.length}
          active={active}
          label="What changes"
          dotId={(i) => `${id}-dot-${i}`}
          dotLabel={(i) => pairs[i].before}
          controls={`${id}-cards`}
          onSelect={go}
          onKeyDown={onDotKeyDown}
        />
      ) : null}
    </div>
  );
}

/** A number that counts up from `countFrom` each time `start` turns true (after `delay`). */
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
