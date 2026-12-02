// What the page's made-up history hangs its examples on, wherever they show: the Stack section's deck
// (stack-deck.tsx), the focus-area bands (split-bands.tsx) and the hero phone (hero-app/data.ts). The
// words come from the page's copy (content/landing.ts); these stay the same on every page.

/** The four focus areas' dots, in the order of the copy's `areas`: the app's DSFocusPalette
 *  (Green, Pink, Indigo, Blue). */
export const focusDots = ["#34c759", "#ff2d55", "#5856d6", "#007aff"] as const;

/** The number and date of each of the Stack section's five cards, top first: where they sit in the
 *  hero phone's history, so the two agree. */
export const stackSlots = [
  { seq: 247, date: "Sep 26" },
  { seq: 241, date: "Sep 22" },
  { seq: 233, date: "Sep 17" },
  { seq: 226, date: "Sep 12" },
  { seq: 219, date: "Sep 8" },
] as const;
