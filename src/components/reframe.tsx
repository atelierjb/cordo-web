"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { prefersReducedMotion } from "./intro";
import { useTuning } from "./tuning";

// The reframe: the question other apps ask, muted; then the one this one asks, with "what you did"
// marked like the page's other highlighted words. Both lines are there from the start, every word a
// faint grey, and the words fill in to their colour as you scroll towards it — tied to the scroll, not
// played: scroll on and they fill, scroll back and they fade again, and the page never stops for it.
// The fill runs while the heading's middle travels from `startAt` to `endAt` of the viewport's height
// (1: its bottom edge); once every word is in, "what you did" is marked — the box sweeps in from the
// left and the words turn blue — and unmarked if you scroll back. (globals.css › .reframe-fill,
// .reframe-mark; tuning: tuning.ts › reframe.) Without motion or script the words are in, and marked.

const first = "Other apps ask how your day was.".split(" ");
const second = { before: ["This", "one", "asks"], marked: ["what", "you", "did"], after: ["with", "it."] };

/** The muted grey's opacity (globals.css › --color-muted): line one fades from `faint / muted`, so
 *  both lines start at the same grey. */
const MUTED = 0.4;
/** The mark comes at this much of the fill (all but there: a heading that stops a pixel short of the
 *  end still gets it), and goes again below `UNMARK_BELOW` — a little further back, so it doesn't
 *  flicker at the edge. */
const MARK_AT = 0.99;
const UNMARK_BELOW = 0.95;

export function Reframe() {
  const { faint, soft, linePause, startAt, endAt, markMs } = useTuning("reframe");
  const heading = useRef<HTMLHeadingElement>(null);

  // Where each word sits along the fill, in words — the second line after a pause of `linePause`.
  const last = first.length + second.before.length + second.marked.length + second.after.length - 1;
  const pos = (i: number) => i + (i >= first.length ? linePause : 0);
  /** The fill's whole length: the last word's place, plus the words still filling when it starts. */
  const length = pos(last) + soft;

  // The scroll: how far through the fill the heading is (0–1), as --p on the heading, every frame it moves.
  useEffect(() => {
    const el = heading.current;
    if (!el || prefersReducedMotion()) return;
    let frame = 0;
    let marked = false;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const middle = (rect.top + rect.height / 2) / window.innerHeight;
      const p = Math.min(1, Math.max(0, (startAt - middle) / (startAt - endAt)));
      el.style.setProperty("--p", p.toFixed(4));
      if (!marked && p >= MARK_AT) marked = true;
      else if (marked && p < UNMARK_BELOW) marked = false;
      el.toggleAttribute("data-marked", marked);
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
  }, [startAt, endAt]);

  let index = 0;
  const words = (list: string[]) =>
    list.map((word, i) => {
      const at = pos(index++);
      return (
        <span key={word + i}>
          {i > 0 && " "}
          <span className="reframe-fill" style={{ "--at": at } as CSSProperties}>
            {word}
          </span>
        </span>
      );
    });

  const style = { "--length": length, "--soft": soft, "--mark-ms": `${markMs}ms` } as CSSProperties;

  return (
    // At the hero headline's size.
    <h2 ref={heading} className="reframe text-display text-balance" style={style}>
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
  );
}
