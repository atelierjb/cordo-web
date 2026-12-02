import { defineLanding } from "../landing";
import { home } from "./home";

// For athletes: the examples are from training and competition.

export const athletes = defineLanding("athletes", {
  ...home,

  meta: {
    tagline: "A confidence practice for athletes",
    description:
      "A daily confidence practice for athletes. Bank the effort, the successes and the progress from training and competition, and flip back through the proof before you compete.",
  },

  hero: {
    title: ["Proof you’re more prepared", "than your nerves say."],
    intro: "inCordo is a daily confidence practice for athletes.",
    body: "After training, write down what you actually did: the {effort}, a {success}, a bit of {progress}. Then watch the proof add up.",
  },

  problem: {
    ...home.problem,
    title: ["Good sessions fade fast.", "The bad race sticks around."],
    sub: "That’s how memory is wired, not a flaw in you. But how ready you feel on the start line shouldn’t depend on the last thing that went wrong.",
    week: [
      "Finished the last interval at pace.",
      "Did the rehab exercises, all of them.",
      "Held my form when my legs were gone.",
      "Asked the coach what to fix first.",
      "Rested like the plan said.",
    ],
  },

  areas: ["Grit", "Skill", "Composure", "Recovery"],

  flipBack: {
    ...home.flipBack,
    stack: [
      { area: 0, field: "E", line: "Showed up for the 6 a.m. session after a bad night." },
      { area: 1, field: "S", line: "Hit the split I’ve been chasing since spring." },
      { area: 2, field: "P", line: "Shook off the false start and reset in one breath." },
      { area: 0, field: "E", line: "Did the last set properly when no one was watching." },
      { area: 3, field: "S", line: "First full week back with no pain." },
    ],
  },

  phone: {
    today: {
      E: "Did the whole warm-up instead of skipping ahead.",
      S: "Held race pace through the final rep.",
      P: "Recovered between sets faster than last month.",
    },
    pool: {
      E: [
        "Went out in the rain and did the session anyway.",
        "Stayed on after practice to fix my start.",
        "Kept to the easy pace on the easy day.",
        "Did my mobility work before bed.",
      ],
      S: [
        "A personal best in the time trial.",
        "Coach used my drill as the example.",
        "Landed the move I’ve missed all season.",
        "Made the squad for the weekend.",
      ],
      P: [
        "One more rep than last week at the same weight.",
        "Got eight hours of sleep before the long run.",
        "Nerves settled sooner than at the last meet.",
        "The sore knee handled the full distance.",
      ],
    },
  },

  faq: {
    eyebrow: "Questions",
    title: "Fair questions. Plain answers.",
    items: [
      {
        q: "Is inCordo built for athletes?",
        a: "It’s built for anyone who wants confidence that rests on what they’ve done, and its method comes from sport. The three prompts, Effort, Success and Progress, are the E-S-P method from sports psychologist Dr. Nate Zinsser’s book The Confident Mind. inCordo is independent, and not affiliated with or endorsed by Dr. Zinsser.",
      },
      {
        q: "How is this different from a training log?",
        a: "A training log records the session: distances, weights, times. inCordo records what the session says about you: the effort you gave, what went right, where you moved forward. There are no streaks and no scores, so a rest day or an injury week takes nothing away.",
      },
      {
        q: "When should I make a deposit?",
        a: "Whenever it suits you. Straight after training works well, while the session is fresh. Answer one prompt or all three, in a line or two each.",
      },
      {
        q: "How do I use it before a competition?",
        a: "Open your Stack and flip back through your own lines, one at a time. It hands you back what you actually did in training, in your own words, which is steadier to stand on than a pep talk.",
      },
    ],
  },
});
