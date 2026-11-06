"use client";

import Image from "next/image";
import { cubicBezier } from "motion";
import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "./intro";
import { Reveal } from "./reveal";
import { SectionContext, useTuningRef } from "./tuning";

// The hero phone, scrubbed by the scroll: 120 frames (the render's 2160² frames cropped to where the
// phone goes across them all, scaled to 960 × 1501 and encoded as transparent WebP) of the phone
// rising from lying flat (tilted up a touch: the first 18 are skipped, `firstFrame`) to standing up and
// facing you. The hero is a scroll track whose stage sticks to the viewport: the copy scrolls away
// as usual while the phone lifts from under it to the middle and turns to face you. The track is
// measured from the copy: the last frame lands at 1.65× the scroll it takes the copy to leave the
// top of the viewport (so the phone is still turning just after the CTA goes), and then the stage
// lets go and the page carries on. Scrolling back up plays
// it in reverse — it follows the scroll position, not a clock. Reduce Motion and no JavaScript get the copy
// above the standing phone as a plain image (globals.css, .hero-scroll).

/** The render's first frames are skipped, so the phone starts already tilted up a little, not edge-on. */
const firstFrame = 18;
/** Frames played: the render's 120, less those skipped. Index 0 is the render's `firstFrame`. */
const frameCount = 120 - firstFrame;
const frameSrc = (index: number) => `/hero/swivel/${String(index + firstFrame).padStart(3, "0")}.webp`;
/** The standing phone: the last frame, and the still for Reduce Motion and no JavaScript. */
const still = frameSrc(frameCount - 1);
/** Where the flat phone of the first frame starts, as a share of the frame's height. */
const flatTop = 0.365;
/** …and where it ends. */
const flatBottom = 0.59;
/** Where the standing phone of the last frame ends. */
const standBottom = 0.991;
// How long the turn runs, the hold after it, the rise and its curve, the pacing of the frames and
// where the flat phone starts are in tuning.ts › heroScroll. At first the flat phone lies whole at the
// bottom of the viewport, `fold` px above its edge and at least `gap` px below the copy; where that's
// too little room (a short phone screen) it starts lower, partly under the fold, and rises into view
// as it turns. It's always full size: scaling up while it turned read as a separate, jarring step.
/** Frames loading at once. */
const parallel = 6;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function HeroScroll({ children, alt }: { children: ReactNode; alt: string }) {
  const track = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  /** Re-measures with new settings, without reloading the frames. */
  const remeasure = useRef(() => {});
  const tuning = useTuningRef("heroScroll", () => remeasure.current());

  useEffect(() => {
    const trackEl = track.current;
    const copyEl = copy.current;
    const phoneEl = phone.current;
    const canvasEl = canvas.current;
    const context = canvasEl?.getContext("2d");
    if (!trackEl || !copyEl || !phoneEl || !canvasEl || !context || prefersReducedMotion()) return;

    const frames: HTMLImageElement[] = [];
    const loaded: boolean[] = [];
    let drawn = -1;
    let startY = 0;
    /** The scroll position at which the last frame lands. */
    let end = 1;
    let frame = 0;
    let alive = true;
    let rise = cubicBezier(...tuning.current.riseEase);
    let turn = cubicBezier(...tuning.current.turnEase);

    /** The closest frame that has arrived, so a fast scroll never shows a blank phone. */
    const nearest = (index: number) => {
      for (let step = 0; step < frameCount; step++) {
        if (loaded[index - step]) return index - step;
        if (loaded[index + step]) return index + step;
      }
      return -1;
    };

    const draw = (index: number) => {
      const shown = nearest(index);
      if (shown < 0 || shown === drawn) return;
      context.clearRect(0, 0, canvasEl.width, canvasEl.height);
      context.drawImage(frames[shown], 0, 0, canvasEl.width, canvasEl.height);
      drawn = shown;
    };

    const update = () => {
      frame = 0;
      const progress = clamp(window.scrollY / end);
      const risen = rise(clamp(progress / tuning.current.riseShare));
      phoneEl.style.translate = `0 ${(startY * (1 - risen)).toFixed(1)}px`;
      draw(Math.round(clamp(turn(progress)) * (frameCount - 1)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // The canvas matches the phone's box at the screen's density; the phone starts low enough that
    // the flat phone lies just under the copy, wherever the copy ends at this width. The stage pins
    // once the track reaches the top of the viewport and lets go when the track runs out, so the
    // track is the stage plus the scroll from there to the end of the hold.
    const measure = () => {
      const { overrun, hold, fold, gap } = tuning.current;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      const width = phoneEl.offsetWidth;
      const height = phoneEl.offsetHeight;
      canvasEl.width = Math.round(width * density);
      canvasEl.height = Math.round(height * density);
      drawn = -1;
      const stageEl = phoneEl.parentElement;
      const stage = stageEl?.offsetHeight ?? window.innerHeight;
      const inset = stageEl ? parseFloat(getComputedStyle(stageEl).paddingTop) || 0 : 0;
      const copyBottom = copyEl.offsetTop + copyEl.offsetHeight;
      const top = trackEl.getBoundingClientRect().top + window.scrollY;
      // Where the flat phone sits at first, measured from the track's top (the copy's top): its
      // bottom just above the viewport's bottom edge (less the room above the track, the nav), but
      // never closer than `gap` to the copy — so on a short screen it starts partly under the fold.
      const bottom = window.innerHeight - top - fold;
      const flatHeight = (flatBottom - flatTop) * height;
      const start = Math.max(bottom - flatHeight, copyBottom + gap);
      startY = start - (inset + (stage - inset - height) / 2 + flatTop * height);
      end = Math.max(1, (top + copyBottom) * overrun);
      trackEl.style.height = `${Math.round(stage + end * (1 + hold) - top)}px`;
      // The gap under the standing phone, when the stage lets go, is --hero-tail (globals.css: the
      // same as the page's other section gaps, so phone → problem matches problem → Bank); the track's
      // bottom margin makes up the difference from the room the stage leaves under the phone.
      const tail = parseFloat(getComputedStyle(trackEl).getPropertyValue("--hero-tail")) || 0;
      const under = (stage - inset - height) / 2 + (1 - standBottom) * height;
      trackEl.style.marginBottom = `${Math.round(tail - under)}px`;
      // hero-backdrop.tsx fades the page's ground over the end of the turn.
      trackEl.dataset.turnEnd = String(Math.round(end));
      update();
    };

    // The first frame first, then the rest in order, a few at a time.
    let queued = 0;
    const loadNext = () => {
      if (!alive || queued >= frameCount) return;
      const index = queued++;
      const image = new window.Image();
      image.decoding = "async";
      image.onload = () => {
        loaded[index] = true;
        if (alive) schedule();
        loadNext();
      };
      image.onerror = loadNext;
      image.src = frameSrc(index);
      frames[index] = image;
    };
    for (let i = 0; i < parallel; i++) loadNext();

    remeasure.current = () => {
      rise = cubicBezier(...tuning.current.riseEase);
      turn = cubicBezier(...tuning.current.turnEase);
      measure();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(copyEl);
    if (phoneEl.parentElement) resize.observe(phoneEl.parentElement);
    window.addEventListener("scroll", schedule, { passive: true });
    measure();
    return () => {
      alive = false;
      remeasure.current = () => {};
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
    };
  }, [tuning]);

  return (
    // The hero is the panel's "hero" section: its copy takes that section's reveal (tuning.ts).
    <SectionContext value="hero">
      <section ref={track} data-dial-section="hero" className="hero-scroll theme-dark relative bg-bg">
        <div ref={copy} className="hero-scroll-copy">
          {children}
        </div>
        <div className="hero-scroll-stage flex items-center justify-center">
          <div ref={phone} className="hero-scroll-phone relative aspect-[960/1501]">
            {/* The phone comes in after the copy, as a visual. Inside the phone's box, so the scroll
                (which moves the box) and the reveal (which moves this) don't touch; it plays as soon
                as any of it is on screen, as the flat phone may only just show at the bottom. */}
            <Reveal kind="visual" order={4} threshold={0} className="absolute inset-0">
              <Image
                src={still}
                alt={alt}
                width={960}
                height={1501}
                unoptimized
                priority
                className="hero-scroll-still absolute inset-0 size-full"
              />
              <canvas ref={canvas} role="img" aria-label={alt} className="hero-scroll-canvas absolute inset-0 size-full" />
            </Reveal>
          </div>
        </div>
      </section>
    </SectionContext>
  );
}
