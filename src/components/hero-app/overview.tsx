"use client";

import { Info } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import type { Area, AreaDot } from "./data";
import { useHeroData } from "./hero-data";
import { color, Dot, edge, FilterRow, Header, IconButton, pt, radius, tabBarTop, type } from "./parts";

// Overview (OverviewView.swift): proof you can see, as two pages picked from a text-tab row.
// Numbers is a tile per focus area with the lines it holds, biggest first, and the balance in blue
// beneath them. Split is every area as a band, as tall as its share of what's banked, smallest at
// the top so the pile settles. Both sit low, just above the tab bar, as the app's do. The bands rise
// from equal strips to their shares the first time Split is seen, and again once a deposit has
// changed them (the app's RisingBands: each band's own quartic ease-out, the bottom one first).

export type OverviewPage = "numbers" | "split";

/** Where the pages end: the tab bar, less the page's padding. */
const bottom = tabBarTop - pt(16);
/** Where Split's pile starts: below the filter row. */
const splitTop = 150;
const gap = pt(6);
/** The least a band takes, so its name always fits. */
const strip = pt(48);
const bandSeconds = 0.5;
const staggerSeconds = 0.04;

export function Overview({
  lines,
  total,
  page,
  onPage,
  splitSeen,
  onSplitSeen,
}: {
  /** The lines each area holds. */
  lines: Record<Area, number>;
  total: number;
  page: OverviewPage;
  onPage: (page: OverviewPage) => void;
  /** The shares the bands last rose to, so they only rise again when those change. */
  splitSeen: string | null;
  onSplitSeen: (shares: string) => void;
}) {
  const { areas } = useHeroData();
  // Biggest first, as the app's topAreas.
  const ranked = [...areas].sort((a, b) => lines[b.name] - lines[a.name]);
  const sum = ranked.reduce((s, a) => s + lines[a.name], 0);
  const signature = ranked.map((a) => `${a.name}:${lines[a.name]}`).join(",");

  return (
    <>
      <Header title="Overview">
        <IconButton label="Reading your Overview">
          <Info size={pt(18)} strokeWidth={1.6} />
        </IconButton>
      </Header>
      <FilterRow
        label="Overview page"
        top={103}
        value={page}
        onChange={onPage}
        options={[
          { id: "numbers" as const, title: "Numbers" },
          { id: "split" as const, title: "Split" },
        ]}
      />
      {page === "numbers" ? (
        <Numbers ranked={ranked} lines={lines} total={total} />
      ) : (
        <Split
          key={signature}
          rise={signature !== splitSeen}
          onRisen={() => onSplitSeen(signature)}
          shares={[...ranked].reverse().map((a) => ({ name: a.name, count: lines[a.name], fraction: lines[a.name] / sum }))}
        />
      )}
    </>
  );
}

function Numbers({ ranked, lines, total }: { ranked: AreaDot[]; lines: Record<Area, number>; total: number }) {
  const { dotOf } = useHeroData();
  const tile = { minHeight: pt(128), padding: pt(14), borderRadius: radius } as const;
  const number = { fontSize: pt(40), lineHeight: 1, letterSpacing: pt(-1.5) } as const;
  return (
    <div className="absolute grid grid-cols-2" style={{ left: edge, right: edge, bottom: 852 - bottom, gap }}>
      {ranked.map(({ name }) => (
        <div key={name} className="flex flex-col justify-between" style={{ ...tile, background: color.tile }}>
          <span className="flex items-center justify-between" style={type.caption}>
            {name}
            <Dot fill={dotOf(name)} />
          </span>
          <span style={number}>
            <span className="sr-only">{name}: </span>
            {lines[name]}
            <span className="sr-only"> lines</span>
          </span>
        </div>
      ))}
      <div className="col-span-2 flex flex-col justify-between text-white" style={{ ...tile, background: color.blue }}>
        <span className="flex items-center justify-between" style={type.caption}>
          Total
          <span style={{ color: "rgb(255 255 255 / 0.7)" }}>banked</span>
        </span>
        <span style={number}>
          <span className="sr-only">Total banked: </span>
          {total}
        </span>
      </div>
    </div>
  );
}

function Split({
  shares,
  rise,
  onRisen,
}: {
  /** Smallest first (the top of the pile). */
  shares: { name: Area; count: number; fraction: number }[];
  rise: boolean;
  onRisen: () => void;
}) {
  const { dotOf } = useHeroData();
  const reduced = useReducedMotion();
  const moving = rise && !reduced;
  const total = bandSeconds + staggerSeconds * (shares.length - 1);
  /** One linear clock, 0 → 1 over the whole rise; each band reads its own eased slice of it. */
  const [clock, setClock] = useState(moving ? 0 : 1);

  useEffect(() => {
    if (!moving) {
      if (rise) onRisen();
      return;
    }
    let start: number | undefined;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const t = Math.min(1, (now - start) / (total * 1000));
      setClock(t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else onRisen();
    });
    return () => cancelAnimationFrame(frame);
    // Once, when it's shown: a change of shares remounts it (keyed by them).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const usable = bottom - splitTop - gap * (shares.length - 1);
  return (
    <div
      role="list"
      aria-label="Your lines by focus area"
      className="absolute flex flex-col justify-end"
      style={{ left: edge, right: edge, top: splitTop, bottom: 852 - bottom, gap }}
    >
      {shares.map(({ name, count, fraction }, index) => {
        const fromBottom = shares.length - 1 - index;
        const t = Math.min(1, Math.max(0, (clock * total - staggerSeconds * fromBottom) / bandSeconds));
        const eased = 1 - (1 - t) ** 4;
        const target = Math.max(strip, usable * fraction);
        const percent = Math.round(fraction * 100);
        return (
          <div
            key={name}
            role="listitem"
            aria-label={`${name}: ${percent} percent, ${count} lines`}
            className="flex shrink-0 items-start justify-between"
            style={{ height: strip + (target - strip) * eased, padding: pt(14), borderRadius: radius, background: color.tile, ...type.callout }}
          >
            <span aria-hidden className="flex items-center" style={{ gap: pt(6) }}>
              <Dot fill={dotOf(name)} />
              {name}
            </span>
            <span aria-hidden>{Math.round(percent * eased)}%</span>
          </div>
        );
      })}
    </div>
  );
}
