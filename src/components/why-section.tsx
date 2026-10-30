"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { CardStack, type CardStackHandle } from "./card-stack";
import { Mark } from "./mark";
import { Eyebrow } from "./ui";
import { whyCards, type WhyCard } from "@/content/why";

// Why it works: the index of the six ideas beside a pile of their cards (CardStack, adapted from
// React Bits' Stack). Drag or flick the top card and it's thrown just clear of the pile and tucks in
// underneath; a click does the same; picking an idea in the index brings its card up. The pile also
// moves on by itself every few seconds — paused on hover, while you drag, while the section has
// focus, when it's off screen or the tab is hidden, and always under Reduce Motion.

const count = whyCards.length;
const autoplayMs = 6000;
/** Clicks and autoplay throw toward the empty side, away from the index. */
const exit: [number, number] = [1, -0.35];

export function WhySection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(true);
  const stack = useRef<CardStackHandle>(null);
  const section = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let onScreen = false;
    let focused = false;
    const update = () => setPaused(!onScreen || focused || document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        update();
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    const onFocusIn = () => {
      focused = true;
      update();
    };
    const onFocusOut = (event: FocusEvent) => {
      focused = el.contains(event.relatedTarget as Node | null);
      update();
    };
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  function onTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = (active + step + count) % count;
    stack.current?.goTo(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return (
    <div ref={section} className="grid items-center gap-16 lg:grid-cols-[500px_1fr] lg:gap-20">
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
                onClick={() => stack.current?.goTo(i)}
                className="flex min-h-[52px] items-center gap-5 border-b border-hairline py-3.5 text-left"
              >
                <span className={`w-5 text-[13px] transition-colors duration-200 ${selected ? "text-blue" : "text-muted-strong"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`text-[19px] tracking-[-0.02em] transition-colors duration-200 ${
                    selected ? "text-ink" : "text-muted-strong hover:text-ink"
                  }`}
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
        className="@container relative mx-auto aspect-[620/640] w-full max-w-[620px] max-sm:aspect-[620/860]"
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
