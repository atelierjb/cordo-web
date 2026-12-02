"use client";

import { cubicBezier } from "motion";
import { useEffect } from "react";
import { prefersReducedMotion } from "./intro";
import { useTuningRef } from "./tuning";

// A gentle settle, not a snap: when a scroll by wheel, trackpad or finger has come to rest a little
// short of (or a little past) a resting place, the page drifts the rest of the way. The resting
// places are the hero phone landed — the scroll at which its last frame is drawn and its screen takes
// taps (hero-scroll.tsx writes it on the track as data-turn-end) — and every landing section whose
// content fits the viewport, centred in the room under the nav (but not one marked
// data-settle="none": the reframe and the closing lines, which fill in with the scroll). It only ever moves once the scroll
// has stopped, only over a short distance (further in the direction the scroll was going than back),
// and it starts slowly, so the next notch of a wheel or touch of a finger takes over at once: any
// wheel, touch, key or click stops it where it is. It doesn't act on keyboard scrolling, a dragged
// scrollbar or the nav's links (those go where they were sent), nor under Reduce Motion. Its
// distances and timing are in tuning.ts › settle.

/** Room kept around a section's content when deciding whether it fits the viewport. */
const margin = 16;

/** A section's content (its container less the padding), in page coordinates. */
function contentOf(section: HTMLElement, scrollY: number) {
  const inner = section.firstElementChild instanceof HTMLElement ? section.firstElementChild : section;
  const rect = inner.getBoundingClientRect();
  const style = getComputedStyle(inner);
  return {
    top: rect.top + scrollY + (parseFloat(style.paddingTop) || 0),
    bottom: rect.bottom + scrollY - (parseFloat(style.paddingBottom) || 0),
  };
}

export function ScrollSettle() {
  const tuning = useTuningRef("settle", () => {});

  useEffect(() => {
    if (prefersReducedMotion()) return;

    /** A wheel or touch moved the page since the last settle (not a key, the scrollbar or a link). */
    let armed = false;
    let touching = false;
    let direction = 0;
    let lastY = window.scrollY;
    let timer = 0;
    let frame = 0;
    /** The page is being moved here, not by the reader. */
    let settling = false;

    const stop = () => {
      window.clearTimeout(timer);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      settling = false;
    };

    /** The resting place nearest the scroll, if one is close enough to drift to. */
    const target = () => {
      const s = tuning.current;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const nav = document.querySelector<HTMLElement>(".pill-nav");
      const top = nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0;
      const room = vh - top;
      const places: { y: number; ahead: number; behind: number }[] = [];

      const track = document.querySelector<HTMLElement>("[data-turn-end]");
      const landed = Number(track?.dataset.turnEnd);
      if (landed > 0) places.push({ y: landed, ahead: s.phoneAhead, behind: s.phoneBehind });

      for (const section of document.querySelectorAll<HTMLElement>("section[data-dial-section]")) {
        // The hero has its own resting place (above); a section can opt out with data-settle="none".
        if (section.dataset.dialSection === "hero" || section.dataset.settle === "none") continue;
        const { top: from, bottom: to } = contentOf(section, y);
        if (to - from > room - 2 * margin) continue;
        places.push({ y: (from + to) / 2 - top - room / 2, ahead: s.ahead, behind: s.behind });
      }

      let best: number | null = null;
      for (const place of places) {
        const goal = Math.min(max, Math.max(0, place.y));
        const delta = goal - y;
        if (Math.abs(delta) < 1) return null; // Already at rest on one.
        const forward = direction === 0 || Math.sign(delta) === direction;
        if (Math.abs(delta) > (forward ? place.ahead : place.behind) * vh) continue;
        if (best === null || Math.abs(delta) < Math.abs(best - y)) best = goal;
      }
      return best;
    };

    const drift = (to: number) => {
      const from = window.scrollY;
      const distance = to - from;
      const { maxMs, ease } = tuning.current;
      // Short hops are quick, longer ones take their time, up to maxMs.
      const duration = Math.min(maxMs, 280 + Math.abs(distance) * 1.2);
      const curve = cubicBezier(...ease);
      const start = performance.now();
      settling = true;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        window.scrollTo({ top: from + distance * curve(t), behavior: "instant" });
        if (t < 1) frame = requestAnimationFrame(step);
        else {
          frame = 0;
          // Its own last scroll event comes after this frame: let it pass before listening again.
          requestAnimationFrame(() => {
            settling = false;
            lastY = window.scrollY;
          });
        }
      };
      frame = requestAnimationFrame(step);
    };

    const rest = () => {
      if (!armed || touching || document.hidden) return;
      if (document.activeElement?.matches("input, textarea, select, [contenteditable]")) return;
      const to = target();
      armed = false;
      if (to !== null) drift(to);
    };

    const onScroll = () => {
      if (settling) return;
      const y = window.scrollY;
      if (y !== lastY) direction = Math.sign(y - lastY);
      lastY = y;
      window.clearTimeout(timer);
      if (armed && !touching) timer = window.setTimeout(rest, tuning.current.idleMs);
    };

    // The reader's own hand: a wheel or a finger arms it; anything takes over from a drift.
    const onWheel = () => {
      stop();
      armed = true;
    };
    const onTouchStart = () => {
      stop();
      touching = true;
      armed = true;
    };
    const onTouchEnd = () => {
      touching = false;
      // A flick carries on scrolling (onScroll restarts the wait); a still finger lifted doesn't.
      window.clearTimeout(timer);
      timer = window.setTimeout(rest, tuning.current.idleMs);
    };
    // Keys, the scrollbar and clicks (a nav link gliding to its section) go where they were sent.
    const onOther = () => {
      stop();
      armed = false;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onOther);
    window.addEventListener("mousedown", onOther);
    return () => {
      stop();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("keydown", onOther);
      window.removeEventListener("mousedown", onOther);
    };
  }, [tuning]);

  return null;
}
