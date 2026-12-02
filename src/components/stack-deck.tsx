"use client";

import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { CardStack } from "./card-stack";
import { useTuning } from "./tuning";
import { useDeckPause } from "./use-deck-pause";
import { focusDots, stackSlots } from "./focus";
import type { Field, LandingContent } from "@/content/landing";

// The Stack section's deck: a pile of cards (CardStack — drag, flick or click the top
// card to send it under; it moves on by itself every few seconds), drawn like the app's Stack cards:
// focus dot + area top-left, ↗ top-right, the field and its evidence, "#247" bottom-left and the date
// bottom-right, on a plain white tile — the focus colour is only the dot. Sizes are shares of the 620-wide deck (cqw).

const fieldName = { E: "Effort", S: "Success", P: "Progress" } as const;
/** Clicks and autoplay throw up and to the left. */
const exit: [number, number] = [-1, -0.35];

export function StackDeck({
  areas,
  deposits,
}: {
  /** The page's focus areas and its five cards (content/landing.ts › areas, flipBack.stack); each
   *  card's number and date are its slot's (focus.ts). */
  areas: LandingContent["areas"];
  deposits: LandingContent["flipBack"]["stack"];
}) {
  const section = useRef<HTMLDivElement>(null);
  const paused = useDeckPause(section);
  const { spread, depth, tilt, speed, autoplayMs } = useTuning("flipBackStack");

  return (
    <div ref={section} className="@container relative mx-auto aspect-[620/640] w-full max-w-[620px] max-sm:aspect-[620/720]">
      {/* The pile's box: nearly the full width on a phone. */}
      <div className="absolute left-[14.5%] top-[7.8%] h-[84.4%] w-[71%] max-sm:left-[6%] max-sm:top-[5%] max-sm:h-[90%] max-sm:w-[88%]">
        <CardStack
          cards={deposits.map(({ area, field, line }, i) => (
            <StackCard key={stackSlots[i].seq} area={areas[area]} dot={focusDots[area]} field={field} line={line} {...stackSlots[i]} />
          ))}
          visible={3}
          spread={spread}
          depth={depth}
          tilt={tilt}
          threshold={110}
          speed={speed}
          sendToBackOnClick
          autoplay
          autoplayDelay={autoplayMs}
          pauseOnHover
          paused={paused}
          exit={exit}
          veilColor="#ffffff"
          shadow="0 10px 36px -8px rgba(0, 0, 0, 0.18)"
          label="Stack cards: deposits from the past. Press Enter or an arrow key for the next one."
        />
      </div>
    </div>
  );
}

function StackCard({ area, dot, field, line, seq, date }: { area: string; dot: string; field: Field; line: string; seq: number; date: string }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-between rounded-tile border border-hairline bg-tile p-[4.5cqw]">
      <div className="flex items-center justify-between text-[max(11px,1.95cqw)] text-muted-strong">
        <span className="flex items-center gap-[1.2cqw]">
          <span className="size-[1.3cqw] min-h-1.5 min-w-1.5 rounded-full" style={{ background: dot }} />
          {area}
        </span>
        <ArrowUpRight aria-hidden className="size-[max(12px,2.2cqw)] text-ink" strokeWidth={1.75} />
      </div>
      <div className="flex flex-col gap-[2cqw]">
        <span className="flex items-center gap-[1cqw] text-[max(11px,1.95cqw)] text-muted-strong">
          <span className="inline-flex size-[max(14px,2.6cqw)] items-center justify-center rounded-full border border-blue bg-blue-tint text-[max(8px,1.4cqw)] text-blue">
            {field}
          </span>
          {fieldName[field]}
        </span>
        <p className="text-[max(18px,5.5cqw)] leading-[1.2] tracking-[-0.03em] text-ink">{line}</p>
      </div>
      <div className="flex items-baseline justify-between text-[max(11px,1.95cqw)] text-muted-strong">
        <span>#{seq}</span>
        <span>{date}</span>
      </div>
    </div>
  );
}
