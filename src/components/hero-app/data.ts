import { stackDeposits } from "../stack-deck";
import type { Field } from "./parts";

// The live screen's made-up history: what the render's Home adds up to (248 deposits; 208, 88 and
// 83 lines), and the deposits behind it for the other tabs, September back through August. "Today"
// is 30 September, with nothing banked yet: the (+) fills it. The five deposits the page's own Stack
// section shows (stack-deck.tsx) are here on their dates and numbers, so the two agree.

export type Area = "Courage" | "Craft" | "Patience" | "Leading";
export type Line = { field: Field; text: string; area: Area };
export type Deposit = { seq: number; month: "Sep" | "Aug"; day: number; lines: Line[] };

/** The focus areas, with their dots (DSFocusPalette: Green, Pink, Indigo, Blue), as stack-deck.tsx. */
export const areas: { name: Area; dot: string }[] = [
  { name: "Courage", dot: "#34c759" },
  { name: "Craft", dot: "#ff2d55" },
  { name: "Patience", dot: "#5856d6" },
  { name: "Leading", dot: "#007aff" },
];
export const dotOf = (area: Area) => areas.find((a) => a.name === area)?.dot ?? "#999";

/** The render's Home: the balance and each field's lines. */
export const home = { total: 248, E: 208, S: 88, P: 83 } as const;
/** The lines each area holds (Overview): they add up to Home's 208 + 88 + 83. */
export const areaLines: Record<Area, number> = { Courage: 118, Craft: 104, Patience: 86, Leading: 71 };

/** The months the calendar shows, newest first. September 2025 starts on a Monday, August on a Friday. */
export const months = [
  { id: "Sep", name: "September", leading: 0, days: 30 },
  { id: "Aug", name: "August", leading: 4, days: 31 },
] as const;
export const today = { month: "Sep", day: 30 } as const;

/** What the (+) banks for each field it's given: one line each, in Courage. */
export const todaysLines: Record<Field, string> = {
  E: "Went for the run anyway, in the rain.",
  S: "Finished the report a day early.",
  P: "Spoke up once more than last week.",
};

const pool: Record<Field, string[]> = {
  E: [
    "Rewrote the intro until it was honest.",
    "Made the call I’d put off all week.",
    "Practised the talk out loud, twice.",
    "Cooked instead of ordering in, again.",
    "Kept the phone in the other room all evening.",
    "Stayed with the hard problem past the first wall.",
  ],
  S: [
    "The pitch landed: they want a second meeting.",
    "Fixed the bug that’s haunted us since June.",
    "A client wrote to say thank you.",
    "Nailed the chord change I’ve been stuck on.",
    "My idea made it into the plan.",
    "The demo ran without a hitch.",
  ],
  P: [
    "Ran 5k without stopping for the first time.",
    "Inbox under 20 for the first time in months.",
    "Read two chapters before bed.",
    "Said no to one thing, and it was fine.",
    "Two drafts in, and it finally has a shape.",
    "Asked for help a day sooner than last time.",
  ],
};

/** What a deposit holds, by its number: one field or two, never the same mix twice in a row. */
const mixes: Field[][] = [["E"], ["E", "S"], ["S"], ["E", "P"], ["P"], ["S", "P"]];

/** Deposits per day, newest day first: September's, then August's. Quiet days are 0. */
const september = [0, 1, 0, 0, 1, 1, 2, 2, 1, 2, 1, 2, 2, 1, 2, 1, 0, 3, 1, 2, 2, 2, 1, 1, 0, 2, 1, 2, 1, 1]; // 30 → 1
const august = Array.from({ length: 31 }, (_, i) => {
  const day = 31 - i;
  return [30, 24, 17, 10, 9, 3].includes(day) ? 0 : day % 3 === 0 ? 2 : 1;
});

const fromStack = new Map<number, Line>(
  stackDeposits.map((d) => [
    d.seq,
    { field: ({ Effort: "E", Success: "S", Progress: "P" } as const)[d.field], text: d.line, area: d.area as Area },
  ]),
);

function linesFor(seq: number): Line[] {
  const known = fromStack.get(seq);
  if (known) return [known];
  return mixes[seq % mixes.length].map((field, i) => ({
    field,
    text: pool[field][(seq * 5 + i) % pool[field].length],
    area: areas[(seq + i) % areas.length].name,
  }));
}

function build(): Deposit[] {
  const out: Deposit[] = [];
  let seq = home.total;
  const add = (month: Deposit["month"], counts: number[], days: number) =>
    counts.forEach((count, i) => {
      for (let n = 0; n < count; n++) out.push({ seq: seq--, month, day: days - i, lines: linesFor(seq + 1) });
    });
  add("Sep", september, 30);
  add("Aug", august, 31);
  return out;
}

/** Every deposit, newest first (#248 on 29 September down). */
export const history = build();

/** "Sep 26". */
export const dateOf = (d: Pick<Deposit, "month" | "day">) => `${d.month} ${d.day}`;
