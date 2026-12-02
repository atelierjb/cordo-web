import type { MetadataRoute } from "next";
import { variantLinks, variantPath } from "@/content/landings/links";
import { siteUrl } from "@/content/site";

// /sitemap.xml: every page, at its canonical address.

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...variantLinks.map(({ slug }) => variantPath(slug)), "/support", "/privacy", "/terms"];
  return paths.map((path) => ({ url: new URL(path, siteUrl).toString() }));
}
