"use client";

import { ArrowUpRight, Info } from "lucide-react";
import { CardStack } from "../card-stack";
import { useTuning } from "../tuning";
import { dateOf, type Deposit, type Line } from "./data";
import { useHeroData } from "./hero-data";
import { color, Dot, fieldNames, Header, IconButton, Indicator, pt, radius, type } from "./parts";

// Stack (StackDeckView.swift): your own evidence handed back, one line at a time. The page's card
// pile (card-stack.tsx: drag, flick or tap the top card to send it under), with the cards drawn as
// the app's StackCardView: the focus area's dot and name, the field and the line, big, then the
// date and the deposit's number. Lines banked with the (+) go on top.

export type StackCardData = Line & Pick<Deposit, "seq" | "month" | "day">;

/** The pile's box: inset from the screen's edges so the scatter behind has room. */
const deck = { left: pt(40), top: 186, width: 393 - 2 * pt(40), height: 470 };

export function Stack({ cards }: { cards: StackCardData[] }) {
  const { spread, depth, tilt, speed } = useTuning("flipBackStack");
  return (
    <>
      <Header title="Stack">
        <IconButton label="About Stack">
          <Info size={pt(18)} strokeWidth={1.6} />
        </IconButton>
      </Header>
      <div className="absolute" style={deck}>
        <CardStack
          // A new card means a new pile, from the top.
          key={cards.length}
          cards={cards.map((card) => (
            <StackCard key={`${card.seq}-${card.field}`} {...card} />
          ))}
          visible={3}
          spread={spread}
          depth={depth}
          tilt={tilt}
          threshold={80}
          speed={speed}
          sendToBackOnClick
          exit={[-1, -0.35]}
          veilColor="#ffffff"
          radius={radius}
          shadow="0 10px 30px -10px rgba(0, 0, 0, 0.2)"
          label="Your Stack: lines from past deposits. Press Enter or an arrow key for the next one."
        />
      </div>
    </>
  );
}

function StackCard({ field, text, area, seq, month, day }: StackCardData) {
  const { dotOf } = useHeroData();
  const label = { ...type.caption, color: color.muted };
  return (
    <div
      className="absolute inset-0 flex flex-col justify-between"
      style={{ padding: pt(22), borderRadius: radius, background: color.tile, boxShadow: `inset 0 0 0 1px ${color.hairline}` }}
    >
      <div className="flex items-center justify-between" style={label}>
        <span className="flex items-center" style={{ gap: pt(6) }}>
          <Dot fill={dotOf(area)} />
          {area}
        </span>
        <ArrowUpRight aria-hidden size={pt(13)} strokeWidth={1.8} color={color.ink} />
      </div>
      <div className="flex flex-col" style={{ gap: pt(12) }}>
        <span className="flex items-center" style={{ gap: pt(6), ...type.footnote, color: color.muted }}>
          <Indicator field={field} state="banked" size={16} />
          {fieldNames[field]}
        </span>
        <p style={type.title}>{text}</p>
      </div>
      <div className="flex items-baseline justify-between" style={label}>
        <span>{dateOf({ month, day })}</span>
        <span>#{seq}</span>
      </div>
    </div>
  );
}
