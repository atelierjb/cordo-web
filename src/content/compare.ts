import { brand, siteUrl } from "./site";

// The comparison pages (/compare/<slug>): inCordo beside another kind of daily practice. Each one is
// fair to the other side: what it asks, what it builds, and when it's the better fit. They compare
// with a kind of tool, never a named product, and say nothing about one that isn't generally true of
// the kind.

export const comparePath = (slug: string) => `/compare/${slug}`;

export type Comparison = {
  slug: string;
  /** The other side, as a column heading and in lists ("A gratitude journal"). */
  other: string;
  title: string;
  /** For search results and link previews. */
  description: string;
  intro: string;
  rows: readonly { aspect: string; theirs: string; ours: string }[];
  /** When the other side fits better, and when inCordo does: each completes "…fits better if". */
  pickTheirs: readonly string[];
  pickOurs: readonly string[];
  /** Whether the two can be used together. */
  both: string;
};

export const comparisons: readonly Comparison[] = [
  {
    slug: "gratitude-journal",
    other: "A gratitude journal",
    title: `${brand} vs a gratitude journal`,
    description: `A gratitude journal asks what you’re thankful for. ${brand} asks what you did. How the two differ, and when each is the better fit.`,
    intro:
      "Both are a few minutes of writing a day, and both push back against a mind that dwells on what went wrong. They ask different questions, so they build different things.",
    rows: [
      { aspect: "What it asks", theirs: "What you’re thankful for.", ours: "What you did: the effort you gave, a success, a bit of progress." },
      { aspect: "What it points at", theirs: "Things around you: people, moments, good fortune.", ours: "Your own actions." },
      { aspect: "What builds up", theirs: "A habit of noticing the good.", ours: "A numbered, dated record of what you’ve done." },
      { aspect: "When you read it back", theirs: "Whenever you like.", ours: "Before something that matters, one line at a time." },
      { aspect: "If you miss a day", theirs: "It depends on the journal.", ours: "Nothing is lost. No streaks, no scores." },
    ],
    pickTheirs: [
      "You want to notice more of what’s good around you.",
      "You’re after a calmer, more appreciative mood rather than evidence about yourself.",
      "You like free writing with no set questions.",
    ],
    pickOurs: [
      "You doubt yourself more than your record deserves.",
      "You want proof you can check, in your own words, before a talk, an exam or a race.",
      "You’d rather answer three short questions than face a blank page.",
    ],
    both: "They sit well together. Gratitude is about what you were given, and E-S-P is about what you gave. Nothing stops you keeping both.",
  },
  {
    slug: "habit-tracker",
    other: "A habit tracker",
    title: `${brand} vs a habit tracker`,
    description: `A habit tracker checks whether you did what you planned. ${brand} records what you actually did. How they differ, and when each fits.`,
    intro: `A habit tracker and ${brand} both get opened every day, which is where the likeness ends. One measures you against a plan. The other keeps a record of what happened.`,
    rows: [
      { aspect: "What it asks", theirs: "Did you do the things you planned?", ours: "What did you do? Effort, success, progress." },
      { aspect: "What you enter", theirs: "A tick, a number or a duration.", ours: "A line or two in your own words." },
      { aspect: "What builds up", theirs: "Completion rates, and often a streak.", ours: "A balance of deposits that only goes up." },
      { aspect: "If you miss a day", theirs: "Often a broken streak or a gap in the chart.", ours: "Nothing. Nothing resets." },
      { aspect: "On a bad day", theirs: "A missed target counts against you.", ours: "Effort still counts, even if it didn’t land." },
      { aspect: "What it’s for", theirs: "Making a behaviour regular.", ours: "Believing what you’ve already done." },
    ],
    pickTheirs: [
      "You’re trying to make one specific behaviour regular: running, reading, practising.",
      "A streak motivates you more than it worries you.",
      "You want numbers and charts.",
    ],
    pickOurs: [
      "Streaks have started to feel like pressure, or a break in one made you stop.",
      "You’re doing the work already and still don’t feel capable.",
      "You want a record of what you did, not a score for how consistently.",
    ],
    both: `They answer different questions, so they can run side by side: a tracker for the habit you’re building, ${brand} for the proof of what you’ve done.`,
  },
  {
    slug: "affirmations",
    other: "Affirmations",
    title: `${brand} vs affirmations`,
    description: `Affirmations give you something to believe. ${brand} records something you did. How they differ, and when each fits.`,
    intro: `Affirmations and ${brand} are both aimed at how you see yourself. They start from opposite ends: one from a statement you’d like to be true, the other from things that already happened.`,
    rows: [
      { aspect: "Where it starts", theirs: "A statement about you, written in advance.", ours: "A thing you did today, written by you." },
      { aspect: "What you do", theirs: "Read it or repeat it.", ours: "Answer one to three questions in a line or two." },
      { aspect: "When you doubt it", theirs: "The statement is the same as yesterday.", ours: "You can check it: it’s dated, numbered and yours." },
      { aspect: "What builds up", theirs: "Familiarity with the statement.", ours: "A record that grows by one each time." },
      { aspect: "On a hard day", theirs: "It can ring hollow.", ours: "Effort counts, even if it didn’t land." },
    ],
    pickTheirs: [
      "A short phrase steadies you in the moment.",
      "You already believe the statement and want the reminder.",
      "You don’t want to write anything.",
    ],
    pickOurs: [
      "Statements about yourself tend to bounce off.",
      "You trust evidence more than encouragement.",
      "You want something to point to when the doubt argues back.",
    ],
    both: "They can go together: the book the E-S-P method comes from uses both. A phrase like “I’ve done hard things” is easier to say with a record behind it.",
  },
];

export const findComparison = (slug: string) => comparisons.find((comparison) => comparison.slug === slug);

/** A comparison as plain Markdown, for agents (/compare/<slug>/index.md). */
export function comparisonMarkdown(c: Comparison): string {
  const cell = (text: string) => text.replace(/\|/g, "\\|");
  const parts = [
    `# ${c.title}`,
    `> ${c.description}`,
    c.intro,
    [
      `| | ${c.other} | ${brand} |`,
      `| --- | --- | --- |`,
      ...c.rows.map(({ aspect, theirs, ours }) => `| ${cell(aspect)} | ${cell(theirs)} | ${cell(ours)} |`),
    ].join("\n"),
    `## ${c.other} fits better if`,
    c.pickTheirs.map((line) => `- ${line}`).join("\n"),
    `## ${brand} fits better if`,
    c.pickOurs.map((line) => `- ${line}`).join("\n"),
    `## Can you use both?`,
    c.both,
    `## More`,
    [
      `- This page: ${siteUrl}${comparePath(c.slug)}`,
      `- What ${brand} is: ${siteUrl}/index.md`,
      `- The E-S-P method: ${siteUrl}/esp-method/index.md`,
    ].join("\n"),
  ];
  return `${parts.join("\n\n")}\n`;
}
