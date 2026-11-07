"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { prefersReducedMotion } from "./intro";

// Display type whose words fill in with the scroll (the reframe, the closing lines): every word is
// there from the start at a faint grey and fills in to its colour as the heading travels up the
// viewport — tied to the scroll, not played, so scrolling back fades them again and the page never
// stops for it. The heading carries --p (0–1, how far through the fill it is) and the fill's shape;
// each word its place along it; globals.css › .scroll-fill works out each word's opacity from those.
// Without motion or script the words are simply in.

/** The muted grey's opacity (globals.css › --color-muted): a muted line fades from `faint / muted`,
 *  so it starts at the same grey as the others. */
const MUTED = 0.4;

export type FillSettings = {
  /** The starting grey's opacity. */
  faint: number;
  /** How many words fill at once. */
  soft: number;
  /** An extra pause between lines, in words. */
  linePause: number;
  /** The fill runs while the heading's middle travels from `startAt` to `endAt` of the viewport's
   *  height (1: its bottom edge). */
  startAt: number;
  endAt: number;
};

export type FillLine = {
  /** The line's words, each a string or (for words wrapped in something, like a mark) a render. */
  words: string[];
  muted?: boolean;
  className?: string;
  /** Wraps a run of the line's words (by index, end exclusive) — the reframe's mark. */
  wrap?: { from: number; to: number; render: (words: ReactNode) => ReactNode };
};

/** Writes --p on `ref` as it scrolls, and calls `onProgress` with it. */
export function useScrollFill(
  ref: RefObject<HTMLElement | null>,
  { startAt, endAt }: Pick<FillSettings, "startAt" | "endAt">,
  onProgress?: (p: number) => void,
) {
  const latest = useRef(onProgress);
  useEffect(() => {
    latest.current = onProgress;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const middle = (rect.top + rect.height / 2) / window.innerHeight;
      const p = Math.min(1, Math.max(0, (startAt - middle) / (startAt - endAt)));
      el.style.setProperty("--p", p.toFixed(4));
      latest.current?.(p);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, startAt, endAt]);
}

/** The lines, each a block, their words placed along the fill; and the heading's fill style. */
export function fillLines(lines: FillLine[], { faint, soft, linePause }: Pick<FillSettings, "faint" | "soft" | "linePause">) {
  let at = 0;
  const nodes = lines.map((line, l) => {
    if (l > 0) at += linePause;
    const words = line.words.map((word, i) => {
      // A space before each word but the first — and the first of a wrapped run, which takes it outside.
      const space = i > 0 && i !== line.wrap?.from;
      const node = (
        <span key={i}>
          {space && " "}
          <span className="scroll-fill" style={{ "--at": at } as CSSProperties}>
            {word}
          </span>
        </span>
      );
      at += 1;
      return node;
    });
    const content = line.wrap
      ? [
          ...words.slice(0, line.wrap.from),
          <span key="wrap">
            {line.wrap.from > 0 && " "}
            {line.wrap.render(words.slice(line.wrap.from, line.wrap.to))}
          </span>,
          ...words.slice(line.wrap.to),
        ]
      : words;
    return (
      <span
        key={l}
        className={`block ${line.muted ? "text-muted" : ""} ${line.className ?? ""}`}
        style={{ "--fill-from": line.muted ? Math.min(1, faint / MUTED) : faint } as CSSProperties}
      >
        {content}
      </span>
    );
  });
  // The fill's whole length: the last word's place, plus the words still filling when it starts.
  const style = { "--length": at - 1 + soft, "--soft": soft } as CSSProperties;
  return { nodes, style };
}
