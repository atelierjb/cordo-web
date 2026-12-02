// The pages built on the landing layout beside the home page, each at /for/<slug>: who or what it's
// for, as the footer and the sitemap name it. Only names here (the footer is on every page); the
// copy is in index.ts.

export const variantLinks = [
  { slug: "athletes", label: "Athletes" },
  { slug: "founders", label: "Founders" },
  { slug: "students", label: "Students" },
  { slug: "impostor-syndrome", label: "Impostor syndrome" },
  { slug: "public-speaking", label: "Public speaking" },
  { slug: "self-doubt", label: "Self-doubt" },
] as const;

export type VariantSlug = (typeof variantLinks)[number]["slug"];

export const variantPath = (slug: string) => `/for/${slug}`;

/** Whether a path is a page on the landing layout: the nav follows its sections, and it starts on night. */
export const isLandingPath = (pathname: string) => pathname === "/" || pathname.startsWith("/for/");
