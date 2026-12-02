import { defineLanding } from "../landing";
import { home } from "./home";

// For fear of public speaking: the examples are every kind of speaking up, small ones included.

export const publicSpeaking = defineLanding("public-speaking", {
  ...home,

  meta: {
    tagline: "A confidence practice for public speaking",
    description:
      "Nervous about speaking in front of people? inCordo is a daily practice for building proof: bank every time you spoke up, what went right and where you improved, and flip back through it before your next talk.",
  },

  hero: {
    title: ["Proof you can speak up,", "from every time you did."],
    intro: "inCordo is a daily confidence practice for people who dread speaking up.",
    body: "Each time you speak, write down what you actually did: the {effort}, a {success}, a bit of {progress}. Then watch the proof add up.",
  },

  problem: {
    ...home.problem,
    title: ["Good talks fade fast.", "The one stumble sticks around."],
    sub: "That’s how memory is wired, not a flaw in you. But how you feel walking up to speak shouldn’t rest on the one time your mind went blank.",
    week: [
      "Asked a question in the all-hands.",
      "Practised the opening out loud, twice.",
      "Paused instead of saying “um”.",
      "Gave the toast at dinner.",
      "Presented the update, slides and all.",
    ],
  },

  areas: ["Courage", "Delivery", "Calm", "Prep"],

  flipBack: {
    ...home.flipBack,
    stack: [
      { area: 0, field: "E", line: "Volunteered to present when nobody else would." },
      { area: 1, field: "S", line: "Got a laugh on the line I almost cut." },
      { area: 2, field: "P", line: "Lost my place, breathed, and found it again." },
      { area: 3, field: "E", line: "Rehearsed the talk standing up, with a timer." },
      { area: 1, field: "S", line: "Someone quoted my point back to me afterwards." },
    ],
  },

  phone: {
    today: {
      E: "Spoke in the first five minutes of the meeting.",
      S: "Finished the talk inside my time.",
      P: "Looked up from my notes more than last time.",
    },
    pool: {
      E: [
        "Recorded a run-through and watched it back.",
        "Introduced myself to the room.",
        "Said the hard part slowly.",
        "Stayed for the questions.",
      ],
      S: [
        "The room was quiet for the right reasons.",
        "Answered a question I hadn’t prepared for.",
        "They asked me to give it again next month.",
        "My voice held from start to finish.",
      ],
      P: [
        "Shaky hands settled after the first minute.",
        "Cut ten slides and missed none of them.",
        "Fewer filler words than in last week’s recording.",
        "Made eye contact with the back row.",
      ],
    },
  },

  faq: {
    eyebrow: "Questions",
    title: "Fair questions. Plain answers.",
    items: [
      {
        q: "Will this stop me being nervous?",
        a: "Probably not, and it doesn’t promise to. Nerves before speaking are normal. What inCordo gives you is evidence to hold next to them: a record of the times you spoke anyway, and what went right.",
      },
      {
        q: "What do I write if the talk went badly?",
        a: "The effort. You prepared, you stood up and you finished, and that counts even if it didn’t land. Then look for one thing that moved forward compared with last time.",
      },
      {
        q: "How should I use it before a presentation?",
        a: "Open your Stack and flip back through your own lines about past talks, meetings and rehearsals. Memory research finds that bringing something back to mind makes it easier to reach for next time. Most of those studies are about learning facts, and inCordo applies the same principle to your own evidence.",
      },
      {
        q: "Does it only count if I gave a speech?",
        a: "No. A question in a meeting, a toast, a rehearsal out loud: each one is a deposit. Small ones are the point, because hundreds of them are hard to argue with.",
      },
    ],
  },
});
