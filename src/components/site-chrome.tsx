"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatedMark } from "./animated-mark";
import { PillNav } from "./pill-nav";
import { GetTheApp } from "./get-the-app";
import { Reveal } from "./reveal";
import { Container } from "./ui";
import { espPath, isLandingPath, variantLinks, variantPath } from "@/content/landings/links";
import { brand } from "@/content/site";

/**
 * The top of every page: the floating nav (pill-nav.tsx), fixed, over a spacer as tall as the old
 * bar (72px) so the content below starts where it did — except on a landing page on a phone,
 * where the hero's own top padding already clears the nav.
 */
export function SiteNav() {
    const pathname = usePathname();
  /** A page on the landing layout: the home page, or one for an audience or a problem (/for/…). */
  const home = isLandingPath(pathname);
  return (
    <header className={`h-[72px] ${home ? "max-md:h-0" : ""}`}>
      {/* A new nav for each landing page: it follows that page's sections. */}
      <PillNav key={home ? pathname : "page"} home={home} />
    </header>
  );
}

/** The pages for an audience, or for a problem, as footer links. */
function variantList(kind: (typeof variantLinks)[number]["kind"]) {
  return variantLinks
    .filter((link) => link.kind === kind)
    .map(({ slug, label }) => ({ href: variantPath(slug), label }));
}

/** The footer's links: the landing page's sections, the pages beside it, and the pages for an
 *  audience (For) and for a problem (Helps with). */
const footerLinks = [
  {
    title: "Explore",
    links: [
      { href: "/#demo", label: "Try it" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#what-you-get", label: "What you get" },
      { href: "/#why-it-works", label: "Why it works" },
      { href: "/for", label: "Who it’s for" },
    ],
  },
  {
    title: "Info",
    links: [
      { href: espPath, label: "The E-S-P method" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/support", label: "Contact" },
    ],
  },
  { title: "For", links: variantList("audience") },
  { title: "Helps with", links: variantList("problem") },
];

/**
 * The footer, on night (the dark tokens): on the landing page the ground has already turned night
 * under the closing lines (hero-backdrop.tsx), so it carries straight on; the other pages end on a
 * night band. Under a white hairline, on five columns from lg: the mark (two), and the links in two
 * short lists (three), with the App Store button at the bottom under them. Then another hairline, with
 * the copyright and, lined up with the links, the small print: where the E-S-P method comes from, and
 * that inCordo isn't affiliated with its author.
 */
export function SiteFooter() {
  return (
    <footer className="theme-dark bg-night">
      <Container>
        <div className="grid gap-14 pb-10 pt-8 shadow-[inset_0_0.75px_0_white] lg:grid-cols-5 lg:gap-x-12 lg:gap-y-32 lg:pb-12 lg:pt-10">
          {/* The app's Home screen mark: it assembles as it comes into view, and again on hover. */}
          <div className="lg:col-span-2">
            <AnimatedMark className="w-11 text-white lg:w-16" title={brand} />
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:max-w-[760px] sm:grid-cols-4 lg:col-span-3">
            {footerLinks.map(({ title, links }) => (
              <div key={title} className="flex flex-col gap-4">
                <h2 className="text-[13px] text-white/50 sm:text-sm">{title}</h2>
                <ul className="flex flex-col gap-2.5 text-[13px] text-white sm:text-sm">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href} className="transition-opacity hover:opacity-70">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          {/* At the bottom, under the links. */}
          <Reveal className="lg:col-span-3 lg:col-start-3">
            <GetTheApp align="start" />
          </Reveal>
        </div>
        <div className="grid gap-3 py-6 text-[13px] shadow-[inset_0_0.75px_0_white] sm:py-7 sm:text-sm lg:grid-cols-5 lg:gap-12">
          <p className="text-white lg:col-span-2">© 2026 inCordo</p>
          <p id="esp-note" className="scroll-mt-24 text-pretty text-[12px] leading-[1.5] text-white/50 lg:col-span-3">
            <sup className="mr-0.5">1</sup>
            The E-S-P method comes from Dr. Nate Zinsser, former director of West Point’s Performance Psychology
            Program, and his book <cite className="not-italic">The Confident Mind</cite>. inCordo is an
            independent app, not affiliated with or endorsed by Dr. Zinsser.
          </p>
        </div>
      </Container>
    </footer>
  );
}
