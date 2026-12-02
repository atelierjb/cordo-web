import { espWords, type LandingContent } from "./landing";
import { brand, contactEmail, siteUrl } from "./site";
import { whyCards } from "./why";

// A landing page as plain Markdown, for agents and anything else that reads text rather than a
// layout: the same words as the page, in the page's order, with nothing added.

export function landingMarkdown(content: LandingContent, path: string): string {
  const c = content;
  const line = (lines: readonly string[]) => lines.join(" ");
  const body = espWords(c.hero.body).join("");
  const prompts = ["Effort", "Success", "Progress"].map((name, i) => `- **${name}:** ${c.prompts.items[i].line}`);
  const sentence = c.prompts.items.map(({ before, word, after }) => `${before}${word}${after}`).join(" ");

  const parts = [
    `# ${brand}: ${c.meta.tagline}`,
    `> ${c.meta.description}`,
    `${line(c.hero.title)} ${c.hero.intro} ${body}`,
    `## ${c.problem.eyebrow}`,
    `${line(c.problem.title)} ${c.problem.sub}`,
    `A week of things you did, fading from memory:`,
    c.problem.week.map((day) => `- ${day}`).join("\n"),
    `${c.reframe.theirs} ${c.reframe.ours}`,
    `## ${c.prompts.eyebrow}`,
    `${c.prompts.lead} ${sentence} ${c.prompts.credit} ${c.prompts.how}`,
    prompts.join("\n"),
    `## ${c.addsUp.eyebrow}`,
    `${line(c.addsUp.title)} ${c.addsUp.sub}`,
    [
      `- ${line(c.addsUp.calendarTitle)}`,
      `- ${line(c.addsUp.feelingTitle)}`,
      `- ${line(c.addsUp.areasTitle)} For example: ${c.areas.join(", ")}.`,
      `- ${c.addsUp.balanceTitle} ${c.addsUp.balanceBody}`,
    ].join("\n"),
    `## ${c.flipBack.eyebrow}`,
    `${line(c.flipBack.title)} ${line(c.flipBack.sub)} Examples of deposits:`,
    c.flipBack.stack.map(({ area, line: text }) => `- ${text} (${c.areas[area]})`).join("\n"),
    `## ${c.privacy.eyebrow}`,
    `${c.privacy.title} ${c.privacy.sub}`,
    c.privacy.promises.map(({ title, body: text }) => `- **${title}** ${text}`).join("\n"),
    `## ${c.why.eyebrow}`,
    `${line(c.why.title)} ${line(c.why.sub)}`,
    whyCards
      .filter((card) => !card.ownView)
      .map(({ tag, title, detail }) => `- **${title}** (${tag}): ${detail}`)
      .join("\n"),
    ...(c.faq ? [`## ${c.faq.title}`, c.faq.items.map(({ q, a }) => `### ${q}\n\n${a}`).join("\n\n")] : []),
    `${c.closing.nots.join(" ")} ${c.closing.is}`,
    `## More`,
    [
      `- This page: ${new URL(path, siteUrl)}`,
      `- Home: ${siteUrl}/`,
      `- Support: ${siteUrl}/support`,
      `- Privacy Policy: ${siteUrl}/privacy`,
      ...(contactEmail ? [`- Contact: ${contactEmail}`] : []),
      `- The E-S-P method comes from Dr. Nate Zinsser's book The Confident Mind. ${brand} is an independent app, not affiliated with or endorsed by Dr. Zinsser.`,
    ].join("\n"),
  ];
  return `${parts.join("\n\n")}\n`;
}
