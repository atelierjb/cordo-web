"use client";

import { CalendarDays, List } from "lucide-react";
import { dateOf, months, today, type Area, type Deposit } from "./data";
import { useHeroData } from "./hero-data";
import { color, FilterRow, Header, IconButton, IndicatorGroup, pt, radius, type } from "./parts";

// Deposits (EntriesView.swift): every deposit, as a calendar or a list, with the focus filter
// above. The calendar is the app's (EntriesCalendarView): a month to a block, newest first, a tile a
// day, banked days solid blue with a dot a deposit, quiet days plain tiles (nothing counts a
// streak), today outlined. It runs on under the tab bar, as the app's scrolls; here nothing
// scrolls, so the page never has to fight it. The list is the app's rows: which fields a deposit
// holds, its date, and its first line. A banked day or a row opens the deposit.

export type DepositsMode = "calendar" | "list";
export type AreaFilter = "All" | Area;

const listEdge = pt(16);
/** Below the header and the filter row. */
const contentTop = 144;
const weekdays = ["M", "T", "W", "T", "F", "S", "S"];

export function Deposits({
  deposits,
  mode,
  onMode,
  filter,
  onFilter,
  onOpen,
}: {
  /** Every deposit, newest first. */
  deposits: Deposit[];
  mode: DepositsMode;
  onMode: (mode: DepositsMode) => void;
  filter: AreaFilter;
  onFilter: (filter: AreaFilter) => void;
  /** Opens one deposit, or a day's. */
  onOpen: (deposits: Deposit[]) => void;
}) {
  const { areas } = useHeroData();
  const shown = filter === "All" ? deposits : deposits.filter((d) => d.lines.some((l) => l.area === filter));

  return (
    <>
      <Header title="Deposits">
        <IconButton label={mode === "calendar" ? "Show list" : "Show calendar"} onClick={() => onMode(mode === "calendar" ? "list" : "calendar")}>
          {mode === "calendar" ? <List size={pt(18)} strokeWidth={1.6} /> : <CalendarDays size={pt(18)} strokeWidth={1.6} />}
        </IconButton>
      </Header>
      <FilterRow
        label="Focus area"
        top={103}
        value={filter}
        onChange={onFilter}
        options={[{ id: "All" as AreaFilter, title: "All" }, ...areas.map(({ name }) => ({ id: name as AreaFilter, title: name }))]}
      />
      {mode === "calendar" ? <Calendar deposits={shown} onOpen={onOpen} /> : <Rows deposits={shown} onOpen={onOpen} />}
    </>
  );
}

function Calendar({ deposits, onOpen }: { deposits: Deposit[]; onOpen: (deposits: Deposit[]) => void }) {
  return (
    <div className="absolute flex flex-col" style={{ top: contentTop, left: listEdge, right: listEdge, gap: pt(28) }}>
      {months.map((month) => {
        const inMonth = deposits.filter((d) => d.month === month.id);
        return (
          <section key={month.id} aria-label={`${month.name}: ${inMonth.length} deposits`}>
            <div className="flex items-baseline justify-between" style={{ padding: `0 ${pt(2)}px`, marginBottom: pt(14) }}>
              <h3 className="m-0 font-normal" style={type.heading}>
                {month.name}
              </h3>
              <span style={{ ...type.footnote, color: color.muted }}>
                {inMonth.length === 1 ? "1 deposit" : `${inMonth.length} deposits`}
              </span>
            </div>
            <div className="grid grid-cols-7" style={{ gap: pt(4) }}>
              {weekdays.map((w, i) => (
                <span key={i} aria-hidden style={{ fontSize: pt(11), color: color.muted }}>
                  {w}
                </span>
              ))}
              {Array.from({ length: month.leading }, (_, i) => (
                <span key={`blank-${i}`} aria-hidden />
              ))}
              {Array.from({ length: month.days }, (_, i) => {
                const day = i + 1;
                const held = inMonth.filter((d) => d.day === day);
                const isToday = month.id === today.month && day === today.day;
                return (
                  <DayTile
                    key={day}
                    day={day}
                    count={held.length}
                    today={isToday}
                    label={`${month.name} ${day}${isToday ? ", today" : ""}: ${held.length} ${held.length === 1 ? "deposit" : "deposits"}`}
                    onOpen={held.length ? () => onOpen(held) : undefined}
                  />
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function DayTile({ day, count, today, label, onOpen }: { day: number; count: number; today: boolean; label: string; onOpen?: () => void }) {
  const banked = count > 0;
  const style = {
    height: pt(52),
    padding: pt(6),
    borderRadius: radius,
    fontSize: pt(12),
    background: banked ? color.blue : color.tile,
    color: banked ? "#fff" : color.muted,
    boxShadow: today ? `inset 0 0 0 ${pt(1.5)}px ${color.ink}` : "none",
  };
  const face = (
    <>
      <span className="leading-none">{day}</span>
      <span className="flex" style={{ gap: pt(3) }}>
        {Array.from({ length: Math.min(count, 3) }, (_, i) => (
          <span key={i} className="rounded-full bg-white" style={{ width: pt(5), height: pt(5) }} />
        ))}
      </span>
    </>
  );
  const className = "flex flex-col items-start justify-between text-left transition-[background-color,color] duration-300 ease-out";
  if (!onOpen)
    return (
      <span aria-hidden className={className} style={style}>
        {face}
      </span>
    );
  return (
    <button type="button" aria-label={label} onClick={onOpen} className={`hero-app-press ${className}`} style={style}>
      {face}
    </button>
  );
}

function Rows({ deposits, onOpen }: { deposits: Deposit[]; onOpen: (deposits: Deposit[]) => void }) {
  // As many as reach the bottom of the screen; the rest would be a scroll away.
  return (
    <ul className="absolute m-0 flex list-none flex-col p-0" style={{ top: contentTop, left: listEdge, right: listEdge, gap: pt(6) }}>
      {deposits.slice(0, 6).map((d) => (
        <li key={d.seq}>
          <button
            type="button"
            onClick={() => onOpen([d])}
            className="hero-app-press flex w-full flex-col justify-between text-left"
            style={{ minHeight: pt(120), padding: pt(14), gap: pt(16), borderRadius: radius, background: color.tile }}
          >
            <span className="flex w-full items-center justify-between" style={{ ...type.caption, color: color.muted }}>
              <IndicatorGroup fields={d.lines.map((l) => l.field)} />
              {dateOf(d)}
            </span>
            <span className="line-clamp-3" style={type.entry}>
              <span className="sr-only">
                Deposit {d.seq}, {dateOf(d)}:{" "}
              </span>
              {d.lines[0].text}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
