"use client";

import type { CSSProperties } from "react";
import { Reveal } from "./reveal";
import { useTuning } from "./tuning";

// The reframe: the question other apps ask, muted; a pause; then the one this one asks, and last
// "what you did" is marked like the page's other highlighted words — the box sweeping in from the
// left, the words turning blue (globals.css › .reframe-mark). Timings: tuning.ts › reframe (the
// pause before the second line; when the mark starts after that line does, and how long it sweeps).
// Without motion or script the mark is simply there.

export function Reframe() {
  const { pauseMs, markDelayMs, markMs } = useTuning("reframe");
  const mark = {
    "--mark-delay": `${pauseMs + markDelayMs}ms`,
    "--mark-ms": `${markMs}ms`,
  } as CSSProperties;

  return (
    // At the hero headline's size.
    <h2 className="text-display text-balance">
      <Reveal>
        <span className="block text-muted-strong">Other apps ask how your day was.</span>
      </Reveal>
      {/* A little air between the two questions. */}
      <Reveal delay={pauseMs} className="mt-[0.35em]">
        <span className="block">
          This one asks{" "}
          <span className="reframe-mark relative isolate inline-block" style={mark}>
            <span className="reframe-word">what you did</span>
            <span
              aria-hidden
              className="reframe-box absolute -inset-x-[0.12em] top-1/2 -z-10 h-[0.92em] -translate-y-[46%] rounded-tile bg-blue-tint"
            />
          </span>{" "}
          with it.
        </span>
      </Reveal>
    </h2>
  );
}
