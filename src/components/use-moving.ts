"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./intro";
import { useOnReplay } from "./tuning";

const subscribe = (onChange: () => void) => {
  const list = window.matchMedia("(prefers-reduced-motion: reduce)");
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};

/**
 * Whether a scroll-into-view animation should play: true in the browser unless Reduce Motion is on.
 * False on the server, so the page is rendered at the animation's end — what Reduce Motion and no
 * JavaScript see — and an animation only resets to its start once it's in the browser to play.
 */
export function useMoving() {
  return useSyncExternalStore(subscribe, () => !prefersReducedMotion(), () => false);
}

/**
 * When a picture's animation plays: the first time it's in view (`threshold` of it), again when the
 * tile around it (the closest [data-replay-on-hover]) is hovered with a mouse or trackpad — not while
 * a run is still going, `durationMs` from its start — and on DialKit's replay. `play` starts a run
 * from the beginning and returns how to stop it. Nothing plays without `useMoving()`.
 */
export function usePlayback<T extends Element>(
  play: () => () => void,
  { threshold = 0.5, durationMs }: { threshold?: number; durationMs: number },
) {
  const ref = useRef<T>(null);
  const moving = useMoving();
  const latest = useRef({ play, durationMs });
  const run = useRef({ stop: () => {}, until: 0 });
  useEffect(() => {
    latest.current = { play, durationMs };
  });

  const start = useCallback(() => {
    run.current.stop();
    run.current.stop = latest.current.play();
    run.current.until = performance.now() + latest.current.durationMs;
  }, []);

  useOnReplay(() => {
    if (moving) start();
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || !moving) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start();
      },
      { threshold },
    );
    observer.observe(el);
    const tile = el.closest("[data-replay-on-hover]") ?? el;
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const onEnter = () => {
      if (pointer.matches && performance.now() >= run.current.until) start();
    };
    tile.addEventListener("pointerenter", onEnter);
    const current = run.current;
    return () => {
      observer.disconnect();
      tile.removeEventListener("pointerenter", onEnter);
      current.stop();
    };
  }, [moving, threshold, start]);

  return { ref, moving };
}
