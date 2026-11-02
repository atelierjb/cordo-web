"use client";

import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";

// Three short prompts, as one sentence that answers the problem above it ("So before it fades, jot
// down: the effort you gave, a success you had, a bit of progress you made."), each prompt's key word
// highlighted, over three cards: the field's ring and name at the top, what it asks for written out
// beneath. On a wide screen it moves through them one at a time: the current phrase, its word and its
// card are at full strength while the others step back, and the card's explanation types itself in. Hovering or
// focusing a column picks it (and holds it there). On narrow screens, under Reduce Motion and without
// JavaScript, all three show at once. Prompts follow ESPCore's EvidenceField.

const prompts = [
  {
    field: "E",
    before: "the ",
    word: "effort",
    after: " you gave,",
    name: "Effort",
    line: "What you gave counts, even if it didn’t land. Showing up for the hard thing is evidence too.",
  },
  {
    field: "S",
    before: "a ",
    word: "success",
    after: " you had,",
    name: "Success",
    line: "What went right, big or small — a yes, a reply, a thing that finally worked.",
  },
  {
    field: "P",
    before: "a bit of ",
    word: "progress",
    after: " you made.",
    name: "Progress",
    line: "How you moved forward, however small — measured against before, not against anyone else.",
  },
] as const;

const stepMs = 4200;
/** A character's turn in the typing, in ms. */
const typeMs = 16;

const wide = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(wide);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function EspPrompts() {
  /** Cycling only on a wide screen with motion; otherwise every prompt is "current". */
  const cycling = useSyncExternalStore(subscribe, () => window.matchMedia(wide).matches, () => false);
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!cycling || held || !onScreen) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % prompts.length);
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [cycling, held, onScreen]);

  const isOn = (i: number) => !cycling || i === active;
  const pick = (i: number) => {
    setActive(i);
    setHeld(true);
  };

  return (
    <div ref={root} className="esp-prompts flex w-full flex-col items-center" data-cycling={cycling}>
      <h2 className="max-w-[980px] text-headline">
        So before it fades, jot down:{" "}
        {prompts.map(({ before, word, after }, i) => (
          <Fragment key={word}>
            {/* On a wide screen each phrase stays on one line, so a highlight never breaks mid-phrase. */}
            <span
              className={`transition-colors duration-300 ease-out lg:whitespace-nowrap ${isOn(i) ? "text-ink" : "text-muted"}`}
            >
              {before}
              <span className="relative isolate inline-block">
                <span
                  className={`transition-colors duration-300 ease-out ${isOn(i) ? "text-blue" : "text-muted"}`}
                >
                  {word}
                </span>
                {/* The highlight behind the word: blue tint when current, a faint tile when not. */}
                <span
                  aria-hidden
                  className={`absolute -inset-x-1.5 top-1/2 -z-10 h-[0.92em] -translate-y-[46%] rounded-tile transition-colors duration-300 ease-out ${
                    isOn(i) ? "bg-blue-tint" : "bg-ink/5"
                  }`}
                />
              </span>
              {after}
            </span>
            {i < prompts.length - 1 ? " " : null}
          </Fragment>
        ))}
      </h2>
      <p className="mt-5 text-body text-muted-strong">Answer one. That’s a deposit.</p>

      <div className="mt-14 grid w-full gap-10 lg:grid-cols-3 lg:gap-6" onMouseLeave={() => setHeld(false)}>
        {prompts.map((p, i) => (
          <div
            key={p.field}
            className="esp-prompt flex flex-col"
            data-on={isOn(i)}
            onMouseEnter={() => cycling && pick(i)}
            onFocus={() => cycling && pick(i)}
            onBlur={() => setHeld(false)}
          >
            {/* The field's ring and name, and what it asks for written out beneath. */}
            <div
              tabIndex={cycling ? 0 : undefined}
              className={`flex min-h-[230px] flex-col justify-between gap-8 rounded-tile border bg-tile p-6 text-left outline-offset-4 transition-[opacity,border-color] duration-300 ease-out ${
                isOn(i) ? "border-hairline opacity-100" : "border-transparent opacity-55"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span
                  aria-hidden
                  className={`inline-flex size-[26px] items-center justify-center rounded-full border text-xs transition-colors duration-300 ease-out ${
                    isOn(i) ? "border-blue bg-blue text-white" : "border-muted text-muted-strong"
                  }`}
                >
                  {p.field}
                </span>
                <h3 className="text-[19px] tracking-[-0.02em]">{p.name}</h3>
              </span>
              <p aria-label={p.line} className="esp-type text-[20px] leading-[1.35] tracking-[-0.02em]">
                {/* Keyed by the cycle, so the typing starts over each time this one comes round. */}
                <span aria-hidden key={cycling && i === active ? `on-${active}` : "off"}>
                  {[...p.line].map((char, c) => (
                    <span key={c} style={{ animationDelay: `${c * typeMs}ms` }}>
                      {char}
                    </span>
                  ))}
                </span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
