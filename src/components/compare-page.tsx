import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { GetTheApp } from "@/components/get-the-app";
import { Container, Eyebrow } from "@/components/ui";
import { comparePath, comparisons, type Comparison } from "@/content/compare";
import { espPath } from "@/content/landings/links";
import { brand } from "@/content/site";

// A comparison page: inCordo beside another kind of daily practice (content/compare.ts). A calm page
// on the pale ground, its headings centred as on every page: the heading, the two side by side row by
// row, when each fits better, whether they go together, then the App Store button and the other
// comparisons.

/** One side's fit: a tile with its list. */
function Fit({ title, lines, ours = false }: { title: string; lines: readonly string[]; ours?: boolean }) {
  return (
    <div className={`flex flex-col gap-6 rounded-tile p-6 sm:p-8 ${ours ? "bg-blue text-white" : "bg-tile"}`}>
      <h2 className="text-point">{title}</h2>
      <ul className={`flex flex-col gap-3 text-body ${ours ? "text-white/85" : "text-muted-strong"}`}>
        {lines.map((line) => (
          <li key={line} className="flex gap-3">
            <span aria-hidden className={`mt-[0.55em] size-1.5 shrink-0 rounded-full ${ours ? "bg-white" : "bg-blue"}`} />
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ComparePage({ comparison: c }: { comparison: Comparison }) {
  const others = comparisons.filter((other) => other.slug !== c.slug);
  return (
    <Container className="pb-32 pt-16 lg:pt-24">
      <article className="flex flex-col items-center">
        <div className="flex max-w-[760px] flex-col items-center text-center">
          <Eyebrow>Compare</Eyebrow>
          <h1 className="mt-5 text-headline">{c.title}</h1>
          <p className="mt-5 text-balance text-body text-muted-strong">{c.intro}</p>
        </div>

        {/* The two, row by row. A table from sm; on a phone each row is a tile with both answers named. */}
        <table className="mt-12 w-full border-separate border-spacing-y-2 text-left max-sm:block lg:mt-16">
          <thead className="max-sm:sr-only">
            <tr className="text-sm text-muted-strong">
              <th scope="col" className="w-[22%] px-6 pb-2 font-normal">
                <span className="sr-only">What</span>
              </th>
              <th scope="col" className="w-[39%] px-6 pb-2 font-normal">
                {c.other}
              </th>
              <th scope="col" className="w-[39%] px-6 pb-2 font-normal text-blue-text">
                {brand}
              </th>
            </tr>
          </thead>
          <tbody className="max-sm:flex max-sm:flex-col max-sm:gap-2">
            {c.rows.map(({ aspect, theirs, ours }) => (
              <tr key={aspect} className="max-sm:flex max-sm:flex-col max-sm:gap-4 max-sm:rounded-tile max-sm:bg-tile max-sm:p-5">
                <th scope="row" className="rounded-l-tile bg-tile px-6 py-5 align-top text-sm font-normal text-muted-strong max-sm:p-0">
                  {aspect}
                </th>
                <td className="bg-tile px-6 py-5 align-top text-body text-muted-strong max-sm:p-0">
                  <span className="mb-1 block text-xs sm:hidden">{c.other}</span>
                  {theirs}
                </td>
                <td className="rounded-r-tile bg-tile px-6 py-5 align-top text-body max-sm:p-0">
                  <span className="mb-1 block text-xs text-blue-text sm:hidden">{brand}</span>
                  {ours}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-2 grid w-full gap-2 lg:grid-cols-2">
          <Fit title={`${c.other} fits better if`} lines={c.pickTheirs} />
          <Fit title={`${brand} fits better if`} lines={c.pickOurs} ours />
        </div>

        {/* Whether the two go together, the App Store button, and the other comparisons: centred, as a
            section's heading is. */}
        <div className="mt-24 flex w-full flex-col items-center text-center lg:mt-32">
          <h2 className="text-headline">Can you use both?</h2>
          <p className="mt-5 max-w-[680px] text-balance text-body text-muted-strong">{c.both}</p>
          <p className="mt-3 text-body text-muted-strong">
            {brand} is built on the E-S-P method.{" "}
            <Link href={espPath} className="text-blue-text transition-opacity hover:opacity-70">
              How the method works
            </Link>
            .
          </p>
          <div className="mt-10 flex w-full justify-center">
            <GetTheApp />
          </div>
          <nav aria-label="Other comparisons" className="mt-16 grid w-full max-w-[880px] gap-2 text-left sm:grid-cols-2">
            {others.map((other) => (
              <Link
                key={other.slug}
                href={comparePath(other.slug)}
                className="group flex items-center justify-between gap-6 rounded-tile bg-tile px-5 py-4 text-body transition-opacity hover:opacity-80"
              >
                {other.title}
                <ArrowRight aria-hidden className="size-[18px] shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none" strokeWidth={1.75} />
              </Link>
            ))}
          </nav>
        </div>
      </article>
    </Container>
  );
}
