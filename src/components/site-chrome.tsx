"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatedMark } from "./animated-mark";
import { Mark } from "./mark";
import { NotifyMe } from "./notify-me";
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
        <div className="flex flex-col pt-16 lg:min-h-[560px] lg:pt-24">
          <div className="flex flex-1 flex-col gap-14 pb-14 lg:flex-row lg:gap-12 lg:pb-16">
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
            <p>© 2026 Cordo</p>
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
