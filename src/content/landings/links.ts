// The pages built on the landing layout beside the home page, each at /for/<slug>: who or what it's
// for, as the footer and the sitemap name it, and what it's about in a few words (llms.txt). Only
// names here (the footer is on every page); the copy is in index.ts. `kind` says which footer list it's
// in: an audience (For) or a problem (Helps with).

export const variantLinks = [
  { slug: "athletes", kind: "audience", label: "Athletes", about: "training and competition" },
  { slug: "founders", kind: "audience", label: "Founders", about: "building a company" },
  { slug: "students", kind: "audience", label: "Students", about: "studying and exams" },
  { slug: "impostor-syndrome", kind: "problem", label: "Impostor syndrome", about: "feeling like a fraud despite what you've done" },
  { slug: "public-speaking", kind: "problem", label: "Public speaking", about: "nerves about speaking in front of people" },
  { slug: "self-doubt", kind: "problem", label: "Self-doubt", about: "second-guessing yourself more than your record deserves" },
] as const;

export type VariantSlug = (typeof variantLinks)[number]["slug"];

export const variantPath = (slug: string) => `/for/${slug}`;

/** Whether a path is a page on the landing layout: the nav follows its sections, and it starts on night. */
/** The E-S-P method page (content/esp.ts): on the landing layout too. */
export const espPath = "/esp-method";

export const isLandingPath = (pathname: string) =>
  pathname === "/" || pathname.startsWith("/for/") || pathname === espPath;
