"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type CSSProperties } from "react";
import { Mark } from "./mark";
import { Reveal } from "./reveal";
import { useTuning } from "./tuning";
import { Eyebrow } from "./ui";
import { whyCards, type WhyCard } from "@/content/why";

// Why it works: the four research ideas as stacking cards (after Fancy Components' Stacking Cards) —
// the ones that make the case: the problem, the proof, why flipping back works, and evidence over pep
// talk. (The app's other two, "How Cordo sees it", stay in content/why.ts and the app.) Each card
// pins as it reaches the middle of the viewport, a step lower than the one before, and the next slides
// up over it; the ones beneath shrink a little from their top edge as you scroll on, so their tops
// peek out above as a pile. The pinning is CSS (position: sticky); only the shrink follows the scroll
// in JS. Blue; a card of Cordo's own view, if one is added back, is night. Reduce Motion: the cards
// still stack, without the shrink.

const cards = whyCards.filter((card) => !card.ownView);
const count = cards.length;

export function WhySection() {
  const stack = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: stack, offset: ["start start", "end end"] });
  const { scaleStep, peek } = useTuning("whyCards");

  return (
    <div className="flex flex-col items-center text-center">
      <Reveal>
        <Eyebrow>Why it works</Eyebrow>
      </Reveal>
      <Reveal order={1}>
        <h2 className="mt-5 text-headline">
          Built on how confidence <br className="max-sm:hidden" />
          is actually built.
        </h2>
      </Reveal>
      <Reveal order={2}>
        <p className="mt-5 text-body text-muted-strong">Four short ideas from the research.</p>
      </Reveal>

      {/* --card-h: every card's height; each pins at the middle of the viewport, `peek` px lower than the
          one before (the pile's height kept clear of the top). */}
      <ol
        ref={stack}
        className="mt-12 flex w-full max-w-[1000px] flex-col gap-[18svh] text-left [--card-h:min(480px,70svh)] sm:[--card-h:min(440px,64svh)]"
        style={{ "--peek": `${peek}px`, "--pile": `${peek * (count - 1)}px` } as CSSProperties}
      >
        {cards.map((card, i) => (
          <StackedCard key={card.title} card={card} index={i} progress={scrollYProgress} scaleStep={scaleStep} />
        ))}
        {/* Room after the last card, so it pins too and the finished pile holds a moment before the
            stack scrolls on. A spacer, not a margin: a pinned card's margin must stay inside the list
            too, so a margin would make the last card let go sooner, not later. */}
        <li aria-hidden className="h-[12svh]" />
      </ol>
    </div>
  );
}

/** One card: pinned a step lower than the one before, shrinking as the ones after it come over. */
function StackedCard({
  card,
  index,
  progress,
  scaleStep,
}: {
  card: WhyCard;
  index: number;
  progress: MotionValue<number>;
  scaleStep: number;
}) {
  const reduceMotion = useReducedMotion();
  // From when it pins (its share of the way through) to the end, down a step for each card after it.
  const scale = useTransform(progress, [index / count, 1], [1, 1 - (count - 1 - index) * scaleStep]);
  const transform = useTransform(scale, (s) => (reduceMotion ? "none" : `scale(${s})`));
  const night = card.ownView;

  return (
    <li
      className="sticky"
      style={{ top: `calc(max(24px, (100svh - var(--card-h) - var(--pile)) / 2) + ${index} * var(--peek))` }}
    >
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
        <div className="relative flex items-center justify-between gap-4 text-sm">
          <span className="text-white/70">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <span className="rounded-tile bg-white/15 px-2.5 py-1.5">{card.tag}</span>
        </div>
        <div className="relative flex max-w-[640px] flex-col gap-4">
          <h3 className="text-card">{card.title}.</h3>
          <p className="text-body text-white/85">{card.detail}</p>
        </div>
      </motion.article>
    </li>
  );
}
