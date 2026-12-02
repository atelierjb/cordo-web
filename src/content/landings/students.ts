import { defineLanding } from "../landing";
import { home } from "./home";

// For students: the examples are from studying and exams.

export const students = defineLanding("students", {
  ...home,

  meta: {
    tagline: "A confidence practice for students",
    description:
      "A daily confidence practice for students. Bank the effort, the successes and the progress from each study day, and flip back through the proof before an exam.",
  },

  hero: {
    title: ["Proof you know more", "than exam nerves say."],
    intro: "inCordo is a daily confidence practice for students.",
    body: "After studying, write down what you actually did: the {effort}, a {success}, a bit of {progress}. Then watch the proof add up.",
  },

  problem: {
    ...home.problem,
    title: ["Study days fade fast.", "One bad grade sticks around."],
    sub: "That’s how memory is wired, not a flaw in you. But how capable you feel before an exam shouldn’t depend on the one result you can’t forget.",
    week: [
      "Asked a question in the lecture.",
      "Did the problem set without the answers.",
      "Rewrote my notes until they made sense.",
      "Went to office hours for the first time.",
      "Handed the essay in a day early.",
    ],
  },

  areas: ["Focus", "Courage", "Craft", "Patience"],

  flipBack: {
    ...home.flipBack,
    stack: [
      { area: 0, field: "E", line: "Two hours on the chapter with my phone in my bag." },
      { area: 1, field: "S", line: "Presented to the seminar and my voice held." },
      { area: 3, field: "P", line: "Got through the proof I gave up on last week." },
      { area: 1, field: "E", line: "Emailed the professor to ask for feedback." },
      { area: 2, field: "S", line: "The lab report came back with one correction." },
    ],
  },

  phone: {
    today: {
      E: "Started the reading before I felt ready.",
      S: "Explained the concept to a friend, and it held up.",
      P: "Finished the practice paper ten minutes faster.",
    },
    pool: {
      E: [
        "Reviewed my flashcards on the bus.",
        "Started the essay with a bad first paragraph.",
        "Stayed for the whole study group.",
        "Did the reading before the lecture, for once.",
      ],
      S: [
        "Got the grade I was aiming for.",
        "The tutor read my answer out as an example.",
        "Solved it without looking at the notes.",
        "My part of the group project was done on time.",
      ],
      P: [
        "Read a paper in one sitting.",
        "Fewer mistakes on the same kind of problem.",
        "Spoke up twice in the seminar instead of once.",
        "Planned the week and kept most of it.",
      ],
    },
  },

  faq: {
    eyebrow: "Questions",
    title: "Fair questions. Plain answers.",
    items: [
      {
        q: "Is this a study planner?",
        a: "No. It doesn’t schedule anything or count hours. It keeps a record of what you did: the effort you put in, what went right and where you improved, so you can see it when your nerves say otherwise.",
      },
      {
        q: "How does it help before an exam?",
        a: "Open your Stack and flip back through your own lines from the weeks of preparation. In the research on self-efficacy, the strongest source of belief in your own ability is having done the thing before, and this is your record of having done it.",
      },
      {
        q: "What if I miss a few days?",
        a: "Nothing happens. There are no streaks and no scores. Every deposit you’ve made is still there, numbered and dated.",
      },
      {
        q: "What counts as a deposit on a bad day?",
        a: "Effort counts even when it didn’t land. Sitting down with the hard chapter is a deposit, whether or not it made sense yet.",
      },
    ],
  },
});
