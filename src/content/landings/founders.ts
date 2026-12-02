import { defineLanding } from "../landing";
import { home } from "./home";

// For founders: the examples are from building a company.

export const founders = defineLanding("founders", {
  ...home,

  meta: {
    tagline: "A confidence practice for founders",
    description:
      "A daily confidence practice for founders. Bank what you actually did while building, the effort, the successes and the progress, and flip back through the proof on a doubting day.",
  },

  hero: {
    title: ["Proof you’re building more", "than it feels like."],
    intro: "inCordo is a daily confidence practice for founders.",
    body: "At the end of the day, write down what you actually did: the {effort}, a {success}, a bit of {progress}. Then watch the proof add up.",
  },

  problem: {
    ...home.problem,
    title: ["Shipped work fades fast.", "The lost deal sticks around."],
    sub: "That’s how memory is wired, not a flaw in you. But how capable you feel shouldn’t swing with this week’s numbers.",
    week: [
      "Made the five calls I’d been putting off.",
      "Shipped the release without one more polish.",
      "Said no to a feature that didn’t fit.",
      "Told the team the runway, plainly.",
      "Asked a customer why they left.",
    ],
  },

  areas: ["Courage", "Product", "Focus", "Leading"],

  flipBack: {
    ...home.flipBack,
    stack: [
      { area: 0, field: "E", line: "Pitched again the morning after a hard no." },
      { area: 1, field: "S", line: "The first customer renewed without being asked." },
      { area: 2, field: "P", line: "One priority this week, and I kept to it." },
      { area: 0, field: "E", line: "Had the conversation about equity I was avoiding." },
      { area: 3, field: "S", line: "The team shipped while I was offline." },
    ],
  },

  phone: {
    today: {
      E: "Wrote the investor update, bad news first.",
      S: "A trial user turned into a paying one.",
      P: "Closed the laptop an hour earlier than last week.",
    },
    pool: {
      E: [
        "Rewrote the pricing page for the third time.",
        "Called the customer instead of emailing.",
        "Stayed with the bug until I understood it.",
        "Did the books before they were due.",
      ],
      S: [
        "A stranger signed up from a search.",
        "The demo ran without a hitch.",
        "An investor asked for the deck.",
        "Support inbox at zero by noon.",
      ],
      P: [
        "Explained what we do in one sentence.",
        "Hired help for the thing I’m slow at.",
        "Onboarding takes half the steps it did.",
        "Asked for advice a week sooner than last time.",
      ],
    },
  },

  faq: {
    eyebrow: "Questions",
    title: "Fair questions. Plain answers.",
    items: [
      {
        q: "I already track metrics. Why this too?",
        a: "Metrics tell you how the company is doing. They don’t tell you what you did, and on a flat week they can read like a verdict on you. inCordo keeps the other record: the effort you gave, what went right and where you moved forward, whatever the dashboard says.",
      },
      {
        q: "I don’t have time for a journal.",
        a: "It isn’t one. A deposit is a line or two under one, two or three prompts, and you make it whenever it suits you. There are no streaks to keep alive, so a week of launch chaos costs you nothing.",
      },
      {
        q: "What do I do with it on a bad day?",
        a: "Open your Stack and flip back through your own lines. After a lost deal or a hard board call, it shows you what you’ve actually done, in your own words.",
      },
      {
        q: "Can my co-founder or team see it?",
        a: "No. It’s a private practice for one person. Deposits are stored on your iPhone and sync through your own iCloud, end-to-end encrypted, and inCordo can’t read them.",
      },
    ],
  },
});
