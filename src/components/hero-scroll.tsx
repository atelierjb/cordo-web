"use client";

import Image from "next/image";
import { MousePointerClick } from "lucide-react";
import { cubicBezier } from "motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { HeroExamples } from "./hero-app/data";
import { HeroApp, type HeroAppHandle } from "./hero-app/hero-app";
import { HeroDataProvider } from "./hero-app/hero-data";
import { onIntro, prefersReducedMotion } from "./intro";
import { Reveal } from "./reveal";
import { SectionContext, useTuningRef } from "./tuning";

// The hero phone, scrubbed by the scroll: 120 frames (the render's 2160² frames cropped to where the
// phone goes across them all, scaled to 960 × 1501 and encoded as transparent WebP) of the phone
// rising from lying flat (tilted up already: the turn starts at frame `startFrame`, tuning.ts ›
// heroScroll) to standing up and facing you. The hero is a scroll track whose stage sticks to the viewport: the copy scrolls away
// as usual while the phone lifts from under it to the middle and turns to face you. The track is
// measured from the copy: the last frame lands at 1.65× the scroll it takes the copy to leave the
// top of the viewport (so the phone is still turning just after the CTA goes), and then the stage
// lets go and the page carries on. Scrolling back up plays
// it in reverse — it follows the scroll position, not a clock (the turn a moment behind, so it glides). Reduce Motion and no JavaScript get the copy
// above the standing phone as a plain image (globals.css, .hero-scroll). The phone's screen is
// hero-app/hero-app.tsx, mapped over the render's on whichever frame is drawn, so it turns with the
// phone; once the phone faces you (the last frame, or the still under Reduce Motion), it takes taps.
// Then a hint under it says so, until the screen is first used (and the (+) on it beckons:
// hero-app.tsx); the nav's "Try it" (#demo, an anchor at the scroll where the phone lands) comes to
// rest on it meanwhile, and leads there from anywhere.

/** The hint under the landed phone. */
const hint = "Try it, it’s live";

/** The render's frames, numbered from 0 (lying flat, almost edge-on). */
const total = 120;
/** The frames' version folder: a new render goes in a new one, as browsers keep these for good
 *  (next.config.ts). */
const frameSrc = (n: number) => `/hero/swivel/v1/${String(n).padStart(3, "0")}.webp`;
/** The standing phone: the last frame, and the still for Reduce Motion and no JavaScript. */
const still = frameSrc(total - 1);
/** The latest the turn may start (tuning.ts › heroScroll.startFrame): the frames measured below. */
const latestStart = 60;
/** Where the phone of frame n starts, top to bottom, as a share of the frame's height: so the flat
 *  phone can be placed whichever frame the turn starts on (the render's first frames are skipped
 *  for a phone already tilted up — heroScroll.startFrame). Measured from the frames' alpha. */
const flatTops = [
  0.391, 0.391, 0.391, 0.39, 0.39, 0.389, 0.388, 0.387, 0.386, 0.384, 0.383, 0.381,
  0.379, 0.377, 0.375, 0.372, 0.37, 0.368, 0.365, 0.362, 0.359, 0.356, 0.353, 0.35,
  0.346, 0.342, 0.339, 0.336, 0.332, 0.328, 0.324, 0.319, 0.315, 0.31, 0.306, 0.302,
  0.298, 0.293, 0.288, 0.284, 0.279, 0.274, 0.269, 0.264, 0.26, 0.255, 0.25, 0.245,
  0.24, 0.235, 0.23, 0.225, 0.22, 0.215, 0.21, 0.205, 0.2, 0.195, 0.189, 0.185,
  0.179,
];
/** …and where it ends. */
const flatBottoms = [
  0.547, 0.547, 0.548, 0.548, 0.55, 0.55, 0.552, 0.554, 0.556, 0.558, 0.561, 0.564,
  0.567, 0.57, 0.574, 0.578, 0.582, 0.586, 0.59, 0.595, 0.6, 0.605, 0.61, 0.615,
  0.621, 0.626, 0.632, 0.638, 0.644, 0.65, 0.656, 0.663, 0.669, 0.676, 0.682, 0.69,
  0.696, 0.703, 0.71, 0.717, 0.724, 0.731, 0.738, 0.744, 0.751, 0.758, 0.765, 0.772,
  0.779, 0.786, 0.793, 0.799, 0.806, 0.813, 0.819, 0.825, 0.831, 0.838, 0.844, 0.85,
  0.856,
];
/** Where the standing phone of the last frame ends. */
const standBottom = 0.991;
// How long the turn runs, the hold after it, the rise and its curve, the pacing of the frames and
// where the flat phone starts are in tuning.ts › heroScroll. At first the flat phone lies whole at the
// bottom of the viewport, `fold` px above its edge and at least `gap` px below the copy; where that's
// too little room (a short phone screen) it starts lower, partly under the fold, and rises into view
// as it turns. It's always full size: scaling up while it turned read as a separate, jarring step.
/** Frames loading at once. */
const parallel = 6;
/** Frames are kept decoded, ready to draw, this many either side of the one the turn is on; the rest
 *  stay compressed as they arrived (about 35 KB each) and are decoded as the turn nears them, off the
 *  main thread, a few at a time. Drawing a compressed frame decodes it there and then, on the main
 *  thread — on an iPhone, every frame of the turn, as Safari won't hold 120 decoded frames (5.8 MB
 *  each): that was the stutter. Decoded at the canvas's size, the window is 25 frames, about 80 MB on
 *  a phone. */
