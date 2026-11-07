// The six Why it works cards — App/Features/Science/ScienceView.swift (ScienceCard.all). The last
// two are Cordo's own reasoning, not research, and say so in their tag.
import { brand } from "./site";

export type WhyCard = { tag: string; title: string; detail: string; ownView?: boolean };

const ownView = `How ${brand} sees it`;

export const whyCards: WhyCard[] = [
  {
    tag: "Negativity bias",
    title: "Wins don't stick on their own",
    detail:
      "We tend to hold onto what goes wrong and let the good slide off — one of the better-documented habits of memory. Banking what you did on purpose is how you keep it: the practice does deliberately what memory won't do for free.",
  },
  {
    tag: "Self-efficacy",
    title: "Belief is built from proof",
    detail:
      "In the research on self-efficacy, the strongest source of belief in your own ability is having done the thing before. Every deposit is a piece of that record, in your own words, that you can point to.",
  },
  {
    tag: "Retrieval practice",
    title: "Recall is a rep",
    detail:
      "Memory research finds that bringing something back to mind makes it easier to reach for next time. Most of those studies are about learning facts, but the same principle applies: revisiting your evidence is practice at finding it when you need it.",
  },
  {
    tag: "Deliberate review",
    title: "Game tape, not affirmations",
    detail:
      "Athletes review what actually happened in the game rather than telling themselves it went well. Confidence you can trust is the kind you can back up, and a record of what you did is something you can look at.",
  },
  {
    tag: ownView,
    ownView: true,
    title: "Every deposit counts toward who you are",
    detail:
      "Who you're becoming is the sum of small things you actually did, kept where you can see them. The balance is that sum made visible — and a missed day never takes from it.",
  },
  {
    tag: ownView,
    ownView: true,
    title: "Worth that survives a bad day",
    detail:
      "Effort is bankable on any day, and nothing resets: one bad result or a missed day can't take away what you've already built.",
  },
];
