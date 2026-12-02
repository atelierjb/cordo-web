"use client";

import Link from "next/link";
import { Fragment, useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { PageDots } from "./page-dots";
import { Reveal } from "./reveal";
import { useTuning } from "./tuning";
import { Highlight } from "./ui";
import type { LandingContent } from "@/content/landing";
import { espPath } from "@/content/landings/links";

// Three short prompts, as one sentence that answers the problem above it ("Before it fades, jot
// down: the effort you gave, a success you had, a bit of progress you made."), each prompt's key word
// highlighted, over three cards: the field's ring and name at the top, what it asks for written out
// beneath. It moves through them one at a time: the current phrase, its word and its card are at full
// strength while the others step back, and the card's explanation types itself in. Clicking or
// tapping a phrase in the line makes it current; on a wide screen hovering or focusing a card picks
// it (and holds it there). On a narrow screen the cards are a row to swipe through, snapping card
// by card, the next one peeking in; the page dots beneath follow, and the cycle, a dot or a tap
// glides the row to its card (a tap on the current card moves on). Under Reduce Motion and without JavaScript all three show
// at once. Prompts follow ESPCore's EvidenceField.

/** The three fields, in order. What each asks for is the page's copy (content/landing.ts ›
 *  prompts.items): its phrase in the headline, and the line on its card. */
const fields = [
  { field: "E", name: "Effort" },
  { field: "S", name: "Success" },
  { field: "P", name: "Progress" },
] as const;

/** A media query's answer, kept in step with the screen (false on the server). */
function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function EspPrompts({ content }: { content: LandingContent["prompts"] }) {
  const prompts = fields.map((f, i) => ({ ...f, ...content.items[i] }));
  /** Cycling needs motion; without it every prompt is "current" and all three show. */
  const cycling = useMedia("(prefers-reduced-motion: no-preference)");
  /** Side by side on a wide screen; on a narrow one only the current card shows (`single`). */
  const wide = useMedia("(min-width: 1024px)");
  const single = cycling && !wide;
  const [active, setActive] = useState(0);
  const id = useId();
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  /** `typeMs`: a character's turn in the typing. */
  const { stepMs, typeMs } = useTuning("prompts");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Restarts on every change, so a prompt picked by hand gets its full turn too.
  useEffect(() => {
    if (!cycling || held || !onScreen) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % fields.length);
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [cycling, held, onScreen, active, stepMs]);

  const isOn = (i: number) => !cycling || i === active;
  /** Hover or focus on a wide screen picks a card and holds it there. */
  const pick = (i: number) => {
    if (!wide) return;
    setActive(i);
    setHeld(true);
  };
  const next = () => setActive((i) => (i + 1) % fields.length);

  /** The row of cards to swipe on a narrow screen. */
  const track = useRef<HTMLDivElement>(null);
  /** The row's scroll at which card `i` is current: centred on the screen. */
  const cardLeft = (el: HTMLDivElement, i: number) => {
    const card = el.children[i] as HTMLElement;
    return card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2;
  };

  // The current card glides into place (after the cycle, a dot or a tap; a swipe is there already).
  useEffect(() => {
    const el = track.current;
    if (!single || !el) return;
    const left = cardLeft(el, active);
    if (Math.abs(el.scrollLeft - left) > 2) el.scrollTo({ left, behavior: "smooth" });
  }, [single, active]);

  // A swipe makes the card it settles on current: the one nearest the centre. Settled = no
  // scrolling for a moment.
  useEffect(() => {
    const el = track.current;
    if (!single || !el) return;
    let timer = 0;
    const settle = () => {
      let nearest = 0;
      fields.forEach((_, i) => {
        if (Math.abs(cardLeft(el, i) - el.scrollLeft) < Math.abs(cardLeft(el, nearest) - el.scrollLeft)) nearest = i;
      });
      setActive(nearest);
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 120);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, [single]);
  function onDotKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const to = (active + step + fields.length) % fields.length;
    setActive(to);
    document.getElementById(`${id}-dot-${to}`)?.focus();
  }

  return (
    <div ref={root} className="esp-prompts flex w-full flex-col items-center" data-cycling={cycling}>
      <Reveal order={1}>
        <h2 className="max-w-[980px] text-headline">
          {content.lead}{" "}
          {prompts.map(({ before, word, after }, i) => (
            <Fragment key={word}>
              {/* On a wide screen each phrase stays on one line, so a highlight never breaks mid-phrase.
                  While it cycles, each phrase works as a button — tap, click, Enter or Space makes it
                  current. (A span, not a <button>: a button can't wrap across lines in the sentence.) */}
              {cycling ? (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={() => setActive(i)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    setActive(i);
                  }}
                  aria-pressed={i === active}
                  aria-controls={`${id}-cards`}
                  className={`cursor-pointer rounded-tile transition-colors duration-300 ease-out lg:whitespace-nowrap ${
                    isOn(i) ? "text-ink" : "text-muted hover:text-muted-strong"
                  }`}
                >
                  {before}
                  <Highlight tone={isOn(i) ? "blue" : "faded"}>{word}</Highlight>
                  {after}
                </span>
              ) : (
                <span className="lg:whitespace-nowrap">
                  {before}
                  <Highlight>{word}</Highlight>
                  {after}
                </span>
              )}
              {i < fields.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h2>
      </Reveal>
      <Reveal order={2}>
        <p className="mt-5 text-body text-muted-strong">
          <MethodLink text={content.credit} />

          {/* Note 1: where the method comes from, in the footer's small print. */}
          <sup className="ml-px">
            <a href="#esp-note" aria-label="Note 1" className="transition-opacity hover:opacity-70">
              1
            </a>
          </sup>{" "}
          <br className="max-sm:hidden" />
          {content.how}
        </p>
      </Reveal>

      {/* On a narrow screen the cards are a row to swipe, out to the screen's edges (past the
          Container's padding): each card snaps to the centre with its neighbours peeking in, and
          the row keeps its overscroll to itself, so a swipe past the end isn't the browser's back. */}
      <Reveal kind="visual" className="mt-8 flex w-full flex-col items-center sm:mt-14">
        <div
          ref={track}
          id={`${id}-cards`}
          className={
            single
              ? "relative -mx-6 flex w-[calc(100%+3rem)] snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain px-[max(10vw,calc((100vw-420px)/2))] [scrollbar-width:none] sm:-mx-10 sm:w-[calc(100%+5rem)] [&::-webkit-scrollbar]:hidden"
              : "grid w-full gap-2 lg:grid-cols-3"
          }
          onMouseLeave={() => setHeld(false)}
        >
          {prompts.map((p, i) => (
            <div
              key={p.field}
              className={`esp-prompt flex flex-col ${single ? "w-[80vw] max-w-[420px] shrink-0 snap-center" : ""}`}
              data-on={isOn(i)}
              onMouseEnter={() => cycling && pick(i)}
              onFocus={() => cycling && pick(i)}
              onBlur={() => setHeld(false)}
              onClick={() => single && (i === active ? next() : setActive(i))}
            >
              {/* The field's ring and name, and what it asks for written out beneath. */}
              <div
                tabIndex={cycling && wide ? 0 : undefined}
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
                  <h3 className="text-[14px] tracking-[-0.02em] sm:text-[16px]">{p.name}</h3>
                </span>
                <p className="esp-type text-[17px] leading-[1.35] tracking-[-0.02em] sm:text-[20px]">
                  {/* The line once, whole, for screen readers (a label isn't read on a <p>)… */}
                  <span className="sr-only">{p.line}</span>
                  {/* …and typed out letter by letter for the eye. Keyed by the cycle, so the typing
                      starts over each time this one comes round. */}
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
        {single ? (
          <PageDots
            className="mt-4"
            count={fields.length}
            active={active}
            label="The three prompts"
            dotId={(i) => `${id}-dot-${i}`}
            dotLabel={(i) => fields[i].name}
            controls={`${id}-cards`}
            onSelect={setActive}
            onKeyDown={onDotKeyDown}
          />
        ) : null}
      </Reveal>
    </div>
  );
}

const methodName = "E-S-P method";

/** The credit, its "E-S-P method" a link to the method's own page (where the credit names it). */
function MethodLink({ text }: { text: string }) {
  const at = text.indexOf(methodName);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <Link href={espPath} className="text-blue-text transition-opacity hover:opacity-70">
        {methodName}
      </Link>
      {text.slice(at + methodName.length)}
    </>
  );
}