const radius = 12;
const decoders = 3;
/** The rest of the frames wait this long after the intro (the loading screen leaving): until the
 *  hero's copy and phone have come in (reveal: the phone, fourth, 660 ms in, over 800 ms). */
const framesAfterIntroMs = 1500;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function HeroScroll({
  children,
  alt,
  examples,
}: {
  children: ReactNode;
  alt: string;
  /** The page's examples the live screen shows (hero-app/data.ts). */
  examples: HeroExamples;
}) {
  const track = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const app = useRef<HeroAppHandle>(null);
  const demo = useRef<HTMLSpanElement>(null);
  /** The phone has landed and its screen takes taps… */
  const [live, setLive] = useState(false);
  /** …and has been used. */
  const [tried, setTried] = useState(false);
  /** Re-measures with new settings, without reloading the frames. */
  const remeasure = useRef(() => {});
  const tuning = useTuningRef("heroScroll", () => remeasure.current());

  useEffect(() => {
    const trackEl = track.current;
    const copyEl = copy.current;
    const phoneEl = phone.current;
    const canvasEl = canvas.current;
    const demoEl = demo.current;
    const context = canvasEl?.getContext("2d");
    // Reduce Motion sees the standing phone as a still, which is the last frame: its screen is live.
    if (prefersReducedMotion()) {
      app.current?.show(total - 1);
      return;
    }
    if (!trackEl || !copyEl || !phoneEl || !canvasEl || !demoEl || !context) return;

    /** The frames as they arrived, still compressed. */
    const files: (Blob | undefined)[] = [];
    const requested: boolean[] = [];
    /** Frames decoded at the canvas's size, ready to draw: only those near the turn. */
    const bitmaps = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    /** Frames that wouldn't decode: not tried again. */
    const broken = new Set<number>();
    /** Goes up when the canvas changes size: bitmaps decoded for the old size are dropped. */
    let generation = 0;
    /** The frame the turn is on, and the way it last went (1 on, -1 back). */
    let center = 0;
    let heading = 1;
    /** The frame the turn starts on (the render's earlier ones are skipped). */
    let first = 0;
    let drawn = -1;
    let startY = 0;
    /** The scroll position at which the last frame lands. */
    let end = 1;
    let frame = 0;
    let alive = true;
    /** How far the turn has got (0–1 of the scroll to the last frame): it follows the scroll a moment
     *  behind (tuning.ts › heroScroll.follow); null jumps it to the scroll, as on a new measure. */
    let turned: number | null = null;
    /** When the turn last moved, while it's still catching up (or 0 once it has). */
    let moving = 0;
    /** The frame the live screen is on (hero-app.tsx). */
    let shownFrame = -1;
    let rise = cubicBezier(...tuning.current.riseEase);
    let turn = cubicBezier(...tuning.current.turnEase);

    /** The closest frame that's ready to draw (from the turn's first on), so a fast scroll shows the
     *  nearest one rather than waiting. */
    const nearest = (index: number) => {
      for (let step = 0; step < total; step++) {
        if (index - step >= first && bitmaps.has(index - step)) return index - step;
        if (bitmaps.has(index + step)) return index + step;
      }
      return -1;
    };

    const draw = (index: number) => {
      const shown = nearest(index);
      if (shown < 0 || shown === drawn) return;
      const bitmap = bitmaps.get(shown);
      if (!bitmap) return;
      context.clearRect(0, 0, canvasEl.width, canvasEl.height);
      context.drawImage(bitmap, 0, 0, canvasEl.width, canvasEl.height);
      drawn = shown;
    };

    /** Decodes one frame at the canvas's size (no larger than the frame itself). */
    const decode = (index: number, file: Blob) => {
      decoding.add(index);
      const made = generation;
      const width = Math.min(canvasEl.width, 960);
      const height = Math.round((width * 1501) / 960);
      createImageBitmap(file, { resizeWidth: width, resizeHeight: height, resizeQuality: "high" })
        // A browser that won't resize as it decodes: at the frame's own size.
        .catch(() => createImageBitmap(file))
        .then(
          (bitmap) => {
            if (alive && made === generation && Math.abs(index - center) <= radius + 2) {
              bitmaps.get(index)?.close();
              bitmaps.set(index, bitmap);
              schedule();
            } else bitmap.close();
          },
          () => broken.add(index),
        )
        .finally(() => {
          decoding.delete(index);
          if (alive) decodeAround();
        });
    };

    /** Keeps the frames around the turn decoded — the way it's going first — and lets the rest go. */
    const decodeAround = () => {
      for (const [index, bitmap] of bitmaps) {
        if (Math.abs(index - center) > radius + 2) {
          bitmap.close();
          bitmaps.delete(index);
        }
      }
      for (let step = 0; step <= radius && decoding.size < decoders; step++) {
        for (const index of step ? [center + step * heading, center - step * heading] : [center]) {
          const file = files[index];
          if (index < first || !file || bitmaps.has(index) || decoding.has(index) || broken.has(index)) continue;
          if (decoding.size >= decoders) break;
          decode(index, file);
        }
      }
    };

    const update = (now = performance.now()) => {
      frame = 0;
      const progress = clamp(window.scrollY / end);
      const risen = rise(clamp(progress / tuning.current.riseShare));
      phoneEl.style.translate = `0 ${(startY * (1 - risen)).toFixed(1)}px`;
      // The turn eases toward the scroll (frame-rate independent): a wheel's notches and a flick's
      // stop become a glide. It never runs ahead, and it settles exactly on the scroll's frame.
      const { follow } = tuning.current;
      if (turned === null || follow <= 0) turned = progress;
      else {
        const dt = moving ? Math.min(0.05, (now - moving) / 1000) : 1 / 60;
        turned += (progress - turned) * (1 - Math.exp(-dt / follow));
        if (Math.abs(progress - turned) < 0.0005) turned = progress;
      }
      moving = turned === progress ? 0 : now;
      if (moving) schedule();
      const index = first + Math.round(clamp(turn(turned)) * (total - 1 - first));
      if (index !== center) {
        heading = Math.sign(index - center);
        center = index;
      }
      decodeAround();
      draw(index);
      // The live screen follows the frame on the canvas (and takes taps once it's the last).
      if (drawn !== shownFrame) {
        shownFrame = drawn;
        app.current?.show(drawn < 0 ? null : drawn);
      }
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
      const flatTop = flatTops[first];
      const flatBottom = flatBottoms[first];
      const density = Math.min(window.devicePixelRatio || 1, 2);
      const width = phoneEl.offsetWidth;
      const height = phoneEl.offsetHeight;
      const canvasWidth = Math.round(width * density);
      const canvasHeight = Math.round(height * density);
      if (canvasEl.width !== canvasWidth || canvasEl.height !== canvasHeight) {
        canvasEl.width = canvasWidth;
        canvasEl.height = canvasHeight;
        // Decoded for the old size: decoded again for this one.
        generation++;
        for (const bitmap of bitmaps.values()) bitmap.close();
        bitmaps.clear();
      }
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
      // hero-backdrop.tsx fades the page's ground over the end of the turn, and scroll-settle.tsx
      // comes to rest here; "Try it" (#demo) scrolls the anchor to the top, which puts the scroll here.
      const landed = Math.ceil(end);
      trackEl.dataset.turnEnd = String(landed);
      demoEl.style.top = `${landed - top}px`;
      turned = null;
      update();
      // Arriving from another page at /#demo: the browser looked for the anchor before it was placed.
      if (firstMeasure && window.location.hash === "#demo") window.scrollTo({ top: landed, behavior: "instant" });
      firstMeasure = false;
    };
    let firstMeasure = true;

    // The turn's first frame (the one on show) at once; the rest only once the hero has come in (a
    // moment after the intro) or the page is first scrolled, whichever is sooner. They're 4 MB: loaded
    // with the page, they held up its load event, and the loading screen and the hero's copy wait for
    // that (loading-screen.tsx). Then the last frame (where the phone lands), then coarse to fine —
    // every 8th frame, every 4th, … — so a quick scroll already turns the phone (on the nearest frame
    // in) while the rest fill in, a few at a time. If the start moves earlier (DialKit), the frames
    // now needed go to the front of the line.
    let pending: number[] = [];
    let active = 0;
    let framesGo = false;
    /** May this frame load yet? Until the hero is in, only the first. */
    const ready = (index: number | undefined) => index !== undefined && (framesGo || index === first);
    const pump = () => {
      while (alive && active < parallel && ready(pending[0])) loadNext();
    };
    // Fetched as files, not images: an image keeps its decoded pixels around for as long as the
    // browser cares to, and draws by decoding on the spot. These are decoded only near the turn.
    const loadNext = () => {
      const index = pending.shift();
      if (index === undefined) return;
      active++;
      requested[index] = true;
      fetch(frameSrc(index))
        .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(response.statusText))))
        .then(
          (file) => {
            files[index] = file;
            if (alive) schedule();
          },
          () => {
            requested[index] = false;
          },
        )
        .finally(() => {
          active--;
          pump();
        });
    };
    const startAt = (frameNumber: number) => {
      first = Math.min(latestStart, Math.max(0, Math.round(frameNumber)));
      const order = [first, total - 1];
      for (const step of [8, 4, 2, 1]) {
        for (let n = first; n < total; n += step) if (!order.includes(n)) order.push(n);
      }
      const wanted = order.filter((n) => !requested[n]);
      pending = [...wanted, ...pending.filter((n) => !wanted.includes(n))];
      pump();
    };
    startAt(tuning.current.startFrame);
    let goTimer = 0;
    const go = () => {
      if (framesGo) return;
      framesGo = true;
      window.clearTimeout(goTimer);
      window.removeEventListener("scroll", go);
      pump();
    };
    const cancelIntro = onIntro(() => (goTimer = window.setTimeout(go, framesAfterIntroMs)));
    window.addEventListener("scroll", go, { passive: true });

    remeasure.current = () => {
      rise = cubicBezier(...tuning.current.riseEase);
      turn = cubicBezier(...tuning.current.turnEase);
      startAt(tuning.current.startFrame);
      measure();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(copyEl);
    if (phoneEl.parentElement) resize.observe(phoneEl.parentElement);
    window.addEventListener("scroll", schedule, { passive: true });
    measure();
    return () => {
      alive = false;
      for (const bitmap of bitmaps.values()) bitmap.close();
      bitmaps.clear();
      remeasure.current = () => {};
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("scroll", go);
      window.clearTimeout(goTimer);
      cancelIntro();
    };
  }, [tuning]);

  /** The screen takes taps, or doesn't: the nav follows it (pill-nav.tsx). */
  const onLive = (now: boolean) => {
    setLive(now);
    window.dispatchEvent(new CustomEvent("cordo:demo", { detail: now }));
  };

  return (
    // The hero is the panel's "hero" section: its copy takes that section's reveal (tuning.ts).
    <SectionContext value="hero">
      <section ref={track} data-dial-section="hero" className="hero-scroll theme-dark relative bg-bg">
        <div ref={copy} className="hero-scroll-copy">
          {children}
        </div>
        {/* Where the nav's "Try it" leads: above the standing phone, or (scrolled) where it lands. */}
        <span ref={demo} id="demo" className="hero-scroll-demo" />
        <div className="hero-scroll-stage flex items-center justify-center">
          <div
            ref={phone}
            className="hero-scroll-phone relative aspect-[960/1501]"
            // A tap or a click on the live screen (not a finger scrolling past: that's cancelled).
            onPointerUp={() => live && setTried(true)}
            onKeyDown={() => live && setTried(true)}
          >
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
              <HeroDataProvider examples={examples}>
                <HeroApp ref={app} onLive={onLive} beckon={live && !tried} />
              </HeroDataProvider>
            </Reveal>
            {/* Under the landed phone, until its screen is used. */}
            <p
              aria-hidden
              data-shown={live && !tried}
              className="hero-scroll-hint pointer-events-none absolute inset-x-0 top-full mx-auto mt-3 flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full bg-tile py-2 pl-2.5 pr-3.5 text-[13px] leading-none tracking-[-0.005em] text-ink shadow-[0_6px_20px_-8px_rgb(22_26_34/0.25)]"
            >
              <MousePointerClick aria-hidden className="size-3.5 text-blue" strokeWidth={2} />
              {hint}
            </p>
          </div>
        </div>
      </section>
    </SectionContext>
  );
}
