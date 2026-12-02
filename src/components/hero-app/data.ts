import type { LandingContent } from "@/content/landing";
import { focusDots, stackSlots } from "../focus";
import type { Field } from "./parts";

// The live screen's made-up history: what the render's Home adds up to (248 deposits; 208, 88 and
// 83 lines), and the deposits behind it for the other tabs, September back through August. "Today"
// is 30 September, with nothing banked yet: the (+) fills it. The five deposits the page's own Stack
// section shows (stack-deck.tsx) are here on their dates and numbers, so the two agree. The numbers
// and dates are fixed; the words (the focus areas' names and every line) are the page's copy.

export type Area = string;
export type Line = { field: Field; text: string; area: Area };
export type Deposit = { seq: number; month: "Sep" | "Aug"; day: number; lines: Line[] };
export type AreaDot = { name: Area; dot: string };

/** The part of the page's copy the phone shows. */
export type HeroExamples = {
  areas: LandingContent["areas"];
  stack: LandingContent["flipBack"]["stack"];
  phone: LandingContent["phone"];
};

/** The render's Home: the balance and each field's lines. */
export const home = { total: 248, E: 208, S: 88, P: 83 } as const;
/** The lines each area holds (Overview), in the order of the copy's areas: they add up to Home's
 *  208 + 88 + 83. */
const areaLineCounts = [118, 104, 86, 71];

/** The months the calendar shows, newest first. September 2025 starts on a Monday, August on a Friday. */
export const months = [
  { id: "Sep", name: "September", leading: 0, days: 30 },
  { id: "Aug", name: "August", leading: 4, days: 31 },
] as const;
export const today = { month: "Sep", day: 30 } as const;

/** What a deposit holds, by its number: one field or two, never the same mix twice in a row. */
const mixes: Field[][] = [["E"], ["E", "S"], ["S"], ["E", "P"], ["P"], ["S", "P"]];

/** Deposits per day, newest day first: September's, then August's. Quiet days are 0. */
const september = [0, 1, 0, 0, 1, 1, 2, 2, 1, 2, 1, 2, 2, 1, 2, 1, 0, 3, 1, 2, 2, 2, 1, 1, 0, 2, 1, 2, 1, 1]; // 30 → 1
const august = Array.from({ length: 31 }, (_, i) => {
  const day = 31 - i;
  return [30, 24, 17, 10, 9, 3].includes(day) ? 0 : day % 3 === 0 ? 2 : 1;
});

/** The history, with the page's words in it. */
export function buildHeroData({ areas: names, stack, phone }: HeroExamples) {
  /** The focus areas, with their dots. */
  const areas: AreaDot[] = names.map((name, i) => ({ name, dot: focusDots[i] }));
  const dotOf = (area: Area) => areas.find((a) => a.name === area)?.dot ?? "#999";
  const areaLines: Record<Area, number> = Object.fromEntries(names.map((name, i) => [name, areaLineCounts[i]]));

  const fromStack = new Map<number, Line>(
    stack.map((d, i) => [stackSlots[i].seq, { field: d.field, text: d.line, area: names[d.area] }]),
  );

  function linesFor(seq: number): Line[] {
    const known = fromStack.get(seq);
    if (known) return [known];
    return mixes[seq % mixes.length].map((field, i) => ({
      field,
      text: phone.pool[field][(seq * 5 + i) % phone.pool[field].length],
      area: areas[(seq + i) % areas.length].name,
    }));
  }

  /** Every deposit, newest first (#248 on 29 September down). */
  const history: Deposit[] = [];
  let seq: number = home.total;
  const add = (month: Deposit["month"], counts: number[], days: number) =>
    counts.forEach((count, i) => {
      for (let n = 0; n < count; n++) history.push({ seq: seq--, month, day: days - i, lines: linesFor(seq + 1) });
    });
  add("Sep", september, 30);
  add("Aug", august, 31);

  return {
    areas,
    dotOf,
    areaLines,
    history,
    /** What the (+) banks for each field it's given: one line each… */
    todaysLines: phone.today,
    /** …in the first focus area. */
    todaysArea: names[0],
  };
}
export type HeroData = ReturnType<typeof buildHeroData>;

/** "Sep 26". */
export const dateOf = (d: Pick<Deposit, "month" | "day">) => `${d.month} ${d.day}`;
