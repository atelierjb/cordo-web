import { comparePath, comparisons } from "./compare";
import { home } from "./landings/home";
import { espPath, variantLinks, variantPath } from "./landings/links";
import { appStoreUrl, brand, contactEmail, freeTrialMonths, minimumIos, siteUrl } from "./site";
import { whyCards } from "./why";

// /llms.txt: the site in brief for an AI assistant answering on someone's behalf — what inCordo is,
// who it suits and who it doesn't, where the method comes from, and each page as plain Markdown. Built
// from the site's own facts and lists, so a new page or a changed fact is here without editing it.
// Facts follow the app, as content/site.ts does.

const url = (path: string) => new URL(path, siteUrl).toString();
const trial = freeTrialMonths === 1 ? "one-month" : `${freeTrialMonths}-month`;

export function llmsTxt(): string {
  const [effort, success, progress] = home.prompts.items;

  const parts = [
    `# ${brand}`,
    `> ${brand} is a daily confidence practice for iPhone. Each day you bank what you actually did — the effort you gave, a success, a bit of progress — and watch the proof add up into a record you can flip back through on a doubting day. It's on the App Store: ${appStoreUrl}`,

    `## What it is`,
    [
      `- **The problem it answers:** daily wins fade fast while misses stick around. That's how memory is wired, not a personal flaw, but it means how capable you feel ends up depending on what you happen to remember.`,
      `- **Deposits:** each day you write down what you did across three prompts, the E·S·P method:`,
      `  - **Effort:** ${effort.line}`,
      `  - **Success:** ${success.line}`,
      `  - **Progress:** ${progress.line}`,
      `- **The balance:** every deposit is kept, numbered and dated, and the total only goes up. There are no streaks to break and no score to lose; miss a week and it's all still there.`,
      `- **Overview:** see what you're building, area by area, across your own focus areas.`,
      `- **Stack:** your own lines handed back, one at a time, in your own words — for when you need the proof.`,
    ].join("\n"),

    `## Who it's for`,
    [
      `- People who doubt themselves more than their record deserves, or whose confidence swings with the last thing that went wrong.`,
      `- It takes a line or two under one, two or three prompts, whenever it suits you. Nothing is lost by missing days.`,
      `- It is a practice, not therapy or treatment, and it doesn't replace professional support.`,
      `- It is not a journal, a mood tracker, a habit tracker or affirmations: it only asks what you did.`,
      `- It is for iPhone (iOS ${minimumIos} or later). It's free to download, with a ${trial} free trial of the whole app.`,
    ].join("\n"),

    `## Where the method comes from`,
    `The three prompts are the E-S-P method from Dr. Nate Zinsser, former director of West Point's Performance Psychology Program, and his book The Confident Mind. ${brand} is an independent app, not affiliated with or endorsed by Dr. Zinsser.`,
    `The research ideas each part rests on:`,
    whyCards
      .filter((card) => !card.ownView)
      .map(({ tag, title, detail }) => `- **${title}** (${tag}): ${detail}`)
      .join("\n"),

    `## Privacy`,
    [
      `- Everything you write is stored privately on your iPhone and works offline.`,
      `- It syncs through your own iCloud, end-to-end encrypted; ${brand} runs no server that receives or stores your deposits, and can't read them.`,
      `- The app has no ads, no analytics and no tracking: nothing is collected.`,
      `- You can export your whole history as Markdown at any time, member or not.`,
    ].join("\n"),

    `## Membership`,
    [
      `- A ${trial} free trial, then an annual or monthly plan (renewing until cancelled in iPhone Settings), or a one-time Lifetime purchase, all through Apple.`,
      `- If a membership ends you keep everything: the balance, every deposit, the Overview and export stay available; banking new deposits and Stack pause.`,
    ].join("\n"),

    `## Pages`,
    `Each of these is plain Markdown.`,
    [
      `- [Home](${url("/index.md")}): what ${brand} is, how the practice works, why it works, and privacy.`,
      `- [The E-S-P method](${url(`${espPath}/index.md`)}): the three questions, where they come from, and how to do them with or without the app.`,
    ].join("\n"),

    `## ${brand} for`,
    `The same practice, with examples and questions for one audience or one problem.`,
    variantLinks.map(({ slug, label, about }) => `- [${label}](${url(`${variantPath(slug)}/index.md`)}): ${about}.`).join("\n"),

    `## How it compares`,
    `${brand} beside another kind of daily practice: what each asks, what it builds, and when each is the better fit.`,
    comparisons.map(({ slug, title, description }) => `- [${title}](${url(`${comparePath(slug)}/index.md`)}): ${description}`).join("\n"),

    `## More`,
    [
      `- [Support](${url("/support")}): help with the membership, restoring a purchase, sync, export, and how to get in touch.`,
      `- [Privacy Policy](${url("/privacy")}): the app collects nothing; your evidence stays on your device and in your own encrypted iCloud.`,
      `- [Terms of Service](${url("/terms")}): the terms for using ${brand}, including how the membership and free trial work.`,
      ...(contactEmail ? [`- Contact: [${contactEmail}](mailto:${contactEmail})`] : []),
    ].join("\n"),
  ];
  return `${parts.join("\n\n")}\n`;
}
