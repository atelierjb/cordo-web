"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mark } from "./mark";
import { Reveal } from "./reveal";
import { Container } from "./ui";
import { brand } from "@/content/site";

const sections = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#why-it-works", label: "Why it works" },
  { href: "/#privacy", label: "Privacy" },
];

/**
 * The nav: a plain bar at the top of the page that scrolls away with it — the mark and name on the
 * left, the sections on the right (a "Start your free trial" button joins them once the app is on
 * the App Store), a hairline along its bottom (the content's
 * width, matching the footer's). On the landing page it sits on the hero's night ground, so it takes
 * the dark tokens there; the legal pages keep the light ones.
 * On a phone the landing page has no nav at all (its sections are a scroll away); the legal pages
 * keep it, without the section links, as the way back home. Its line (and the footer's) is a 0.75px
 * inset shadow rather than a border: browsers round a border down to whole device pixels (0.75px
 * draws as 0.5px at 2×).
 */
export function SiteNav() {
  const onNight = usePathname() === "/";
  return (
    <header className={onNight ? "theme-dark max-md:hidden" : undefined}>
      <Container>
        <div className="flex h-[72px] items-center justify-between gap-6 shadow-[inset_0_-0.75px_0_var(--color-ink)]">
          <Link href="/" className="flex items-center gap-2.5">
            <Mark className="h-[21.4px] w-[22.2px]" />
            <span className="text-[14px] tracking-[-0.01em]">{brand}</span>
          </Link>
          <nav aria-label="Main" className="flex items-center gap-8 text-[14px]">
            <span className="hidden items-center gap-8 md:flex">
              {sections.map(({ href, label }) => (
                <Link key={href} href={href} className="transition-opacity hover:opacity-70">
                  {label}
                </Link>
              ))}
            </span>
          </nav>
        </div>
      </Container>
    </header>
  );
}

/**
 * The footer, on the blue: on the left, what Cordo isn't ("Not a journal. Not a streak. Not a pep
 * talk.") and what it is ("Just proof of your capabilities."); then a hairline, then the copyright and the links in a 72px row — the
 * nav's height, so the line sits as far from the text as it does in the nav.
 */
export function SiteFooter() {
  return (
    <footer className="bg-blue text-white">
      <Container>
        <div className="pb-16 pt-20 lg:pb-20 lg:pt-24">
          <Reveal>
            <p className="text-headline">
              Not a journal.
              <br />
              Not a streak.
              <br />
              Not a pep talk.
              <br />
              Just proof of your capabilities.
            </p>
          </Reveal>
        </div>
        <div className="flex flex-col gap-4 shadow-[inset_0_0.75px_0_white] py-6 text-sm sm:h-[72px] sm:flex-row sm:items-center sm:justify-between sm:py-0">
          <p>© 2026 Cordo</p>
          <nav className="flex gap-7" aria-label="Footer">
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
      </Container>
    </footer>
  );
}
