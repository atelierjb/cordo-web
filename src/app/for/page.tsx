import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@/components/ui";
import { comparePath, comparisons } from "@/content/compare";
import { variants } from "@/content/landings";
import { espPath, variantPath } from "@/content/landings/links";
import { brand, shareImage } from "@/content/site";

// /for: every page for an audience or a problem, and the comparisons, in one place. Each tile is the
// page's own headline, so the list reads as what the pages say rather than a list of keywords.

const title = `Who ${brand} is for`;
const description = `${brand} for athletes, founders and students, and for impostor feelings, speaking nerves and self-doubt: the same daily practice, with examples from where you are.`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/for" },
  openGraph: { title, description, type: "website", url: "/for", images: [shareImage("for")] },
};

function Tiles({ items }: { items: { href: string; label: string; line: string }[] }) {
  return (
    // The tiles themselves read from the left, as every tile on the site does. A lone one stays centred.
    <ul className={`grid w-full gap-2 text-left ${items.length === 1 ? "max-w-[400px]" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
      {items.map(({ href, label, line }) => (
        <li key={href} className="flex">
          <Link
            href={href}
            className="group flex min-h-[220px] w-full flex-col justify-between gap-10 rounded-tile bg-tile p-6 transition-opacity hover:opacity-80 sm:p-7"
          >
            <span className="flex items-center justify-between gap-4 text-sm text-muted-strong">
              {label}
              <ArrowRight aria-hidden className="size-[18px] shrink-0 text-ink transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none" strokeWidth={1.75} />
            </span>
            <span className="text-balance text-card lg:text-[1.75rem]">{line}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Group({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="flex w-full flex-col items-center gap-5">
      <h2 className="text-sm text-blue-text">{heading}</h2>
      {children}
    </section>
  );
}

export default function ForIndexPage() {
  const of = (kind: "audience" | "problem") =>
    variants
      .filter((variant) => variant.kind === kind)
      .map(({ slug, label, content }) => ({ href: variantPath(slug), label, line: content.hero.title.join(" ") }));

  return (
    <Container className="flex flex-col items-center pb-32 pt-16 text-center lg:pt-24">
      <div className="flex max-w-[760px] flex-col items-center">
        <Eyebrow>Who it’s for</Eyebrow>
        <h1 className="mt-5 text-headline">One practice, wherever the doubt shows up.</h1>
        <p className="mt-5 text-balance text-body text-muted-strong">
          {brand} works the same for everyone: write down what you did, and keep the proof. These pages show it with
          examples from one walk of life, or for one kind of doubt.
        </p>
      </div>
      <div className="mt-14 flex w-full flex-col items-center gap-14 lg:mt-20">
        <Group heading="For">
          <Tiles items={of("audience")} />
        </Group>
        <Group heading="Helps with">
          <Tiles items={of("problem")} />
        </Group>
        <Group heading="How it compares">
          <Tiles
            items={comparisons.map(({ slug, title: label, description: line }) => ({
              href: comparePath(slug),
              label,
              line: line.split(". ")[0] + ".",
            }))}
          />
        </Group>
        <Group heading="The method">
          <Tiles items={[{ href: espPath, label: "The E-S-P method", line: "Three questions that build proof." }]} />
        </Group>
      </div>
    </Container>
  );
}
