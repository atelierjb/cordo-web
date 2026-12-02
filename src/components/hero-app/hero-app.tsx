"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from "react";
import { stackSlots } from "../focus";
import { Compose } from "./compose";
import { home, today, type Deposit } from "./data";
import { DepositView } from "./deposit-view";
import { Deposits, type AreaFilter, type DepositsMode } from "./deposits";
import { lastFrame, screen, screenFit } from "./fit";
import { useHeroData } from "./hero-data";
import { Home, type HomeHandle } from "./home";
import { PlusIcon } from "./icons";
import { Overview, type OverviewPage } from "./overview";
import { box, color, statusBar, type Field } from "./parts";
import { Sheet } from "./sheet";
import { Stack, type StackCardData } from "./stack";
import { TabBar, tabs, type Tab } from "./tab-bar";
import { glareAt, indicatorAt, totalAt } from "./turn";

// The hero phone's screen, live: laid out flat at 393 × 852 points and mapped onto the render's
// screen in whichever frame is drawn (fit.ts), so it's on the phone from its first frame and turns
// with it, catching the light as the render's did and playing its Home's count-up (turn.ts). Once
// the phone has turned to face you (the hero's last frame) it takes taps: the app, cut down: the four tabs,
// and the (+) to make a deposit, which then shows up everywhere (the balance and its tiles pop,
// today fills in on the calendar, Overview's numbers and shares move, its lines go on top of the
// Stack). The status bar and Dynamic Island are left to the render: the top of this screen is
// see-through. Turning away again (scrolling back up) closes any sheet and keeps the rest. Until
// it's first used, a ring goes out from the (+) now and then, to say it can be (`beckon`).

export type HeroAppHandle = {
  /** Puts the screen on the phone as frame `frame` has it (live on the last), or hides it (null). */
  show: (frame: number | null) => void;
};

/** The Stack section's deposits (stack-deck.tsx): the pile here starts with the same cards. */
const stackSeqs = new Set<number>(stackSlots.map((slot) => slot.seq));

/** Puts the screen onto the phone's, as frame `frame` has it (fit.ts). */
function place(root: HTMLElement, flat: HTMLElement | null, frame: number) {
  const phone = root.parentElement;
  if (!phone) return;
  const { transform, squash } = screenFit(phone.offsetWidth, frame);
  root.style.transform = transform;
  // Only on a new step: each one repaints the screen.
  const scaled = squash === 1 ? "" : `scaleY(${squash})`;
  if (flat && flat.style.transform !== scaled) flat.style.transform = scaled;
}

