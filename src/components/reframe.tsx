"use client";

import type { CSSProperties } from "react";
import { Reveal } from "./reveal";
import { useTuning } from "./tuning";

// The reframe: the question other apps ask, muted; then the one this one asks, with "what you did"
// marked like the page's other highlighted words. It comes in as one, every word a faint grey, and
// then the words fill in to their colour one by one — a word every `wordMs`, from `startMs`, with a
// `pauseMs` breath between the two questions. Once the last word is in, "what you did" is marked: the
// box sweeps in from the left and the words turn blue (globals.css › .reframe-fill, .reframe-mark).
// Timings: tuning.ts › reframe. Without motion or script the words are simply in, and marked.

const first = "Other apps ask how your day was.".split(" ");
const second = { before: ["This", "one", "asks"], marked: ["what", "you", "did"], after: ["with", "it."] };

/** The muted grey's opacity (globals.css › --color-muted): line one fades from `faint / muted`, so
 *  both lines start at the same grey. */
const MUTED = 0.4;

export function Reframe() {
  const { startMs, wordMs, pauseMs, fillMs, faint, markDelayMs, markMs } = useTuning("reframe");

  /** When word `i` (counting across both lines) fills in. */
  const at = (i: number) => startMs + i * wordMs + (i >= first.length ? pauseMs : 0);
  const total = first.length + second.before.length + second.marked.length + second.after.length;

  let index = 0;
  const words = (list: string[]) =>
    list.map((word, i) => {
      const delay = at(index++);
      return (
        <span key={word + i}>
          {i > 0 && " "}
          <span className="reframe-fill" style={{ "--fill-delay": `${delay}ms` } as CSSProperties}>
            {word}
          </span>
        </span>
      );
    });

  const style = {
    "--fill-ms": `${fillMs}ms`,
    "--mark-delay": `${at(total - 1) + markDelayMs}ms`,
    "--mark-ms": `${markMs}ms`,
  } as CSSProperties;

  return (
    <Reveal>
      {/* At the hero headline's size. */}
      <h2 className="text-display text-balance" style={style}>
        <span className="block text-muted" style={{ "--fill-from": Math.min(1, faint / MUTED) } as CSSProperties}>
          {words(first)}
        </span>
        {/* A little air between the two questions. */}
        <span className="mt-[0.35em] block" style={{ "--fill-from": faint } as CSSProperties}>
          {words(second.before)}{" "}
          <span className="reframe-mark relative isolate inline-block">
            <span className="reframe-word">{words(second.marked)}</span>
            <span
              aria-hidden
              className="reframe-box absolute -inset-x-[0.12em] top-1/2 -z-10 h-[0.92em] -translate-y-[46%] rounded-tile bg-blue-tint"
            />
          </span>{" "}
          {words(second.after)}
        </span>
      </h2>
    </Reveal>
  );
}
