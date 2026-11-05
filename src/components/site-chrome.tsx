"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mark } from "./mark";
import { Reveal } from "./reveal";
import { Container } from "./ui";
import { appStoreUrl, brand } from "@/content/site";

const sections = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#why-it-works", label: "Why it works" },
  { href: "/#privacy", label: "Privacy" },
];

/**
 * The nav: a plain bar at the top of the page that scrolls away with it — the mark and name on the
 * left, the sections and the trial button on the right, a hairline along its bottom (the content's
 * width, matching the footer's). On the landing page it sits on the hero's night ground, so it takes
 * the dark tokens there (the button turns light with dark text); the legal pages keep the light ones.
 * The section links hide on a phone. Its line (and the footer's) is a 0.75px inset shadow rather than
 * a border: browsers round a border down to whole device pixels (0.75px draws as 0.5px at 2×).
 */
export function SiteNav() {
  const onNight = usePathname() === "/";
  return (
    <header className={onNight ? "theme-dark" : undefined}>
      <Container>
        <div className="flex h-[72px] items-center justify-between gap-6 shadow-[inset_0_-0.75px_0_var(--color-ink)]">
          <Link href="/" className="flex items-center gap-2.5">
            <Mark className="h-[26px] w-[27px]" />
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
            <a
              href={appStoreUrl}
              className="rounded-tile bg-ink px-3.5 py-2.5 leading-none text-on-ink transition-opacity duration-150 hover:opacity-90"
            >
              Start your free trial
            </a>
          </nav>
        </div>
      </Container>
    </header>
  );
}

/**
 * The footer, on the blue — straight on from the landing page's blue call to action, so the two read
 * as one band: on the left, what Cordo isn't ("Not a journal. Not a streak. Not a pep talk.") over
 * what it is; then a hairline, then the copyright and the links in a 72px row — the nav's height, so
 * the line sits as far from the text as it does in the nav. On the landing page the call to action
 * above already leaves the room over the lines; elsewhere the footer makes its own.
 */
export function SiteFooter() {
  const afterCallToAction = usePathname() === "/";
  return (
    <footer className="bg-blue text-white">
      <Container>
        <div className={`pb-16 lg:pb-20 ${afterCallToAction ? "" : "pt-20 lg:pt-24"}`}>
          <Reveal>
            <p className="text-title">
              Not a journal.
              <br />
              Not a streak.
              <br />
              Not a pep talk.
            </p>
          </Reveal>
          <Reveal order={1}>
            <p className="mt-4 text-body text-white/70">Just your own evidence, in your own words.</p>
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
