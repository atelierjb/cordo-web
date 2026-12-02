// The landing page's copy, as data. The landing layout (components/landing-page.tsx) is a function of
// one LandingContent: the home page's is content/landings/home.ts, and a page for an audience or a
// problem is another file beside it with the same shape. The layout, the visuals and their numbers
// (balances, counts, dates, colours) stay in the components; everything a reader reads is here.
//
// Copy follows the app's glossary (ESP/CLAUDE.md): deposit / bank / balance; no streaks, no scores.
// A few things the layout relies on are in the types (how many lines a heading has, five days in the
// week, four focus areas) and the rest are checked by defineLanding, which fails the build.

export type Field = "E" | "S" | "P";

/** A heading or sentence set on two lines: where the break falls is part of the copy. */
type TwoLines = readonly [string, string];
type Three<T> = readonly [T, T, T];
type Four<T> = readonly [T, T, T, T];
type Five<T> = readonly [T, T, T, T, T];

export type LandingContent = {
  /** The page's <title> (after the brand) and its description, for search results and link previews. */
  meta: { tagline: string; description: string };

  hero: {
    title: TwoLines;
    /** The lead's first sentence, on its own line. */
    intro: string;
    /** The lead's second line. Three words in {braces}, in the order effort, success, progress:
     *  they light up in turn with the E·S·P rings above. */
    body: string;
  };

  problem: {
    eyebrow: string;
    /** The first line blurs away towards its end. */
    title: TwoLines;
    sub: string;
    /** Monday to Friday: one thing done each day, in the first person. The front card shows two
     *  lines at most on a phone, so keep each to about 45 characters. */
    week: Five<string>;
  };

  reframe: {
    /** The question other apps ask, muted. */
    theirs: string;
    ours: string;
    /** The words of `ours` that get marked, exactly as they appear in it. */
    mark: string;
  };

  prompts: {
    eyebrow: string;
    /** The headline's opening; the three phrases below complete the sentence. */
    lead: string;
    /** Effort, Success, Progress: each one's phrase in the headline (`word` is highlighted) and the
     *  line that types out on its card. */
    items: Three<{ before: string; word: string; after: string; line: string }>;
    /** Where the method comes from; footnote 1 follows it. */
    credit: string;
    how: string;
  };

  addsUp: {
    eyebrow: string;
    title: TwoLines;
    sub: string;
    calendarTitle: TwoLines;
    /** The first line blurs away, as the problem's does. */
    feelingTitle: TwoLines;
    areasTitle: TwoLines;
    balanceTitle: string;
    balanceBody: string;
  };

  /** The four focus areas of the made-up history, biggest first. One word each: they label small
   *  tiles on the page and in the hero phone. */
  areas: Four<string>;

  flipBack: {
    eyebrow: string;
    title: TwoLines;
    sub: TwoLines;
    /** The Stack section's five cards, top first; the hero phone's Stack starts with the same five.
     *  `area` is a position in `areas` (0–3). */
    stack: Five<{ area: 0 | 1 | 2 | 3; field: Field; line: string }>;
  };

  /** The hero phone's own examples. */
  phone: {
    /** What the (+) banks for each field. */
    today: Record<Field, string>;
    /** The lines that fill the rest of its two months of deposits. Any number, at least one each. */
    pool: Record<Field, readonly string[]>;
  };

  privacy: {
    eyebrow: string;
    title: string;
    sub: string;
    /** In the order of the icons: device, iCloud, no tracking, export. Each title stays on one
     *  line, sized to fit 30 characters. */
    promises: Four<{ title: string; body: string }>;
  };

  why: { eyebrow: string; title: TwoLines; sub: TwoLines };

  /** The closing lines: what it isn't, muted, then what it is. */
  closing: { nots: readonly string[]; is: string };
  /** Questions this page's readers ask, answered in full sentences: shown before the closing lines
   *  and given to search engines as an FAQ. The home page has none. */
  faq?: { eyebrow: string; title: string; items: readonly { q: string; a: string }[] };
};

/** `body` cut at its {braces}: the odd parts are the marked words. */
export function espWords(body: string): string[] {
  return body.split(/\{([^}]*)\}/);
}

/** Where `mark` sits among the words of `sentence`: [from, to) — or null if it isn't there. */
export function markRange(sentence: string, mark: string): [number, number] | null {
  const words = sentence.split(" ");
  const marked = mark.split(" ");
  for (let from = 0; from + marked.length <= words.length; from++) {
    if (marked.every((word, i) => words[from + i] === word)) return [from, from + marked.length];
  }
  return null;
}

const maxPromiseTitle = 30;
const maxAreaLetters = 28;

/** Checks what the types can't, so a page that would lay out wrongly fails the build instead. */
export function defineLanding(name: string, content: LandingContent): LandingContent {
  const problems: string[] = [];
  if (espWords(content.hero.body).length !== 7) {
    problems.push("hero.body needs exactly three {words} in braces (effort, success, progress)");
  }
  if (!markRange(content.reframe.ours, content.reframe.mark)) {
    problems.push(`reframe.mark ("${content.reframe.mark}") isn't in reframe.ours, word for word`);
  }
  for (const { title } of content.privacy.promises) {
    if (title.length > maxPromiseTitle) problems.push(`privacy title "${title}" is over ${maxPromiseTitle} characters`);
  }
  for (const field of ["E", "S", "P"] as const) {
    if (!content.phone.pool[field].length) problems.push(`phone.pool.${field} is empty`);
  }
  if (new Set(content.areas).size !== content.areas.length) problems.push("areas must be four different names");
  // The hero phone sets all four side by side in its filter row.
  if (content.areas.join("").length > maxAreaLetters) {
    problems.push(`areas are ${content.areas.join("").length} letters together; the phone's filter row holds ${maxAreaLetters}`);
  }
  if (problems.length) throw new Error(`Landing content "${name}":\n- ${problems.join("\n- ")}`);
  return content;
}
