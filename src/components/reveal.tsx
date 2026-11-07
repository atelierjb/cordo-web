"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { onIntro } from "./intro";
import { cubicBezier, useOnReplay, useReveal } from "./tuning";

/**
 * Slides and fades its children in the first time they scroll into view — the React Bits
 * "Animated Content" idea, done the page's way: an IntersectionObserver marks the wrapper
 * `data-revealed`, and globals.css (.reveal) transitions it from its offset. It plays once, and not
 * before the intro moment, so whatever is on screen as the loader leaves comes in with the page.
 * Without JavaScript nothing is hidden; under Reduce Motion it only fades. Unset props come from
 * its section's reveal, or the page-wide one (tuning.ts › reveal, revealBySection).
 */
export function Reveal({
  children,
  className = "",
  kind = "text",
  order = 0,
  delay = 0,
  direction = "vertical",
  reverse = false,
  ...overrides
}: {
  children: ReactNode;
  className?: string;
  /** A visual (a card, a stack) takes its distance and scale from the visual settings. */
  kind?: "text" | "visual";
  /** Its place in a group that comes in together: each place waits one stagger longer. */
  order?: number;
  /** Extra wait in ms, on top of its place in the group. */
  delay?: number;
  /** Vertical comes up from below; horizontal comes in from the right. */
  direction?: "vertical" | "horizontal";
  /** From above (vertical) or from the left (horizontal) instead. */
  reverse?: boolean;
  /** How far it travels, in px. */
  distance?: number;
  /** In ms. */
  durationMs?: number;
  /** The scale it starts at (e.g. 0.96); 1 keeps it full size. */
  scale?: number;
  /** Fade in as it travels. */
  fade?: boolean;
  /** How far into the viewport its top must come before it plays, as a share of the viewport's height. */
  threshold?: number;
}) {
  const tuning = useReveal();
  const { distance, durationMs, ease, staggerMs, scale, fade, threshold } = {
    ...tuning,
    ...(kind === "visual" ? { distance: tuning.visualDistance, scale: tuning.visualScale } : {}),
    ...overrides,
  };
  const root = useRef<HTMLDivElement>(null);
  const restart = useRef(() => {});

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let observer: IntersectionObserver | undefined;
    const observe = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          // Set on the node, not in state: revealing never re-renders the children.
          el.dataset.revealed = "";
          observer?.disconnect();
        },
        { rootMargin: `0px 0px -${threshold * 100}% 0px` },
      );
      observer.observe(el);
    };
    // Replay: back to the offset at once (no transition out, here or inside), then wait to come
    // into view again.
    restart.current = () => {
      el.dataset.resetting = "";
      delete el.dataset.revealed;
      void el.offsetHeight;
      delete el.dataset.resetting;
      observe();
    };
    const cancelIntro = onIntro(() => {
      if (!("revealed" in el.dataset)) observe();
    });
    return () => {
      cancelIntro();
      observer?.disconnect();
    };
  }, [threshold]);

  useOnReplay(() => restart.current());

  const offset = reverse ? -distance : distance;
  const translate = direction === "horizontal" ? `${offset}px 0` : `0 ${offset}px`;

  return (
    <div
      ref={root}
      className={`reveal ${className}`}
      style={
        {
          "--reveal-translate": translate,
          "--reveal-scale": scale,
          "--reveal-opacity": fade ? 0 : 1,
          "--reveal-duration": `${durationMs}ms`,
          "--reveal-ease": cubicBezier(ease),
          "--reveal-delay": `${delay + order * staggerMs}ms`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
