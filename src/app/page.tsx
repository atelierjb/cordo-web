import type { Metadata } from "next";
import { AppJsonLd, SiteJsonLd } from "@/components/json-ld";
import { LandingPage } from "@/components/landing-page";
import { home } from "@/content/landings/home";

// The home page: the landing layout (components/landing-page.tsx) with the site's main copy
// (content/landings/home.ts). Its title and description are the site's (layout.tsx).

// The same words as Markdown at /index.md (index.md/route.ts).
export const metadata: Metadata = { alternates: { canonical: "/", types: { "text/markdown": "/index.md" } } };

export default function Home() {
  return (
    <>
      <LandingPage content={home} />
      <AppJsonLd content={home} path="/" />
      <SiteJsonLd />
    </>
  );
}
