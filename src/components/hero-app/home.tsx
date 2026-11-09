"use client";

import type { AnimationPlaybackControls } from "motion";
import { useImperativeHandle, useRef, type Ref } from "react";
import { Mark } from "../mark";
import { popOnce } from "../ticking-balance";
import { useTuning } from "../tuning";
import { BookIcon, SlidersIcon } from "./icons";
import { box, color, fieldNames, Indicator, onBaseline, type Field } from "./parts";
import { veilAt } from "./turn";

// Home, drawn to match the render exactly: every position and colour here is measured from frame
// 119, un-warped to points, so the phone turns with it just as it did with the render's own. The
// balance on brand blue, the three E·S·P tiles beneath it, low on the screen as in the app
// (HomeView.swift); while the phone turns, the render's count-up (turn.ts).

type Popping = { current: AnimationPlaybackControls | null };

export type HomeHandle = {
  /** The balance and the tiles a deposit touched count it, each with the app's pop. */
  pop: (fields: Field[]) => void;
  /** Stops any pop and puts the numbers back to size. */
  reset: () => void;
  /** The render's turn, at this frame (turn.ts): the card's paleness. */
  turn: (frame: number) => void;
};

const tiles: { id: Field; left: number }[] = [
  { id: "E", left: 21.25 },
  { id: "S", left: 140 },
  { id: "P", left: 258.5 },
];

export function Home({ counts, ref }: { counts: Record<"total" | Field, number>; ref: Ref<HomeHandle> }) {
  const totalNumber = useRef<HTMLSpanElement>(null);
  const tileNumbers = useRef<Record<Field, HTMLSpanElement | null>>({ E: null, S: null, P: null });
  /** The pops running, each handing over from its ease-up to its spring (ticking-balance.tsx). */
  const pops = useRef<Popping[]>([]);
  /** Washes the card's blue toward the ground, as the render's early frames have it. */
  const veil = useRef<HTMLDivElement>(null);
  const pop = useTuning("balance");

  useImperativeHandle(
    ref,
    () => ({
      pop: (fields) => {
        pops.current = [totalNumber.current, ...fields.map((f) => tileNumbers.current[f])].map((el) => {
          const running: Popping = { current: null };
          popOnce(el, running, pop);
          return running;
        });
      },
      reset: () => {
        pops.current.forEach((p) => p.current?.stop());
        for (const el of [totalNumber.current, ...Object.values(tileNumbers.current)]) if (el) el.style.transform = "";
      },
      turn: (frame) => {
        if (veil.current) veil.current.style.opacity = String(veilAt(frame));
      },
    }),
    [pop],
  );

  return (
    <>
      {/* Header: the mark, then Why it works and Settings. */}
      <div aria-hidden>
        <span style={{ ...box(23.25, 65.6, 25.5, 24.4), color: color.ink }}>
          <Mark className="block size-full" />
        </span>
        <BookIcon style={{ ...box(312.5, 70.5, 19.25, 15.4), color: color.ink }} />
        <SlidersIcon style={{ ...box(354.5, 71.25, 17.3, 14.4), color: color.ink }} />
      </div>

      {/* Total deposits, on brand blue with the mark faintly behind. */}
      <div style={{ ...box(21.5, 577.5, 350.25, 76.25), color: "#fff" }}>
        <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[3.5px]" style={{ background: color.blue }}>
          {/* The app's BrandMark watermark, placed where the render has it (fitted to its pixels). */}
          <Mark className="absolute top-[-16px] left-[6px] w-[133px] text-white opacity-[0.06]" />
          <div ref={veil} className="absolute inset-0 opacity-0" style={{ background: color.ground }} />
        </div>
        <span style={{ ...onBaseline(10.7, 20.8), left: 11.4 }}>Total deposits</span>
        <p style={{ ...onBaseline(63, 62.2), right: 13.9, letterSpacing: -2 }} aria-live="polite">
          <span className="sr-only">Balance: </span>
          <span ref={totalNumber} className="block origin-bottom-right">
            {counts.total}
          </span>
        </p>
      </div>

      {/* The three E·S·P tiles: how many lines each holds. */}
      {tiles.map(({ id, left }) => (
        <div key={id} className="rounded-[3.5px]" style={{ ...box(left, 659, 113.75, 102), background: color.tile }}>
          <Indicator field={id} state="banked" style={{ position: "absolute", left: 11, top: 10.7 }} />
          <p style={{ ...onBaseline(24.5, 92.2), left: 12.6, letterSpacing: -0.86 }}>
            <span className="sr-only">{fieldNames[id]}: </span>
            <span ref={(el) => void (tileNumbers.current[id] = el)} className="inline-block origin-bottom-left">
              {counts[id]}
            </span>
            {/* The space is in the small size, so the gap stays the render's 4.5 pt. */}
            <span className="ml-[1.8px] text-[10.7px] tracking-normal" style={{ color: color.muted }}>
              {" "}
              lines
            </span>
          </p>
        </div>
      ))}
    </>
  );
}
