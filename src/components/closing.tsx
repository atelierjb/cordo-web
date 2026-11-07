"use client";

import { useRef } from "react";
import { fillLines, useScrollFill } from "./scroll-fill";
import { useTuning } from "./tuning";

// The closing lines, after Why it works and before the footer: what inCordo isn't, muted, then what it
// is. Like the reframe, the words fill in with the scroll (scroll-fill.tsx; tuning.ts › closing) — and
// over the same stretch the page's ground turns to night (hero-backdrop.tsx, tuning.ts › night,
// measured from this heading: it's marked data-night), its type switching from ink to light midway
// (globals.css › .night-fade), so the footer carries straight on.

export function Closing() {
  const tuning = useTuning("closing");
  const heading = useRef<HTMLHeadingElement>(null);
  useScrollFill(heading, tuning);

  const { nodes, style } = fillLines(
    [
      { words: "This is not pep talk.".split(" "), muted: true },
      { words: "This is not a journal.".split(" "), muted: true },
      { words: "This is not a quick fix.".split(" "), muted: true },
      { words: ["Just", "you,", "and", "the", "proof."], className: "mt-[0.35em]" },
    ],
    tuning,
  );

  return (
    <h2 ref={heading} data-night className="night-fade text-display text-balance" style={style}>
      {nodes}
    </h2>
  );
}