export function HeroApp({
  ref,
  onLive,
  beckon = false,
}: {
  ref: Ref<HeroAppHandle>;
  /** Called as the screen starts and stops taking taps. */
  onLive?: (live: boolean) => void;
  /** The (+) calls for a tap. */
  beckon?: boolean;
}) {
  /** The history, with the page's words (hero-data.tsx); the (+)'s deposits go to `todaysArea`. */
  const { areaLines, history, todaysLines, todaysArea } = useHeroData();
  const pastCards = useMemo<StackCardData[]>(
    () =>
      history
        .filter((d) => stackSeqs.has(d.seq))
        .flatMap((d) => d.lines.map((line) => ({ ...line, seq: d.seq, month: d.month, day: d.day }))),
    [history],
  );
  const root = useRef<HTMLDivElement>(null);
  const flat = useRef<HTMLDivElement>(null);
  const homeView = useRef<HomeHandle>(null);
  const glare = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLDivElement>(null);
  const bankTimer = useRef(0);
  const reduced = useReducedMotion();
  /** The frame it's on, or null while hidden. */
  const shown = useRef<number | null>(null);
  const landed = useRef(false);
  /** Nothing banked here yet: Home plays the render's count-up as the phone turns. */
  const pristine = useRef(true);

  /** Takes taps: the phone has landed. */
  const [live, setLive] = useState(false);
  /** The balance the render shows at the frame drawn (turn.ts). */
  const [turnTotal, setTurnTotal] = useState<number>(home.total);
  const [tab, setTab] = useState<Tab>("home");
  /** Deposits made here, newest first. */
  const [added, setAdded] = useState<Deposit[]>([]);
  const [composing, setComposing] = useState(false);
  /** The deposit (or the day's) open in a sheet. */
  const [viewing, setViewing] = useState<Deposit[] | null>(null);
  const [depositsMode, setDepositsMode] = useState<DepositsMode>("calendar");
  const [filter, setFilter] = useState<AreaFilter>("All");
  const [overviewPage, setOverviewPage] = useState<OverviewPage>("numbers");
  const [splitSeen, setSplitSeen] = useState<string | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      show: (frame) => {
        const el = root.current;
        const phone = el?.parentElement;
        if (!el || !phone) return;
        shown.current = frame;
        el.dataset.shown = String(frame !== null);
        if (frame === null) return;
        // Every frame (as the scroll draws it): the screen's corners, the light it catches, the home
        // indicator and, until something's banked, Home's count-up and pop, all as the render has them.
        place(el, flat.current, frame);
        if (glare.current) glare.current.style.opacity = String(glareAt(frame));
        if (indicator.current) indicator.current.style.opacity = String(indicatorAt(frame));
        if (pristine.current) {
          setTurnTotal(totalAt(frame));
          homeView.current?.turn(frame);
        }
        const now = frame === lastFrame;
        if (now === landed.current) return;
        landed.current = now;
        setLive(now);
        // Turning away: a sheet goes down; the rest (the tab, what's banked) stays as it was.
        if (!now) {
          setComposing(false);
          setViewing(null);
        }
      },
    }),
    [],
  );

  useEffect(() => {
    pristine.current = added.length === 0;
  }, [added]);
  const onLiveRef = useRef(onLive);
  useEffect(() => {
    onLiveRef.current = onLive;
  });
  useEffect(() => onLiveRef.current?.(live), [live]);
  useEffect(() => () => window.clearTimeout(bankTimer.current), []);

  // Fitted to the phone's screen whatever size the phone box is.
  useLayoutEffect(() => {
    const el = root.current;
    const phone = el?.parentElement;
    if (!el || !phone) return;
    const fit = () => {
      if (shown.current !== null) place(el, flat.current, shown.current);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(phone);
    return () => observer.disconnect();
  }, []);

  const total = home.total + added.length;
  const counts = {
    total,
    E: home.E + added.filter((d) => d.lines.some((l) => l.field === "E")).length,
    S: home.S + added.filter((d) => d.lines.some((l) => l.field === "S")).length,
    P: home.P + added.filter((d) => d.lines.some((l) => l.field === "P")).length,
  };
  const lines = { ...areaLines, [todaysArea]: areaLines[todaysArea] + added.reduce((n, d) => n + d.lines.length, 0) };
  const cards: StackCardData[] = [
    ...added.flatMap((d) => d.lines.map((line) => ({ ...line, seq: d.seq, month: d.month, day: d.day }))),
    ...pastCards,
  ];

  const bank = (fields: Field[]) => {
    if (!fields.length) return;
    setComposing(false);
    const deposit: Deposit = {
      seq: total + 1,
      month: today.month,
      day: today.day,
      lines: fields.map((field) => ({ field, text: todaysLines[field], area: todaysArea })),
    };
    // Once the sheet is down, it lands: on Home, the balance and its tiles count it with the pop.
    bankTimer.current = window.setTimeout(
      () => {
        setAdded((a) => [deposit, ...a]);
        if (tab === "home" && !reduced) homeView.current?.pop(fields);
      },
      reduced ? 0 : 320,
    );
  };

  const sheetOpen = composing || viewing !== null;
  const tabName = tabs.find((t) => t.id === tab)?.name;

  return (
    <div
      ref={root}
      className="hero-app pointer-events-none absolute top-0 left-0 origin-top-left"
      style={{ width: screen.width, height: screen.height }}
      data-live={live}
      inert={!live}
      role="group"
      aria-label="Try inCordo"
    >
      {/* The screen itself, squashed while the phone lies flat so it's painted smoothly (fit.ts). */}
      <div
        ref={flat}
        className="hero-app-screen pointer-events-auto absolute inset-0 origin-top-left overflow-hidden font-sans select-none"
        style={{ color: color.ink }}
      >
        {/* The ground, under the status bar the render keeps. */}
        <div aria-hidden className="absolute inset-x-0 bottom-0" style={{ top: statusBar, background: color.ground }} />

        {/* Behind an open sheet, the screen sits still. It's its own stacking context, so nothing in
            it (the Stack's cards stack by z-index) can come up over a sheet. */}
        <div className="absolute inset-0 isolate" inert={sheetOpen}>
          <div key={tab} id="hero-app-panel" role="tabpanel" aria-label={tabName} className="absolute inset-0">
            {tab === "home" && <Home ref={homeView} counts={added.length ? counts : { ...counts, total: turnTotal }} />}
            {tab === "deposits" && (
              <Deposits
                deposits={[...added, ...history]}
                mode={depositsMode}
                onMode={setDepositsMode}
                filter={filter}
                onFilter={setFilter}
                onOpen={setViewing}
              />
            )}
            {tab === "overview" && (
              <Overview lines={lines} total={total} page={overviewPage} onPage={setOverviewPage} splitSeen={splitSeen} onSplitSeen={setSplitSeen} />
            )}
            {tab === "stack" && <Stack cards={cards} />}
          </div>

          <TabBar tab={tab} onTab={setTab} />

          {/* The (+): a deposit. Until the screen's been used, a ring goes out from it now and then. */}
          {beckon && !sheetOpen && (
            <span aria-hidden className="hero-app-beckon pointer-events-none rounded-full" style={box(319.25, 778.25, 56, 56)} />
          )}
          <button
            type="button"
            aria-label="New deposit"
            aria-haspopup="dialog"
            aria-expanded={composing}
            onClick={() => setComposing(true)}
            className="hero-app-press grid place-items-center rounded-full"
            style={{ ...box(319.25, 778.25, 56, 56), background: color.tile, boxShadow: "0 5px 26px rgb(22 26 34 / 0.13)" }}
          >
            <span className="grid size-[50.25px] place-items-center rounded-full text-white" style={{ background: color.blue }}>
              <PlusIcon className="w-[13px]" />
            </span>
          </button>
        </div>

        <Sheet open={composing} label="New deposit" onClose={() => setComposing(false)}>
          <Compose onBank={bank} />
        </Sheet>
        <Sheet open={viewing !== null} label="Deposit" onClose={() => setViewing(null)}>
          {viewing && <DepositView deposits={viewing} />}
        </Sheet>

        {/* The home indicator, as the render has it while the phone turns (gone once it stands). */}
        <div
          ref={indicator}
          aria-hidden
          className="pointer-events-none rounded-full"
          style={{ ...box(129.5, 839, 134, 5), background: color.ink }}
        />

        {/* The render's screen falls off into the bezel in under a point: a hairline of shade along the
            sides and the bottom (its top runs up past the status bar, so none of it crosses the screen). */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden rounded-b-[54px]" style={{ top: statusBar }}>
          <div className="absolute inset-x-0 -top-4 bottom-0 rounded-b-[54px] shadow-[inset_0_0_1px_0.5px_rgb(22_26_34/0.4)]" />
        </div>

        {/* The light the glass catches as it turns: white added evenly on top (turn.ts). */}
        <div
          ref={glare}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-[54px] bg-white opacity-0"
          style={{ top: statusBar, mixBlendMode: "plus-lighter" }}
        />
      </div>
    </div>
  );
}
