"use client";

import { useEffect, useRef, useState } from "react";
import { onIntro, prefersReducedMotion } from "./intro";
import { useTuning } from "./tuning";

// The hero's E·S·P indicators walk through a deposit, in the app's three indicator states:
// empty (grey outline) → current (filled blue) → banked (blue outline). All empty, then E current,
// then E banked while S is current, then P current — and round again. Reduce Motion: the still
// pose from the board (S current between two banked rings).
//
// The ring that's current is announced on the section around it (`data-esp-current`: 0 E, 1 S, 2 P,
// none while all are empty), so words elsewhere in the hero can follow it — the hero paragraph's
// "effort", "success" and "progress" light up in turn (globals.css › [data-esp-word]).

type State = "empty" | "current" | "banked";
const fields = ["E", "S", "P"] as const;
const steps: State[][] = [
  ["empty", "empty", "empty"],
  ["current", "empty", "empty"],
  ["banked", "current", "empty"],
  ["banked", "banked", "current"],
];
const still: State[] = ["banked", "current", "banked"];

const look: Record<State, string> = {
  empty: "border-muted bg-transparent text-muted-strong",
  current: "border-blue bg-blue text-white",
  banked: "border-blue bg-blue-tint text-blue",
};

export function EspRings() {
  const [step, setStep] = useState<number | null>(null);
  const { stepMs } = useTuning("rings");
  const rings = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let timer = 0;
    const stopIntro = onIntro(() => {
      setStep((s) => s ?? 0);
      timer = window.setInterval(() => {
        if (!document.hidden) setStep((s) => ((s ?? 0) + 1) % steps.length);
      }, stepMs);
    });
    return () => {
      stopIntro();
      window.clearInterval(timer);
    };
  }, [stepMs]);

  const states = step === null ? still : steps[step];

  // Only while it walks: the still pose (Reduce Motion, before the intro) lights no words.
  const current = step === null ? -1 : states.indexOf("current");
  useEffect(() => {
    const section = rings.current?.closest("section");
    if (!section) return;
    if (current < 0) delete section.dataset.espCurrent;
    else section.dataset.espCurrent = String(current);
  }, [current]);

  return (
    <div ref={rings} className="flex gap-1.5" aria-hidden>
      {fields.map((field, i) => (
        <span
          key={field}
          className={`inline-flex size-[26px] items-center justify-center rounded-full border text-xs transition-colors duration-500 ease-out ${look[states[i]]}`}
        >
          {field}
        </span>
      ))}
    </div>
  );
}
