import type { LandingContent } from "../landing";
import { athletes } from "./athletes";
import { founders } from "./founders";
import { impostorSyndrome } from "./impostor-syndrome";
import { variantLinks, type VariantSlug } from "./links";
import { publicSpeaking } from "./public-speaking";
import { selfDoubt } from "./self-doubt";
import { students } from "./students";

// Every page at /for/<slug>, with its copy. A new one: its file here, its name in links.ts, and a
// line below (TypeScript asks for it).

const contents: Record<VariantSlug, LandingContent> = {
  athletes,
  founders,
  students,
  "impostor-syndrome": impostorSyndrome,
  "public-speaking": publicSpeaking,
  "self-doubt": selfDoubt,
};

export const variants = variantLinks.map((link) => ({ ...link, content: contents[link.slug] }));

export const findVariant = (slug: string) => variants.find((variant) => variant.slug === slug);
