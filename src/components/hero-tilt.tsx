"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "./intro";
import { Reveal } from "./reveal";
import { SectionContext } from "./tuning";

// The E-S-P page's hero: its copy on night, and under it a card that starts tipped back, as if lying
// on the ground, and stands up as it's scrolled toward the middle of the screen — the home page's
// phone, in small. Over the same stretch the copy fades, so none of its light type is left once the
// ground has turned pale. The ground turns with the card too: night until the card is part of the way
// up, the page's pale grey by the time it stands (see `ground`, below). The card overhangs the hero's
// bottom edge, into the next section.
//
// Without JavaScript the hero is a solid night band and the card stands; with it the band is
// see-through (the page's ground shows) and the card starts tipped, from the first paint (the
// `html.js` class is set in layout.tsx's head script). Reduce Motion: the card stands still; the copy
// still fades, with the ground.

/** How far back the card starts, and how small. */
const tilt = 58;
const smallest = 0.9;
/** The card's top travels from `from` of the viewport's height down the screen to `to` while it stands up. */
const from = 0.72;
const to = 0.27;
/** The least scroll the turn plays over, in px, however tall the screen. */
const minTravel = 220;
/** The copy is gone by this much of the way. */
const copyGone = 0.35;
/** The ground starts to pale at `groundFrom` of the way and is fully pale at `groundTo`: just as the
 *  card comes upright. */
const groundFrom = 0.4;
const groundTo = 0.95;
/** hero-backdrop.tsx paints the ground, and (without the home page's phone) reads how pale it should
 *  be from where a mark sits in the viewport: night with the mark's top at 90% of the viewport's
 *  height, pale at 40%. So the mark here is fixed in the viewport and moved to say how far the card
 *  has come. */
const markNight = 0.9;
const markPale = 0.4;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function HeroTilt({ copy, children }: { copy: ReactNode; children: ReactNode }) {
  const band = useRef<HTMLElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bandEl = band.current;
    const wordsEl = words.current;
    const slotEl = slot.current;
    const cardEl = card.current;
    const groundEl = ground.current;
    if (!bandEl || !wordsEl || !slotEl || !cardEl || !groundEl) return;
    const still = prefersReducedMotion();
    bandEl.style.background = "transparent";
    let frame = 0;

    /** How far the card has come, 0 to 1. Measured on the slot, which doesn't move with the tilt. */
    const progress = () => {
      const height = window.innerHeight;
      const top = slotEl.getBoundingClientRect().top;
      // On a tall screen the slot is above `from` before any scrolling: start from where it sits with
      // the page at its top, so the card still begins lying down and the copy at full strength, and
      // give the turn at least `minTravel` of scroll to play over.
      const start = Math.min(height * from, top + window.scrollY);
      const end = Math.min(height * to, start - minTravel);
      return clamp((start - top) / (start - end));
    };
    /** Puts the ground's mark where it says how pale the ground is. Not left to the next frame:
     *  hero-backdrop.tsx reads it in that frame. */
    const mark = (p: number) => {
      const pale = clamp((p - groundFrom) / (groundTo - groundFrom));
      groundEl.style.top = `${((markNight - (markNight - markPale) * pale) * 100).toFixed(2)}vh`;
    };
    const update = () => {
      frame = 0;
      const p = progress();
      mark(p);
      const eased = p * p * (3 - 2 * p);
      wordsEl.style.opacity = String(clamp(1 - p / copyGone));
      if (still) return;
      cardEl.style.transform = `perspective(1100px) rotateX(${(tilt * (1 - eased)).toFixed(2)}deg) scale(${(smallest + (1 - smallest) * eased).toFixed(3)})`;
      cardEl.style.boxShadow = `0 ${Math.round(40 * (1 - eased))}px ${Math.round(80 * (1 - eased))}px -30px rgb(0 0 0 / ${(0.6 * (1 - eased)).toFixed(2)})`;
    };
    const schedule = () => {
      mark(progress());
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    // The panel's "hero" section: its copy takes that section's reveal (tuning.ts).
    <SectionContext value="hero">
      {/* .hero-tilt: with the loader skipped (a phone, or a session that has seen it) the copy comes in
          from the first frame, in CSS, as the home page's hero does (globals.css). */}
      <section ref={band} data-dial-section="hero" className="hero-tilt theme-dark relative bg-bg">
        {/* The ground's mark (above): at the foot of the viewport, night, until the card moves. */}
        <span ref={ground} id="esp-ground" aria-hidden className="pointer-events-none fixed left-0 top-[100vh]" />
        <div ref={words}>{copy}</div>
        {/* id="demo": where the nav's "Try it" leads on this page (pill-nav.tsx). */}
        <div ref={slot} id="demo" className="relative z-10 mx-auto -mb-[120px] mt-16 w-full max-w-[508px] scroll-mt-28 px-6 sm:mt-[72px]">
          <Reveal kind="visual" order={4} threshold={0}>
            <div
              ref={card}
              className="origin-bottom rounded-tile will-change-transform motion-safe:[html.js_&]:[transform:perspective(1100px)_rotateX(58deg)_scale(0.9)]"
            >
              {children}
            </div>
          </Reveal>
        </div>
      </section>
    </SectionContext>
  );
}
