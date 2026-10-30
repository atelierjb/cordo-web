import Link from "next/link";
import { Mark } from "./mark";
import { Container, TextLink } from "./ui";
import { appStoreUrl, storeName } from "@/content/site";

export function SiteNav() {
  return (
    <header>
      <Container className="flex h-[95px] items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${storeName} home`}>
          <Mark className="h-7 w-[29px]" />
          <span className="text-xl tracking-[-0.02em]">{storeName}</span>
        </Link>
        <nav className="flex items-center gap-8 text-[15px]" aria-label="Main">
          <span className="hidden items-center gap-8 sm:flex">
            <TextLink href="/#how-it-works">How it works</TextLink>
            <TextLink href="/#privacy">Privacy</TextLink>
          </span>
          <a
            href={appStoreUrl}
            className="rounded-tile bg-ink px-4 py-2.5 text-on-ink transition-opacity duration-150 hover:opacity-90"
          >
            Get the app
          </a>
        </nav>
      </Container>
    </header>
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
