"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { CardStack, type CardStackHandle } from "./card-stack";
import { Mark } from "./mark";
import { PageDots } from "./page-dots";
import { useDeckPause } from "./use-deck-pause";
import { Eyebrow } from "./ui";
import { whyCards, type WhyCard } from "@/content/why";

// Why it works: the six ideas as a pile of cards (CardStack, adapted from React Bits' Stack), centred
// under the heading, with the app's page dots beneath. Drag or flick the top card and it's thrown
// just clear of the pile and tucks in underneath; a click does the same; a dot brings its card up.
// The pile also moves on by itself every few seconds — paused on hover, while you drag, while the
// section has focus, when it's off screen or the tab is hidden, and always under Reduce Motion.

const count = whyCards.length;
const autoplayMs = 6000;
/** Clicks and autoplay throw up and to the right. */
const exit: [number, number] = [1, -0.35];

export function WhySection() {
  const [active, setActive] = useState(0);
  const stack = useRef<CardStackHandle>(null);
  const section = useRef<HTMLDivElement>(null);
  const paused = useDeckPause(section);
  const id = useId();

  function onDotKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = (active + step + count) % count;
    stack.current?.goTo(next);
    document.getElementById(`${id}-dot-${next}`)?.focus();
  }

  return (
    <div ref={section} className="flex flex-col items-center text-center">
      <Eyebrow>Why it works</Eyebrow>
      <h2 className="mt-5 text-headline">
        Built on how confidence <br className="max-sm:hidden" />
        is actually built.
      </h2>
      <p className="mt-5 text-body text-muted-strong">Six short ideas: the research, and how Cordo sees it.</p>

      <div
        id={`${id}-card`}
        role="tabpanel"
        aria-labelledby={`${id}-dot-${active}`}
        className="@container relative mx-auto mt-12 aspect-[620/640] w-full max-w-[620px] text-left max-sm:aspect-[620/860]"
      >
        <div className="absolute left-[14.5%] top-[7.8%] h-[84.4%] w-[71%]">
          <CardStack
            ref={stack}
            cards={whyCards.map((card, i) => (
              <CardFace key={card.title} card={card} index={i} />
            ))}
            visible={3}
            spread={0.7}
            depth={0.5}
            tilt={18}
            threshold={110}
            speed={0.85}
            sendToBackOnClick
            autoplay
            autoplayDelay={autoplayMs}
            pauseOnHover
            paused={paused}
            exit={exit}
            veilColor="#ffffff"
            shadow="0 12px 32px -12px rgba(22, 26, 34, 0.35)"
            onChange={setActive}
            label="Why it works cards. Press Enter or an arrow key for the next idea."
          />
        </div>
      </div>

      <PageDots
        className="mt-4"
        count={count}
        active={active}
        label="The six ideas"
        dotId={(i) => `${id}-dot-${i}`}
        controls={`${id}-card`}
        dotLabel={(i) => whyCards[i].title}
        onSelect={(i) => stack.current?.goTo(i)}
        onKeyDown={onDotKeyDown}
      />
    </div>
  );
}

function CardFace({ card, index }: { card: WhyCard; index: number }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-between bg-blue p-[4.5cqw]">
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
