"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Whether a deck's autoplay should wait: true while its section is off screen, while focus is inside
 * it (someone is reading with the keyboard), and while the tab is hidden. CardStack adds hover,
 * dragging and Reduce Motion on top. Starts paused, so nothing moves before the section is seen.
 */
export function useDeckPause(section: RefObject<HTMLElement | null>) {
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let onScreen = false;
    let focused = false;
    const update = () => setPaused(!onScreen || focused || document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        update();
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    const onFocusIn = () => {
      focused = true;
      update();
    };
    const onFocusOut = (event: FocusEvent) => {
      focused = el.contains(event.relatedTarget as Node | null);
      update();
    };
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", update);
    };
  }, [section]);

  return paused;
}
