"use client";

import { useEffect, useRef, useState } from "react";
import { draw, frame, loop, loopPeriod, rest } from "./cordo-motion";
import { startIntro } from "./intro";
import { loaderSeenKey } from "@/content/site";

// The first-visit loading screen: the app's compound loop centred on the viewport. It is in the
// server HTML, so it covers the page from the first paint; it runs until the fonts and images are in,
// then — like the app's loader — finishes the current step so it lands on the logo at rest, and fades.
// Once per session (the head script in layout.tsx hides it on later loads), and not on a phone-sized
// screen, where the hero comes straight in instead (layout.tsx); never without JavaScript.

/** The icon frame on screen, in CSS px; the canvas is `bleed` times that so the leaving shape has room. */
const markFrame = 96;
const bleed = 2;
const fadeMs = 500;
const maxWaitMs = 4000;

export function LoadingScreen() {
  const overlay = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (root.classList.contains("loader-seen") || !el || !ctx) {
      // Already played this session (hidden before paint by the head script): just drop it.
      root.classList.add("loader-seen");
      setGone(true);
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = markFrame * bleed;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    el.width = el.height = Math.round(size * dpr);
    const layer = document.createElement("canvas").getContext("2d");
    if (!layer) {
      // No 2D canvas to draw into: skip the loader (the class hides it) rather than hold the page.
      root.classList.add("loader-seen");
      startIntro();
      return;
    }
    layer.canvas.width = layer.canvas.height = el.width;

    // Icon space → canvas pixels, centred (CordoGeometry.fit with the bleed).
    const unit = size / (frame * bleed);
    const offset = (size - frame * unit) / 2;
    const ink = getComputedStyle(el).color;

    let raf = 0;
    let stopAt: number | null = null;
    let leaving = false;
    const start = performance.now();

    function render(shapes = rest) {
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, el!.width, el!.height);
      ctx!.setTransform(unit * dpr, 0, 0, unit * dpr, offset * dpr, offset * dpr);
      draw(ctx!, layer!, shapes, ink);
    }

    function leave() {
      if (leaving) return;
      leaving = true;
      try {
        sessionStorage.setItem(loaderSeenKey, "1");
      } catch {}
      overlay.current?.style.setProperty("opacity", "0");
      // The hero's intro plays as the page appears through the fade.
      startIntro();
      window.setTimeout(() => {
        root.classList.add("loader-seen");
        setGone(true);
      }, fadeMs);
    }

    function tick(now: number) {
      const t = (now - start) / 1000;
      if (reduceMotion) {
        // As in the app: a still mark with a gentle opacity pulse instead of moving shapes.
        el!.style.opacity = String(0.7 + 0.3 * Math.cos((t * 2 * Math.PI) / 1.6));
        if (stopAt !== null) return leave();
      } else if (stopAt !== null && now >= stopAt) {
        render();
        return leave();
      } else {
        render(loop(t));
      }
      raf = requestAnimationFrame(tick);
    }

    render();
    raf = requestAnimationFrame(tick);

    // Ready = fonts and images are in (or a few seconds have passed). Then run to the end of the
    // current step — at least one whole step, so the loader never just flickers.
    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
    });
    const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, maxWaitMs));
    Promise.race([Promise.all([document.fonts.ready, loaded]), timeout]).then(() => {
      const period = loopPeriod * 1000;
      const steps = Math.max(1, Math.ceil((performance.now() - start) / period));
      stopAt = start + steps * period;
    });

    return () => cancelAnimationFrame(raf);
  }, []);

  if (gone) return null;
  return (
    <div
      ref={overlay}
      role="status"
      aria-label="Loading"
      className="cordo-loader theme-dark fixed inset-0 z-[100] flex items-center justify-center bg-bg text-ink transition-opacity ease-out"
      style={{ transitionDuration: `${fadeMs}ms` }}
    >
      <canvas ref={canvas} aria-hidden className="block" style={{ width: markFrame * bleed, height: markFrame * bleed }} />
    </div>
  );
}
