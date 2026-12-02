import { espPath } from "./landings/links";
import { brand, contactEmail, siteUrl } from "./site";
import { whyCards } from "./why";

// The E-S-P method page (/esp-method): what the method is and how to do it, with or without the app.
// It describes the method in our own words and sends readers to the book for the full account; the
// note that inCordo is independent of Dr. Zinsser is part of the page, not small print to drop.

export { espPath };

export const esp = {
  meta: {
    title: "The E-S-P method: Effort, Success, Progress, explained",
    description:
      "What the E-S-P method is, where it comes from, and how to do it in about five minutes a day, with examples.",
  },

  hero: {
    title: ["Three questions", "that build proof."],
    /** Three words in {braces}: they light up in turn with the rings, as on the home page. */
    lead: "The E-S-P method is a short daily reflection. Write down what you actually did: the {effort}, a {success}, a bit of {progress}.",
    card: {
      title: "Today’s deposit",
      meta: "#248 · Sep 29",
      lines: [
        { field: "E", name: "Effort", line: "Went for the run anyway, in the rain." },
        { field: "S", name: "Success", line: "Finished the report a day early." },
        { field: "P", name: "Progress", line: "Spoke up once more than last week." },
      ],
    },
  },

  method: {
    eyebrow: "The method",
    title: ["Ask what you did,", "not how you feel."],
    /** Footnote 1 (the source) follows the first sentence. */
    credit: "E-S-P comes from sports psychologist Dr. Nate Zinsser.",
    how: "Once a day, write down one of each. It takes about five minutes.",
    questions: [
      {
        field: "E",
        name: "Effort",
        question: "Where did I put in effort?",
        line: "What you gave counts, even if it didn’t land. Showing up for the hard thing is evidence too.",
      },
      {
        field: "S",
        name: "Success",
        question: "What did I get right?",
        line: "What went right, big or small: a yes, a reply, a thing that finally worked.",
      },
      {
        field: "P",
        name: "Progress",
        question: "Where did I make progress?",
        line: "Where you moved forward, measured against where you were, not against anyone else.",
      },
    ],
  },

  reframe: {
    theirs: "Doubt remembers what went wrong.",
    ours: "E-S-P reflects what you did.",
    /** The marked words, exactly as in `ours` (its full stop included: they end the line). */
    mark: "what you did.",
  },

  account: {
    eyebrow: "Why it adds up",
    title: ["Confidence works", "like an account."],
    sub: "Each effort, success or bit of progress you remember is a deposit. Writing them down keeps them where you can find them.",
    writeTitle: ["Write it down", "before it fades."],
    /** Monday to Friday, as the home page's fading week. */
    week: [
      "Finished the last interval at pace.",
      "Made the five calls I’d been putting off.",
      "Asked a question in the lecture.",
      "Took the credit when they offered it.",
      "Gave the toast at dinner.",
    ],
    pilesTitle: ["Memory keeps the misses.", "Paper keeps the rest."],
    readTitle: ["Read it back", "before it matters."],
    card: { area: "Courage", line: "Asked the question everyone else was avoiding.", seq: 226, date: "Sep 12" },
    balanceTitle: "One deposit is small.",
    balanceBody: "Three lines a day is about a thousand a year. That is hard to argue with.",
  },

  why: {
    eyebrow: "Why it works",
    // The cards are inCordo's own reasoning (the book, for one, recommends affirmations too), and the
    // heading says so.
    title: ["Why inCordo", "is built on it."],
    sub: ["Our own reading of the research on memory, belief and performance.", "These are inCordo’s reasons, not the book’s."],
  },

  steps: {
    eyebrow: "How to do it",
    title: ["Four steps,", "with or without an app."],
    items: [
      { title: "Pick a moment.", body: "The end of the day works well, while it’s still close. In the morning, look back on yesterday." },
      { title: "Answer all three.", body: "One of each, a line or two, in your own words. More if you have them." },
      { title: "Keep them together.", body: "A notebook, a notes file or an app: anywhere you can find every line again." },
      { title: "Read back.", body: "Before the race, the pitch or the exam, flip through what you wrote." },
    ],
  },

  faq: {
    eyebrow: "Questions",
    title: "Fair questions. Plain answers.",
    items: [
      {
        q: "Is E-S-P the same as a gratitude journal?",
        a: "No. A gratitude journal asks what you’re thankful for. E-S-P asks what you did: the effort you gave, what you got right, where you moved forward.",
      },
      {
        q: "Do I need all three every day?",
        a: `The method asks for one of each, every day. If you can’t find one, the book’s advice is to look at the day more closely. ${brand} is more lenient: you can bank one, two or three.`,
      },
      {
        q: "What if I miss a day, or a week?",
        a: "Nothing is lost. What you’ve already written is still there. Start again with today.",
      },
      {
        q: `Do I need ${brand} to do this?`,
        a: `No. Pen and paper works. ${brand} keeps every line numbered and dated, and hands them back when you need them.`,
      },
    ],
  },

  source: {
    /** The book's page, for the link in the note. Empty: the title is set without a link. */
    bookUrl: "https://www.natezinsser.com/book",
    before: "The E-S-P method comes from Dr. Nate Zinsser, former director of West Point’s Performance Psychology Program, and his book ",
    book: "The Confident Mind",
    after: `. This page describes the method in our own words; the book is the full account. ${brand} is an independent app, not affiliated with or endorsed by Dr. Zinsser.`,
  },

  closing: {
    nots: ["Not a test you can fail.", "Not a mantra.", "Not a mood tracker."],
    is: "Three questions, and what you did.",
  },
} as const;

