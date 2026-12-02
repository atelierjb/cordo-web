import { defineLanding } from "../landing";

// The home page's copy (the site's main landing page, "/"): the examples are from working life.
// The privacy lines are the App Store's privacy screenshot's titles and lines.

export const home = defineLanding("home", {
  meta: {
    tagline: "A daily confidence practice",
    description:
      "A daily confidence practice. Bank what you did across Effort, Success and Progress, watch your balance grow, and flip back through the proof on a doubting day.",
  },

  hero: {
    title: ["Proof you’re more capable", "than you think."],
    intro: "inCordo is a daily confidence practice.",
    body: "Write down what you actually did: the {effort}, a {success}, a bit of {progress}. Then watch the proof add up.",
  },

  problem: {
    eyebrow: "The problem",
    title: ["Your daily wins fade fast.", "Your misses stick around."],
    sub: "That’s how memory is wired, not a flaw in you. But how capable you feel shouldn’t depend on what you happen to remember.",
    week: [
      "Spoke up first in the standup.",
      "Held my read through the whole client call.",
      "Shipped the fix even though it was late.",
      "Asked for the feedback I was avoiding.",
      "Gave the talk I’d been dreading.",
    ],
  },

  reframe: {
    theirs: "Other apps ask how your day was.",
    ours: "This one asks what you did with it.",
    mark: "what you did",
  },

  prompts: {
    eyebrow: "Deposit what you did",
    lead: "Before it fades, jot down",
    items: [
      {
        before: "the ",
        word: "effort",
        after: " you gave,",
        line: "What you gave counts, even if it didn’t land. Showing up for the hard thing is evidence too.",
      },
      {
        before: "a ",
        word: "success",
        after: " you had,",
        line: "What went right, big or small — a yes, a reply, a thing that finally worked.",
      },
      {
        before: "a bit of ",
        word: "progress",
        after: " you made.",
        line: "Where you moved forward — measured against where you were, not against anyone else.",
      },
    ],
    credit: "That’s the E-S-P method from sports psychologist Dr. Nate Zinsser.",
    how: "Answer one or all three, in your own words, whenever it suits you. Save it, and that’s a deposit.",
  },

  addsUp: {
    eyebrow: "It adds up",
    title: ["One deposit is small.", "Hundreds are hard to argue with."],
    sub: "Every deposit is kept, numbered and dated. Over weeks and months, it becomes a record your doubts can’t talk you out of.",
    calendarTitle: ["Show up day by day,", "the proof piles up."],
    feelingTitle: ["From a fleeting feeling", "to a record of proof."],
    areasTitle: ["See what you’re building,", "area by area."],
    balanceTitle: "A balance that only goes up.",
    balanceBody: "No streaks to break. No score to lose. Miss a week and it’s all still here.",
  },

  areas: ["Courage", "Craft", "Patience", "Leading"],

  flipBack: {
    eyebrow: "Stack of proof",
    title: ["On a doubting day,", "flip back to your proof."],
    sub: ["Swipe back through what you’ve already deposited,", "one line at a time, in your own words."],
    stack: [
      { area: 0, field: "E", line: "Sat with the awkward silence instead of filling it." },
      { area: 1, field: "S", line: "The client signed off on the first draft." },
      { area: 2, field: "P", line: "Explained the plan twice without rushing it." },
      { area: 0, field: "E", line: "Asked the question everyone else was avoiding." },
      { area: 3, field: "S", line: "The team ran the review without me." },
    ],
  },

  phone: {
    today: {
      E: "Went for the run anyway, in the rain.",
      S: "Finished the report a day early.",
      P: "Spoke up once more than last week.",
    },
    pool: {
      E: [
        "Rewrote the intro until it was honest.",
        "Made the call I’d put off all week.",
        "Practised the talk out loud, twice.",
        "Cooked instead of ordering in, again.",
        "Kept the phone in the other room all evening.",
        "Stayed with the hard problem past the first wall.",
      ],
      S: [
        "The pitch landed: they want a second meeting.",
        "Fixed the bug that’s haunted us since June.",
        "A client wrote to say thank you.",
        "Nailed the chord change I’ve been stuck on.",
        "My idea made it into the plan.",
        "The demo ran without a hitch.",
      ],
      P: [
        "Ran 5k without stopping for the first time.",
        "Inbox under 20 for the first time in months.",
        "Read two chapters before bed.",
        "Said no to one thing, and it was fine.",
        "Two drafts in, and it finally has a shape.",
        "Asked for help a day sooner than last time.",
      ],
    },
  },

  privacy: {
    eyebrow: "Private by design",
    title: "This is your practice. Yours alone.",
    sub: "What you write stays between you and your phone. We never see it.",
    promises: [
      { title: "On your device.", body: "Stored privately on your iPhone. Works offline." },
      { title: "Syncs through your own iCloud.", body: "End-to-end encrypted. Only you hold the keys." },
      { title: "No ads. No tracking.", body: "No analytics, no ad trackers. Nothing is collected." },
      { title: "Export everything, anytime.", body: "Your whole history as Markdown, member or not." },
    ],
  },

  why: {
    eyebrow: "Why it works",
    title: ["A practice shaped by", "how confidence is built."],
    sub: ["Each part of inCordo is grounded in well-documented research", "on memory, belief and performance."],
  },

  closing: {
    nots: ["This is not pep talk.", "This is not a journal.", "This is not a quick fix."],
    is: "Just you, and the proof.",
  },
});
