"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { Mark } from "./mark";
import { Reveal } from "./reveal";
import { useTuning } from "./tuning";
import { Eyebrow } from "./ui";
import { whyCards, type WhyCard } from "@/content/why";

// Why it works: the four research ideas as stacking cards (after Fancy Components' Stacking Cards) —
// the ones that make the case: the problem, the proof, why flipping back works, and evidence over pep
// talk. (The app's other two, "How Cordo sees it", stay in content/why.ts and the app.) The heading
// and the first card pin together, centred in the viewport, and stay put; the other cards slide up
// from below and land on the first, each a step lower so the tops of the ones beneath peek out as a
// pile. Nothing that has landed moves: the cards beneath only shrink a little from their top edge as
// each new one comes over. The pinning is CSS (position: sticky); only the shrink follows the scroll
// in JS. Blue; a card of Cordo's own view, if one is added back, is night. Reduce Motion: the cards
// still pile up, without the shrink.

const cards = whyCards.filter((card) => !card.ownView);
const count = cards.length;

/** The page scroll (px) at which each card lands, and how far a card travels to cover the one before. */
type Timing = { lands: number[]; cover: number };

export function WhySection() {
  const root = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLDivElement>(null);
  const rest = useRef<HTMLOListElement>(null);
  const { scrollY } = useScroll();
  const { scaleStep, peek } = useTuning("whyCards");
  const timing = useRef<Timing | null>(null);

  // Measured, then handed to CSS: how tall the pinned block (heading + first card + room for the pile)
  // is, so it can be centred, and where the first card sits in it, so the others land on it. And, for
  // the shrink, the page scroll at which each card lands. Written straight to the DOM and a ref: none
  // of it needs a render.
  useEffect(() => {
    const box = root.current;
    const block = pin.current;
    const card = first.current;
    const list = rest.current;
    if (!box || !block || !card || !list) return;
    const measure = () => {
      box.style.setProperty("--pin-h", `${block.offsetHeight}px`);
      box.style.setProperty("--card-at", `${card.offsetTop}px`);
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      const start = list.getBoundingClientRect().top + window.scrollY;
      const items = [...list.children].filter((li) => !li.hasAttribute("aria-hidden")) as HTMLElement[];
      let natural = 0;
      const lands = [0];
      for (const li of items) {
        lands.push(start + natural - (parseFloat(getComputedStyle(li).top) || 0));
        natural += li.offsetHeight + gap;
      }
      timing.current = { lands, cover: card.offsetHeight };
      // Where each card lands, for the ground's turn to night (hero-backdrop.tsx, counted in cards):
      // the first when the heading block pins, the others from above.
      const pinned = block.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(block).top) || 0);
      box.dataset.nightLands = [pinned, ...lands.slice(1)].map(Math.round).join(",");
    };
    measure();
    // The page above can change height too (fonts, images), which moves where the stack starts.
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    resize.observe(block);
    window.addEventListener("resize", measure);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const card = (i: number) => (
    <StackedCard card={cards[i]} index={i} scroll={scrollY} timing={timing} scaleStep={scaleStep} />
  );

  return (
    // --pin-top: where the pinned block sits, centred. Each card is as tall as --card-h, and every one
    // keeps the same bottom edge (padding below the higher ones), so the whole pile lets go together.
    <div
      ref={root}
      className="night-fade relative flex w-full flex-col items-center [--card-h:min(420px,58svh)] sm:[--card-h:min(440px,58svh)]"
      style={
        {
          "--peek": `${peek}px`,
          "--pile": `${peek * (count - 1)}px`,
          "--pin-top": "max(16px, (100svh - var(--pin-h, 760px)) / 2)",
        } as CSSProperties
      }
    >
      <div
        ref={pin}
        className="sticky top-[var(--pin-top)] flex w-full flex-col items-center pb-[var(--pile)] text-center"
      >
        <Reveal>
          <Eyebrow>Why it works</Eyebrow>
        </Reveal>
        <Reveal order={1}>
          <h2 className="mt-5 text-headline">
            A practice shaped by <br className="max-sm:hidden" />
            how confidence is built.
          </h2>
        </Reveal>
        <Reveal order={2}>
          <p className="mt-5 text-body text-muted-strong">
            inCordo is a daily practice for building confidence. <br className="max-sm:hidden" />
            It’s shaped around research and proven concepts.
          </p>
        </Reveal>
        <div ref={first} className="mt-8 w-full max-w-[1000px] text-left sm:mt-12">
          {card(0)}
        </div>
      </div>

      <ol ref={rest} className="mt-[18svh] flex w-full max-w-[1000px] flex-col gap-[18svh] text-left">
        {cards.slice(1).map((c, n) => {
          const i = n + 1;
          return (
            <li
              key={c.title}
              className="sticky"
              style={{
                top: `calc(var(--pin-top) + var(--card-at, 200px) + ${i} * var(--peek))`,
                paddingBottom: `calc(${count - 1 - i} * var(--peek))`,
              }}
            >
              {card(i)}
            </li>
          );
        })}
        {/* Room after the last card, so the finished pile holds a moment before the section scrolls on.
            A spacer, not a margin: a pinned card's margin must stay inside the list too, so a margin
            would make the cards let go sooner, not later. */}
        <li aria-hidden className="h-[12svh]" />
      </ol>
    </div>
  );
}

/** One card: once landed, it stays put, shrinking a step from its top edge as each card after it comes over. */
function StackedCard({
  card,
  index,
  scroll,
  timing,
  scaleStep,
}: {
  card: WhyCard;
  index: number;
  scroll: MotionValue<number>;
  timing: RefObject<Timing | null>;
  scaleStep: number;
}) {
  const reduceMotion = useReducedMotion();
  const transform = useTransform(scroll, (y) => {
    const t = timing.current;
    if (!t || reduceMotion) return "none";
    // How many cards have come over this one: each counts from 0 to 1 while it covers it.
    let over = 0;
    for (let j = index + 1; j < count; j++) over += Math.min(1, Math.max(0, (y - t.lands[j]) / t.cover + 1));
    return `scale(${1 - over * scaleStep})`;
  });
  const night = card.ownView;

  return (
    <motion.article
      style={{ transform }}
      className={`@container relative flex h-[var(--card-h)] origin-top flex-col justify-between overflow-hidden rounded-tile p-6 shadow-[0_-12px_32px_-18px_rgba(22,26,34,0.45)] sm:p-9 ${
        night ? "bg-night text-white" : "bg-blue text-white"
      }`}
    >
      <Mark
        className={`pointer-events-none absolute -top-[8cqw] right-[-4cqw] w-[44cqw] max-sm:w-[70cqw] ${
          night ? "text-white opacity-[0.06]" : "text-ink opacity-[0.12]"
        }`}
      />
      <div className="relative flex items-center justify-between gap-4 text-sm max-sm:text-xs">
        <span className="rounded-tile bg-white/15 px-2.5 py-1.5 max-sm:px-2 max-sm:py-1">{card.tag}</span>
        <span className="text-white/70">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
      </div>
      <div className="relative flex max-w-[640px] flex-col gap-4">
        <h3 className="text-card max-sm:text-[1.625rem]">{card.title}.</h3>
        <p className="text-body text-white/85">{card.detail}</p>
      </div>
    </motion.article>
  );
}
