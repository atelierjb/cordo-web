import Link from "next/link";
import { Mark } from "./mark";
import { Container, TextLink } from "./ui";
import { appStoreUrl, brand } from "@/content/site";

/**
 * The floating pill (board "A++ · Sharp · Centred · StoryBrand"): the mark, the name and the trial
 * button, centred and fixed over the page on a frosted light ground. A spacer of its height keeps the
 * page's content where it would be with the bar in the flow. The button's corners follow the pill's
 * (14px outside, 6px of padding, so 8px inside).
 */
export function SiteNav() {
  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 sm:pt-6">
        <nav
          aria-label="Main"
          className="pointer-events-auto flex items-center gap-6 rounded-[14px] border border-hairline bg-[#f7f7f7]/90 py-1.5 pl-4 pr-1.5 shadow-[0_8px_24px_rgba(22,26,34,0.06)] backdrop-blur-xl"
        >
          <Link href="/" className="flex items-center gap-2.5">
            <Mark className="h-[26px] w-[27px]" />
            <span className="text-base tracking-[-0.01em]">{brand}</span>
          </Link>
          <a
            href={appStoreUrl}
            className="rounded-[8px] bg-ink px-3.5 py-2.5 text-[15px] leading-none text-on-ink transition-opacity duration-150 hover:opacity-90"
          >
            Start your free trial
          </a>
        </nav>
      </header>
      <div aria-hidden className="h-[72px] sm:h-[80px]" />
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-bg">
      <Container className="flex flex-col gap-4 py-10 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-strong">© 2026 Cordo</p>
        <nav className="flex gap-7" aria-label="Footer">
          <TextLink href="/privacy">Privacy</TextLink>
          <TextLink href="/terms">Terms</TextLink>
          <TextLink href="/support">Contact</TextLink>
        </nav>
      </Container>
    </footer>
  );
}
