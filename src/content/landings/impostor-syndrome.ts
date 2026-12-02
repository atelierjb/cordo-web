import { defineLanding } from "../landing";
import { home } from "./home";

// For impostor feelings: the examples are about owning what you did. It's a practice, not treatment,
// and the questions say so.

export const impostorSyndrome = defineLanding("impostor-syndrome", {
  ...home,

  meta: {
    tagline: "A daily practice for impostor feelings",
    description:
      "Feel like a fraud despite what you’ve done? inCordo is a daily practice for keeping the evidence: bank your effort, successes and progress, and flip back through the proof when impostor feelings show up.",
  },

  hero: {
    title: ["Proof you’re not a fraud,", "in your own words."],
    intro: "inCordo is a daily practice for impostor feelings.",
    body: "Write down what you actually did: the {effort}, a {success}, a bit of {progress}. Then watch the proof add up.",
  },

  problem: {
    ...home.problem,
    title: ["Your wins feel like luck.", "Your mistakes feel like proof."],
    sub: "That’s how memory is wired, not a flaw in you. Praise slides off and slips stick, so the feeling of being found out can outlast the evidence against it.",
    week: [
      "Answered the question without hedging.",
      "Took the credit when they offered it.",
      "Sent the draft before it felt perfect.",
      "Said “I don’t know yet” in the meeting.",
      "Led the review I thought I’d botch.",
    ],
  },

  areas: ["Courage", "Craft", "Candor", "Leading"],

  flipBack: {
    ...home.flipBack,
    stack: [
      { area: 0, field: "E", line: "Applied for the role I assumed was out of reach." },
      { area: 1, field: "S", line: "They asked me to run the next workshop." },
      { area: 2, field: "P", line: "Took the compliment without explaining it away." },
      { area: 0, field: "E", line: "Shared the half-finished idea in the meeting." },
      { area: 3, field: "S", line: "My review said what I’d hoped it would." },
    ],
  },

  phone: {
    today: {
      E: "Spoke first instead of waiting to be sure.",
      S: "The work shipped, and it was mine.",
      P: "Caught the “just lucky” thought and wrote this instead.",
    },
    pool: {
      E: [
        "Prepared properly instead of over-preparing.",
        "Asked the question I thought was too basic.",
        "Put my name on the proposal.",
        "Disagreed out loud, politely.",
      ],
      S: [
        "A colleague asked how I’d done it.",
        "The client came back for more.",
        "Got the offer.",
        "Nobody found a hole in my analysis.",
      ],
      P: [
        "Said thank you instead of “it was nothing”.",
        "Checked the email once before sending, not five times.",
        "Remembered last month’s win without prompting.",
        "Felt the doubt and did it anyway, sooner.",
      ],
    },
  },

  faq: {
    eyebrow: "Questions",
    title: "Fair questions. Plain answers.",
    items: [
      {
        q: "Can an app fix impostor syndrome?",
        a: "No, and inCordo doesn’t claim to. It isn’t therapy or treatment. It’s a daily practice that keeps a factual record of what you did, so the feeling of being a fraud has something concrete to be checked against.",
      },
      {
        q: "Why would writing things down help?",
        a: "Impostor feelings lean on a selective memory: wins get put down to luck and forgotten, while mistakes stay vivid. Banking what you did on purpose keeps the other half of the picture, in your own words, numbered and dated.",
      },
      {
        q: "Isn’t this just affirmations?",
        a: "It’s the opposite. An affirmation tells you something you may not believe. A deposit records something that happened. inCordo only asks what you did.",
      },
      {
        q: "What if I can’t think of anything to write?",
        a: "Start with effort. What you gave counts even if it didn’t land, so showing up for the hard thing is a deposit. One line is enough.",
      },
      {
        q: "When should I look for more help?",
        a: "If self-doubt is affecting your health, your work or your relationships, talk to a doctor or a mental health professional. inCordo can sit alongside that support, but it doesn’t replace it.",
      },
    ],
  },
});