/** The page's words as plain Markdown, for agents (/esp-method/index.md). */
export function espMarkdown(): string {
  const e = esp;
  const line = (lines: readonly string[]) => lines.join(" ");
  const parts = [
    `# ${e.meta.title}`,
    `> ${e.meta.description}`,
    `${line(e.hero.title)} ${e.hero.lead.replace(/[{}]/g, "")}`,
    `## ${e.method.eyebrow}`,
    `${line(e.method.title)} ${e.method.credit} ${e.method.how}`,
    e.method.questions.map(({ name, question, line: text }) => `- **${name}: ${question}** ${text}`).join("\n"),
    `${e.reframe.theirs} ${e.reframe.ours}`,
    `## ${e.account.eyebrow}`,
    `${line(e.account.title)} ${e.account.sub}`,
    [
      `- ${line(e.account.writeTitle)} For example: ${e.account.week.join(" ")}`,
      `- ${line(e.account.pilesTitle)}`,
      `- ${line(e.account.readTitle)}`,
      `- ${e.account.balanceTitle} ${e.account.balanceBody}`,
    ].join("\n"),
    `## ${e.why.eyebrow}`,
    `${line(e.why.title)} ${line(e.why.sub)}`,
    whyCards
      .filter((card) => !card.ownView)
      .map(({ tag, title, detail }) => `- **${title}** (${tag}): ${detail}`)
      .join("\n"),
    `## ${e.steps.eyebrow}`,
    line(e.steps.title),
    e.steps.items.map(({ title, body }, i) => `${i + 1}. **${title}** ${body}`).join("\n"),
    `## ${e.faq.title}`,
    e.faq.items.map(({ q, a }) => `### ${q}\n\n${a}`).join("\n\n"),
    `## Source`,
    `${e.source.before}${e.source.book}${e.source.after}`,
    `## More`,
    [
      `- This page: ${siteUrl}${espPath}`,
      `- Home: ${siteUrl}/`,
      ...(contactEmail ? [`- Contact: ${contactEmail}`] : []),
    ].join("\n"),
  ];
  return `${parts.join("\n\n")}\n`;
}
