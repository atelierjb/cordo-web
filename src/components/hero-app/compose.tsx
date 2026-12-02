"use client";

import { useState } from "react";
import { useHeroData } from "./hero-data";
import { color, fieldNames, fieldOrder, Indicator, pt, radius, type, type Field } from "./parts";

// The (+)'s sheet: a deposit, as the app's ritual asks for one, cut down to a tap or two. Each
// field (the app's prompt for it) comes with the line it'll bank, so what turns up in Deposits and
// the Stack afterwards is what was picked here. Tick one or more, then Bank it.

const prompts: Record<Field, string> = {
  E: "The effort you gave",
  S: "A success you had",
  P: "A bit of progress you made",
};

export function Compose({ onBank }: { onBank: (fields: Field[]) => void }) {
  const { todaysLines } = useHeroData();
  const [chosen, setChosen] = useState<Field[]>([]);
  const toggle = (f: Field) => setChosen((c) => (c.includes(f) ? c.filter((x) => x !== f) : [...c, f]));

  return (
    <>
      <p className="px-[2px]" style={type.heading}>
        What did you do today?
      </p>
      <p className="mt-[5px] mb-[16px] px-[2px]" style={{ ...type.footnote, color: color.muted }}>
        Bank one thing. Tick what it holds.
      </p>
      <div className="flex flex-col" style={{ gap: pt(6) }}>
        {fieldOrder.map((f) => {
          const on = chosen.includes(f);
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(f)}
              className="hero-app-press flex items-start text-left"
              style={{
                gap: 11,
                padding: `${pt(12)}px ${pt(14)}px`,
                borderRadius: radius,
                background: color.tile,
                boxShadow: on ? `inset 0 0 0 1px ${color.blue}` : "none",
              }}
            >
              <Indicator field={f} state={on ? "current" : "empty"} />
              <span className="flex flex-col" style={{ gap: 3 }}>
                <span className="sr-only">{fieldNames[f]}: </span>
                <span style={{ ...type.subheadline, letterSpacing: -0.2 }}>{prompts[f]}</span>
                <span style={{ ...type.footnote, color: color.muted }}>{todaysLines[f]}</span>
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => onBank(fieldOrder.filter((f) => chosen.includes(f)))}
        disabled={!chosen.length}
        className="hero-app-press mt-[14px] w-full text-white disabled:opacity-35"
        style={{ ...type.subheadline, height: pt(52), borderRadius: radius, background: color.ink }}
      >
        Bank it
      </button>
    </>
  );
}
