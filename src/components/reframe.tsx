"use client";

import { useRef, type CSSProperties } from "react";
import { fillLines, useScrollFill } from "./scroll-fill";
import { useTuning } from "./tuning";
import { markRange, type LandingContent } from "@/content/landing";

// The reframe: the question other apps ask, muted; then the one this one asks, with "what you did"
// marked like the page's other highlighted words. Its words fill in with the scroll (scroll-fill.tsx);
// once every word is in, "what you did" is marked — the box sweeps in from the left and the words turn
// blue — and unmarked if you scroll back (globals.css › .reframe-mark; tuning.ts › reframe). Without
// motion or script the words are in, and marked.

/** The mark comes at this much of the fill (all but there: a heading that stops a pixel short of the
 *  end still gets it), and goes again below `UNMARK_BELOW` — a little further back, so it doesn't
 *  flicker at the edge. */
const MARK_AT = 0.99;
const UNMARK_BELOW = 0.95;

export function Reframe({ theirs, ours, mark }: LandingContent["reframe"]) {
  /** The marked words' place in the line (defineLanding has checked they're there). */
  const [from, to] = markRange(ours, mark) ?? [0, 0];
  const tuning = useTuning("reframe");
  const heading = useRef<HTMLHeadingElement>(null);
  const marked = useRef(false);

  useScrollFill(heading, tuning, (p) => {
    if (!marked.current && p >= MARK_AT) marked.current = true;
    else if (marked.current && p < UNMARK_BELOW) marked.current = false;
    heading.current?.toggleAttribute("data-marked", marked.current);
  });

  const { nodes, style } = fillLines(
    [
      { words: theirs.split(" "), muted: true },
      {
        words: ours.split(" "),
        // A little air between the two questions.
        className: "mt-[0.35em]",
        wrap: {
          from,
          to,
          render: (words) => (
            <span className="reframe-mark relative isolate inline-block">
              <span className="reframe-word">{words}</span>
              <span
                aria-hidden
                className="reframe-box absolute -inset-x-[0.12em] top-1/2 -z-10 h-[0.92em] -translate-y-[46%] rounded-tile bg-blue-tint"
              />
            </span>
          ),
        },
      },
    ],
    tuning,
  );

  return (
    // At the hero headline's size.
    <h2
      ref={heading}
      className="reframe text-display text-balance"
      style={{ ...style, "--mark-ms": `${tuning.markMs}ms` } as CSSProperties}
    >
      {nodes}
    </h2>
  );
}
