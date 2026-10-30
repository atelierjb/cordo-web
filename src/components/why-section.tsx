"use client";

import { useId, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Mark } from "./mark";
import { Eyebrow } from "./ui";
import { prefersReducedMotion, subscribeReducedMotion } from "./intro";
import { whyCards, type WhyCard } from "@/content/why";

// Why it works: the index of the six ideas beside a deck that moves like the app's Stack —
// ESP/App/Components/DS/SwipeDeck.swift, ported: the front card lifts the instant it's pressed
// (×1.03), follows the pointer with a tilt about its bottom edge (dx / 22, at most 18°), and flings
// off in any direction past 110 pt or on a fast flick (strong ease-out, 280 ms); otherwise it springs
// back. The card behind straightens from its scatter as you drag, comes forward, and a new one grows
// in at the back. A tap (or picking an idea in the index) flings it up-left, as the app's tap does.
// Reduce Motion: a straight stack and a cross-fade.

const count = whyCards.length;
/** The app's scatter for the cards behind the front one, in degrees. */
const scatter = [0, 3, -4];
const swipeThreshold = 110;
const flickThreshold = 260;
const exitVector = { x: -300, y: -120 };
const flingMs = 280;
/** The colour each depth shows before it comes forward (the board's tinted stack); the front is blue. */
const tint = ["var(--color-blue)", "var(--color-blue-tint-strong)", "var(--color-blue-tint)"];

const tiltFor = (dx: number) => Math.min(Math.max(dx / 22, -18), 18);

