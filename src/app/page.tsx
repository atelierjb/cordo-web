import type { Metadata } from "next";
import { AppJsonLd } from "@/components/json-ld";
import { LandingPage } from "@/components/landing-page";
import { home } from "@/content/landings/home";

// The home page: the landing layout (components/landing-page.tsx) with the site's main copy
// (content/landings/home.ts). Its title and description are the site's (layout.tsx).

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <LandingPage content={home} />
      <AppJsonLd content={home} path="/" />
    </>
  );
}
