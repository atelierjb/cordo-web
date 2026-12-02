import type { MetadataRoute } from "next";
import { comparePath, comparisons } from "@/content/compare";
import { espPath, variantLinks, variantPath } from "@/content/landings/links";
import { siteUrl } from "@/content/site";

// /sitemap.xml: every page, at its canonical address.

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    espPath,
    "/for",
    ...variantLinks.map(({ slug }) => variantPath(slug)),
    ...comparisons.map(({ slug }) => comparePath(slug)),
    "/support",
    "/privacy",
    "/terms",
  ];
  return paths.map((path) => ({ url: new URL(path, siteUrl).toString() }));
}