export function WhySection() {
  const [active, setActive] = useState(0);
  const reduceMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const id = useId();

  const frontMove = useRef<HTMLDivElement>(null);
  const frontTilt = useRef<HTMLDivElement>(null);
  const behind = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number; samples: { t: number; x: number; y: number }[] } | null>(null);
  const flinging = useRef(false);

  /** Writes the front card's drag pose straight to the DOM (no re-render per pointer move). */
  function pose(dx: number, dy: number, lifted: boolean) {
    const move = frontMove.current;
    const tilt = frontTilt.current;
    if (!move || !tilt) return;
    move.style.translate = `${dx}px ${dy}px`;
    move.style.scale = lifted && !reduceMotion ? "1.03" : "1";
    move.style.boxShadow = lifted || dx || dy ? "0 10px 36px rgba(0,0,0,0.18)" : "";
    tilt.style.rotate = reduceMotion ? "0deg" : `${tiltFor(dx)}deg`;
    const reveal = reduceMotion ? 0 : Math.min(Math.hypot(dx, dy) / swipeThreshold, 1);
    if (behind.current) {
      // The card behind straightens and fills in (colour, then its words) as the front one leaves.
      behind.current.style.rotate = `${scatter[1] * (1 - reveal)}deg`;
      behind.current.style.setProperty("--reveal", String(reveal));
    }
  }

  function setTracking(on: boolean) {
    // While the pointer is down the card follows it 1:1; the lift keeps its own short spring.
    for (const el of [frontMove.current, frontTilt.current, behind.current]) {
      el?.style.setProperty("transition", on ? "scale 220ms var(--ease-spring)" : "");
    }
  }

  function promote(to: number) {
    flinging.current = false;
    setActive(to);
  }

  /** Flings the front card off along `dir`, then brings the next one forward. */
  function fling(dir: { x: number; y: number }, to = (active + 1) % count) {
    if (flinging.current) return;
    if (reduceMotion) return promote(to);
    flinging.current = true;
    const length = Math.hypot(dir.x, dir.y) || 1;
    const far = Math.hypot(window.innerWidth, window.innerHeight) * 1.1;
    const x = (dir.x / length) * far;
    const y = (dir.y / length) * far;
    const curve = `${flingMs}ms cubic-bezier(0.23, 1, 0.32, 1)`;
    frontMove.current?.style.setProperty("transition", `translate ${curve}, scale ${curve}`);
    frontTilt.current?.style.setProperty("transition", `rotate ${curve}`);
    if (behind.current) behind.current.style.transition = "";
    pose(x, y, true);
    window.setTimeout(() => promote(to), flingMs);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (flinging.current || event.button !== 0) return;
    try {
      event.currentTarget.setPointerCapture(event.pointerId); // keep the drag when the pointer leaves the card
    } catch {}
    gesture.current = { x: event.clientX, y: event.clientY, samples: [{ t: event.timeStamp, x: 0, y: 0 }] };
    setTracking(true);
    pose(0, 0, true);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g) return;
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    g.samples = [...g.samples.filter((s) => event.timeStamp - s.t < 100), { t: event.timeStamp, x: dx, y: dy }];
    pose(dx, dy, true);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g) return;
    gesture.current = null;
    setTracking(false);
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;
    // Velocity over the last 100 ms, projected the way UIKit predicts a flick's end (≈ v × 0.5 s).
    const first = g.samples[0];
    const dt = Math.max(event.timeStamp - first.t, 1) / 1000;
    const px = dx + ((dx - first.x) / dt) * 0.5;
    const py = dy + ((dy - first.y) / dt) * 0.5;
    const moved = Math.hypot(dx, dy);
    if (moved < 4) return fling(exitVector); // a tap moves on, as in the app
    if (moved > swipeThreshold || Math.hypot(px, py) > flickThreshold) {
      return fling(Math.hypot(px, py) > 1 ? { x: px, y: py } : { x: dx, y: dy });
    }
    pose(0, 0, false); // spring back (the CSS transitions on .deck-* carry it home)
  }

  function onPointerCancel() {
    if (!gesture.current) return;
    gesture.current = null;
    setTracking(false);
    pose(0, 0, false);
  }

  function choose(i: number) {
    if (i !== active) fling(exitVector, i);
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = (active + step + count) % count;
    choose(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  const stack = [0, 1, 2].map((depth) => ({ depth, index: (active + depth) % count }));

  return (
    <div className="grid items-center gap-16 lg:grid-cols-[500px_1fr] lg:gap-20">
      <div className="flex flex-col">
        <Eyebrow>Why it works</Eyebrow>
        <h2 className="mt-5 text-headline">Built on how confidence is actually built.</h2>
        <p className="mt-5 text-[17px] leading-normal text-muted-strong">
          Six short ideas: the research, and how Cordo sees it.
        </p>
        <div
          role="tablist"
          aria-label="The six ideas"
          aria-orientation="vertical"
          onKeyDown={onTabKeyDown}
          className="mt-6 flex flex-col border-t border-hairline"
        >
          {whyCards.map((card, i) => {
            const selected = i === active;
            return (
              <button
                key={card.title}
                id={`${id}-tab-${i}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`${id}-card`}
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(i)}
                className="flex min-h-[52px] items-center gap-5 border-b border-hairline py-3.5 text-left transition-colors duration-200"
              >
                <span className={`w-5 text-[13px] ${selected ? "text-blue" : "text-muted-strong"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`text-[19px] tracking-[-0.02em] ${selected ? "text-ink" : "text-muted-strong hover:text-ink"}`}
                >
                  {card.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={`${id}-card`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        className="@container relative mx-auto aspect-[620/640] w-full max-w-[620px] select-none max-sm:aspect-[620/860]"
      >
        {stack
          .slice()
          .reverse()
          .map(({ depth, index }) => {
            const isFront = depth === 0;
            return (
              <div
                key={index}
                className="deck-enter absolute left-[14.5%] top-[7.8%] h-[84.4%] w-[71%]"
                style={{ zIndex: 3 - depth }}
                aria-hidden={!isFront}
              >
                <div ref={isFront ? frontTilt : undefined} className="deck-tilt size-full">
                  <div
                    ref={isFront ? frontMove : depth === 1 ? behind : undefined}
                    className={`deck-card relative size-full overflow-hidden rounded-tile ${
                      isFront ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""
                    }`}
                    style={
                      {
                        rotate: `${reduceMotion ? 0 : scatter[depth]}deg`,
                        "--reveal": isFront ? 1 : 0,
                        "--deck-tint": tint[depth],
                      } as CSSProperties
                    }
                    onPointerDown={isFront ? onPointerDown : undefined}
                    onPointerMove={isFront ? onPointerMove : undefined}
                    onPointerUp={isFront ? onPointerUp : undefined}
                    onPointerCancel={isFront ? onPointerCancel : undefined}
                  >
                    <CardFace card={whyCards[index]} index={index} />
                  </div>
                </div>
              </div>
            );
          })}
        <button type="button" onClick={() => fling(exitVector)} className="sr-only focus:not-sr-only">
          Next idea
        </button>
      </div>
    </div>
  );
}

/** The card's words; they show as the card's --reveal reaches them (front = 1, the rest 0 until dragged). */
function CardFace({ card, index }: { card: WhyCard; index: number }) {
  return (
    <div className="deck-face absolute inset-0 flex flex-col justify-between p-[4.5cqw]">
      <Mark className="pointer-events-none absolute -top-[6cqw] right-[-2cqw] w-[40cqw] text-ink opacity-[0.12]" />
      <div className="relative flex items-center justify-between text-[max(11px,2.1cqw)]">
        <span className="text-white/70">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
        <span className="rounded-tile bg-white/15 px-[1.45cqw] py-[0.8cqw] text-white">{card.tag}</span>
      </div>
      <div className="relative flex flex-col gap-[2.3cqw]">
        <p className="text-[max(19px,5.5cqw)] leading-[1.2] tracking-[-0.03em] text-white">{card.title}.</p>
        <p className="text-[max(13px,2.6cqw)] leading-[1.45] text-white/85">{card.detail}</p>
      </div>
    </div>
  );
}
