"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { stackDeposits } from "../stack-deck";
import { Compose } from "./compose";
import { areaLines, history, home, today, todaysLines, type Area, type Deposit } from "./data";
import { DepositView } from "./deposit-view";
import { Deposits, type AreaFilter, type DepositsMode } from "./deposits";
import { screen, screenTransform } from "./fit";
import { Home, type HomeHandle } from "./home";
import { PlusIcon } from "./icons";
import { Overview, type OverviewPage } from "./overview";
import { box, color, statusBar, type Field } from "./parts";
import { Sheet } from "./sheet";
import { Stack, type StackCardData } from "./stack";
import { TabBar, tabs, type Tab } from "./tab-bar";

// The hero phone's screen, live: once the phone has turned to face you (the hero's last frame),
// hero-scroll.tsx swaps the screen baked into the render for this one, laid out flat at 393 × 852
// points and mapped onto the render's screen (fit.ts). Its Home matches the render's exactly, so
// the swap only shows as the screen waking up; from there it's the app, cut down: the four tabs,
// and the (+) to make a deposit, which then shows up everywhere (the balance and its tiles pop,
// today fills in on the calendar, Overview's numbers and shares move, its lines go on top of the
// Stack). The status bar and Dynamic Island are left to the render: the top of this screen is
// see-through. Turning away again (scrolling back up) puts it all back as the render has it.

export type HeroAppHandle = {
  /** Shows the live screen (the phone has landed) or hides it and puts it back as the render has it. */
  setLive: (live: boolean) => void;
};

/** The Stack section's deposits (stack-deck.tsx): the pile here starts with the same cards. */
const stackSeqs = new Set<number>(stackDeposits.map((d) => d.seq));
const pastCards: StackCardData[] = history
  .filter((d) => stackSeqs.has(d.seq))
  .flatMap((d) => d.lines.map((line) => ({ ...line, seq: d.seq, month: d.month, day: d.day })));
/** Where the (+)'s deposits go. */
const todaysArea: Area = "Courage";

export function HeroApp({ ref }: { ref: Ref<HeroAppHandle> }) {
  const root = useRef<HTMLDivElement>(null);
  const homeView = useRef<HomeHandle>(null);
  const bankTimer = useRef(0);
  const reduced = useReducedMotion();

  const [live, setLive] = useState(false);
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
      setLive: (on) => {
        setLive(on);
        if (on) return;
        // Turned away: back to the render's Home, so the next landing matches it again.
        window.clearTimeout(bankTimer.current);
        homeView.current?.reset();
        setTab("home");
        setAdded([]);
        setComposing(false);
        setViewing(null);
        setDepositsMode("calendar");
        setFilter("All");
        setOverviewPage("numbers");
        setSplitSeen(null);
      },
    }),
    [],
  );

  useEffect(() => () => window.clearTimeout(bankTimer.current), []);

  // Fitted to the phone's screen whatever size the phone box is.
  useLayoutEffect(() => {
    const el = root.current;
    const phone = el?.parentElement;
    if (!el || !phone) return;
    const fit = () => (el.style.transform = screenTransform(phone.offsetWidth));
    fit();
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
      className="hero-app absolute top-0 left-0 origin-top-left overflow-hidden font-sans select-none"
      style={{ width: screen.width, height: screen.height, color: color.ink }}
      data-live={live}
      inert={!live}
      role="group"
      aria-label="Try inCordo"
    >
      {/* The ground, under the status bar the render keeps. */}
      <div aria-hidden className="absolute inset-x-0 bottom-0" style={{ top: statusBar, background: color.ground }} />

      {/* Behind an open sheet, the screen sits still. */}
      <div className="absolute inset-0" inert={sheetOpen}>
        <div key={tab} id="hero-app-panel" role="tabpanel" aria-label={tabName} className="absolute inset-0">
          {tab === "home" && <Home ref={homeView} counts={counts} />}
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

        {/* The (+): a deposit. */}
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

      {/* The render's screen falls off into the bezel in under a point: a hairline of shade along the
          sides and the bottom (its top runs up past the status bar, so none of it crosses the screen). */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden rounded-b-[54px]" style={{ top: statusBar }}>
        <div className="absolute inset-x-0 -top-4 bottom-0 rounded-b-[54px] shadow-[inset_0_0_1px_0.5px_rgb(22_26_34/0.4)]" />
      </div>
    </div>
  );
}
