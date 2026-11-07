"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatedMark } from "./animated-mark";
import { PillNav } from "./pill-nav";
import { NotifyMe } from "./notify-me";
import { Reveal } from "./reveal";
import { Container } from "./ui";
import { brand } from "@/content/site";

/**
 * The top of every page: the floating nav (pill-nav.tsx), fixed, over a spacer as tall as the old
 * bar (72px) so the content below starts where it did — except on the landing page on a phone,
 * where the hero's own top padding already clears the nav.
 */
export function SiteNav() {
  const home = usePathname() === "/";
  return (
    <header className={`h-[72px] ${home ? "max-md:h-0" : ""}`}>
      <PillNav key={home ? "home" : "page"} home={home} />
    </header>
  );
}

/**
 * The footer, on night (the dark tokens): on the landing page the ground has already turned night
 * over Why it works (hero-backdrop.tsx), so it carries straight on; the other pages end on a night
 * band. The mark in the top-left corner; what Cordo isn't and what it is, with the launch sign-up
 * under it (the right three-fifths from lg, under the mark below that); then a white hairline across the
 * content's width with the copyright, and Privacy, Terms and Contact, on one row beneath it.
 * (pen.dev › "Footer — blue box on night", without the box.)
 */
export function SiteFooter() {
  return (
    <footer className="theme-dark bg-night">
      <Container>
        {/* A white hairline across the top, to match the one above the copyright. */}
        <div className="flex flex-col pt-10 shadow-[inset_0_0.75px_0_white] lg:min-h-[560px] lg:pt-14">
          <div className="flex flex-1 flex-col gap-14 pb-40 lg:flex-row lg:gap-12 lg:pb-56">
            {/* Two-fifths for the mark, so the lines beside it keep to one row each. */}
            <div className="lg:basis-2/5">
              {/* The app's Home screen mark: it assembles as it comes into view, and again on hover. */}
              <AnimatedMark className="w-11 text-white lg:w-16" title={brand} />
            </div>
            <div className="flex flex-col gap-[42px] lg:flex-1 lg:gap-[60px]">
              <Reveal>
                <p className="text-headline text-white">
                  Not a pep talk.
                  <br />
                  Not a journal.
                  <br />
                  Not a quick fix.
                  <br />
                  <br />
                  Just you and your progress.
                </p>
              </Reveal>
              <Reveal order={1}>
                <NotifyMe align="start" />
              </Reveal>
            </div>
          </div>
          <div className="flex h-16 items-center justify-between gap-4 text-[13px] text-white shadow-[inset_0_0.75px_0_white] sm:h-[72px] sm:text-sm">
            <p>© 2026 inCordo</p>
            <nav className="flex gap-[18px] sm:gap-7" aria-label="Footer">
              {[
                { href: "/privacy", label: "Privacy" },
                { href: "/terms", label: "Terms" },
                { href: "/support", label: "Contact" },
              ].map(({ href, label }) => (
                <Link key={href} href={href} className="transition-opacity hover:opacity-70">
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </Container>
    </footer>
  );
}
