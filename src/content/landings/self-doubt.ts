import { defineLanding } from "../landing";
import { home } from "./home";

// For self-doubt: second-guessing, hesitating, not trusting your own record. The examples are from
// the whole of life, not only work. It's a practice, not treatment, and the questions say so.

export const selfDoubt = defineLanding("self-doubt", {
  ...home,

  meta: {
    tagline: "A daily practice for self-doubt",
    description:
      "Doubt yourself more than your record deserves? inCordo is a daily practice for self-doubt: bank what you actually did, the effort, the successes and the progress, and flip back through the proof when the doubt gets loud.",
  },

  hero: {
    title: ["Proof for the days", "you doubt yourself."],
    intro: "inCordo is a daily practice for self-doubt.",
    body: "Write down what you actually did: the {effort}, a {success}, a bit of {progress}. Then watch the proof add up.",
  },

  problem: {
    ...home.problem,
    title: ["What you did fades fast.", "The doubt sticks around."],
    sub: "That’s how memory is wired, not a flaw in you. But doubt is loudest when there’s nothing on record to answer it.",
    week: [
      "Decided without asking three people first.",
      "Started before I felt ready.",
      "Said what I thought in the meeting.",
      "Signed up for the class anyway.",
      "Sent the message I’d rewritten all week.",
    ],
  },

  areas: ["Courage", "Resolve", "Calm", "Growth"],

  flipBack: {
    ...home.flipBack,
    stack: [
      { area: 0, field: "E", line: "Went to the thing alone, and stayed." },
      { area: 1, field: "S", line: "The choice I agonised over turned out fine." },
      { area: 2, field: "P", line: "Noticed the second-guessing and didn’t follow it." },
      { area: 0, field: "E", line: "Asked for what I wanted, in plain words." },
      { area: 3, field: "S", line: "Someone thanked me for advice I nearly kept back." },
    ],
  },

  phone: {
    today: {
      E: "Tried, knowing it might not work.",
      S: "It worked, and I’d almost not tried.",
      P: "Doubted for an hour instead of a day.",
    },
    pool: {
      E: [
        "Booked the appointment I’d been putting off.",
        "Put my hand up for the project.",
        "Showed my work before it was finished.",
        "Had the honest conversation.",
      ],
      S: [
        "A friend said my advice helped.",
        "Finished what I started last month.",
        "They said yes.",
        "Handled the thing I was sure I couldn’t.",
      ],
      P: [
        "Made the call in a minute, not a morning.",
        "Trusted my first answer, and it was right.",
        "Apologised less for taking up space.",
        "Tried again sooner than last time.",
      ],
    },
  },

  faq: {
    eyebrow: "Questions",
    title: "Fair questions. Plain answers.",
    items: [
      {
        q: "Will this make my self-doubt go away?",
        a: "No, and it doesn’t promise to. Some doubt is normal. What inCordo changes is what the doubt has to argue with: a dated record, in your own words, of things you’ve done.",
      },
      {
        q: "How is this different from positive thinking?",
        a: "Positive thinking asks you to believe something. inCordo asks you to record something: what you did today. On a doubting day nobody tells you you’re capable. You read what you did.",
      },
      {
        q: "What do I write when I feel I’ve done nothing?",
        a: "Start with effort. What you gave counts even if it didn’t land, and one line is a deposit. Small ones are the point, because hundreds of them are hard to argue with.",
      },
      {
        q: "When do I use it?",
        a: "Make a deposit whenever it suits you, then open your Stack when the doubt gets loud: before a decision, after a setback, late at night. It hands your own lines back to you, one at a time.",
      },
      {
        q: "What if the doubt doesn’t ease?",
        a: "If doubt is constant, or is getting in the way of daily life, talk to a doctor or a mental health professional. inCordo can sit alongside that support, but it doesn’t replace it.",
      },
    ],
  },
});
