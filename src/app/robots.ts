import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";

// /robots.txt: everything may be read, by search engines and agents alike; the sitemap lists it.

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
