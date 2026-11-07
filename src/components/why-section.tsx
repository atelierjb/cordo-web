"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { BounceCards, type BounceHandle } from "./bounce-cards";
import { Mark } from "./mark";
import { PageDots } from "./page-dots";
import { Reveal } from "./reveal";
import { useTuning } from "./tuning";
import { Eyebrow } from "./ui";
import { whyCards, type WhyCard } from "@/content/why";

// Why it works: the four research ideas — the problem, the proof, why flipping back works, and
// evidence over pep talk (the app's other two, "How Cordo sees it", stay in content/why.ts and the
// app) — as cards in their original portrait proportions, put down as a loose fan under the heading
// (bounce-cards.tsx, after React Bits' BounceCards): they pop in as it comes into view, and the one
// you point at straightens and comes to the front while the others make room. On a phone it's a pile
// you leaf through with a tap, the app's page dots under it saying where you are (and taking you
// there). (tuning.ts › whyFan.)

const cards = whyCards.filter((card) => !card.ownView);
const count = cards.length;

export function WhySection() {
  const settings = useTuning("whyFan");
  const fan = useRef<BounceHandle>(null);
  const [front, setFront] = useState(0);
  const id = useId();

  function onDotKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = (front + step + count) % count;
    fan.current?.goTo(next);
    document.getElementById(`${id}-dot-${next}`)?.focus();
  }

  return (
    <div className="flex w-full flex-col items-center text-center">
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
          Each part of inCordo is grounded in well-documented research <br className="max-sm:hidden" />
          on memory, belief and performance.
        </p>
      </Reveal>

      <BounceCards
        ref={fan}
        id={`${id}-fan`}
        className="mt-6 w-full max-w-[1000px] text-left sm:mt-8"
        settings={settings}
        onFront={setFront}
        label="Why it works: four ideas. Point at a card, tap it, or tab to it, to bring it to the front."
        items={cards.map((card, i) => (
          <CardFace key={card.title} card={card} index={i} />
        ))}
      />
      {/* Phones: where you are in the pile. */}
      <PageDots
        className="mt-2 sm:hidden"
        count={count}
        active={front}
        label="The four ideas"
        dotId={(i) => `${id}-dot-${i}`}
        controls={`${id}-fan`}
        dotLabel={(i) => cards[i].title}
        onSelect={(i) => fan.current?.goTo(i)}
        onKeyDown={onDotKeyDown}
      />
    </div>
  );
}

/** One idea, sized to its card (container units): the tag and its number, then the title and the detail. */
function CardFace({ card, index }: { card: WhyCard; index: number }) {
  return (
    // The card is the container its units measure (cqw); its padding sits on the layer inside, since
    // a container's own padding can't be measured by itself.
    <article className="@container relative h-full overflow-hidden rounded-tile bg-blue text-white">
      <Mark className="pointer-events-none absolute -top-[9cqw] right-[-5cqw] w-[58cqw] text-ink opacity-[0.12]" />
      <div className="relative flex h-full flex-col justify-between p-[6.5cqw]">
        <div className="flex items-center justify-between gap-3 text-[max(11px,3.4cqw)]">
          <span className="rounded-tile bg-white/15 px-[2.4cqw] py-[1.3cqw]">{card.tag}</span>
          <span className="text-white/70">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>
        <div className="flex flex-col gap-[3.4cqw]">
          <h3 className="text-[max(19px,7.2cqw)] leading-[1.15] tracking-[-0.03em]">{card.title}.</h3>
          <p className="text-[max(13px,4.1cqw)] leading-[1.45] text-white/85">{card.detail}</p>
        </div>
      </div>
    </article>
  );
}
