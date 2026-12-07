import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Closing } from "@/components/closing";
import { DialSection } from "@/components/dial-section";
import { EspRings } from "@/components/esp-rings";
import { FadingWeek } from "@/components/fading-week";
import { FeelingPiles } from "@/components/feeling-piles";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { HeroTilt } from "@/components/hero-tilt";
import { Mark } from "@/components/mark";
import { GetTheApp } from "@/components/get-the-app";
import { Reframe } from "@/components/reframe";
import { Reveal } from "@/components/reveal";
import { TickingBalance } from "@/components/ticking-balance";
import { Container, Eyebrow, Lines } from "@/components/ui";
import { WhySection } from "@/components/why-section";
import { esp } from "@/content/esp";
import { espWords } from "@/content/landing";

// The E-S-P method page: the landing page's layout (every section centred, its heading above its
// visual; a night hero, a statement, a bento, the Why it works cards, closing lines into the night
// footer) with its own copy (content/esp.ts). The hero's card tips up with the scroll (hero-tilt.tsx).
// Its sections carry the nav's ids, so the nav follows this page as it does the home page.

const e = esp;
/** A tile's title: the card size, a step smaller on desktop, as the landing page's bento. */
const tileTitle = "text-card lg:text-[1.75rem]";

function Heading({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: ReactNode }) {
  return (
    <>
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
      </Reveal>
      <Reveal order={1}>
        <h2 className="mt-5 text-headline">{title}</h2>
      </Reveal>
      {sub ? (
        <Reveal order={2}>
          <p className="mt-5 max-w-[760px] text-balance text-body text-muted-strong">{sub}</p>
        </Reveal>
      ) : null}
    </>
  );
}

/** A light bento tile: its title at the top, its picture at the bottom. Portrait (4:5); `wide` spans
 *  two columns from lg and takes the row's height there. */
function Tile({ title, wide = false, children }: { title: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <div
      data-replay-on-hover
      className={`flex aspect-[4/5] min-h-full flex-col justify-between gap-10 rounded-tile bg-tile p-7 sm:p-8 ${
        wide ? "max-sm:aspect-auto lg:aspect-auto lg:h-full" : ""
      }`}
    >
      <h3 className={`text-trim text-balance ${tileTitle}`}>{title}</h3>
      {children}
    </div>
  );
}

/** The hero's card: a deposit, one line under each question. On night, so its colours are the light
 *  theme's, set outright. */
function DepositCard() {
  const { title, meta, lines } = e.hero.card;
  return (
    <div className="flex flex-col gap-1.5 rounded-tile bg-[#f9f9f7] p-5 text-left text-[#161a22]">
      <div className="flex items-baseline justify-between gap-4 px-0.5 pb-3 pt-1">
        <span className="text-[24px] leading-[1.2] tracking-[-0.03em]">{title}</span>
        <span className="text-xs text-[#161a229d]">{meta}</span>
      </div>
      {lines.map(({ field, name, line }) => (
        <div key={field} className="flex items-start gap-3 rounded-tile bg-[#ededE9] p-3.5">
          <span
            aria-hidden
            className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-full border border-[#2f5bff] bg-[#e0e7ff] text-[11px] text-[#2e59fa]"
          >
            {field}
          </span>
          <span className="flex flex-col gap-[3px]">
            <span className="text-xs text-[#161a229d]">{name}</span>
            <span className="text-[18px] leading-[1.31] tracking-[-0.03em]">{line}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export function EspPage() {
  const { card } = e.account;
  return (
    <>
      {/* The ground: night behind the hero, pale by the time its card stands (the hero moves the mark:
          hero-tilt.tsx), night again under the closing lines (hero-backdrop.tsx). */}
      <HeroBackdrop until="esp-ground" />
      <HeroTilt
        copy={
          <Container className="flex flex-col items-center pt-24 text-center lg:pt-32">
            <Reveal>
              <EspRings />
            </Reveal>
            <Reveal order={1}>
              <h1 className="mt-7 text-display">
                <Lines lines={e.hero.title} />
              </h1>
            </Reveal>
            <Reveal order={2}>
              <p className="mt-6 max-w-[600px] text-pretty text-lead text-muted-strong">
                <Mark className="mr-[0.25em] inline-block h-[0.78em] w-auto align-[-0.04em]" />
                {espWords(e.hero.lead).map((part, i) =>
                  i % 2 ? (
                    <span key={i} data-esp-word={(i - 1) / 2}>
                      {part}
                    </span>
                  ) : (
                    part
                  ),
                )}
              </p>
            </Reveal>
            <Reveal order={3} className="mt-8 flex w-full justify-center">
              <GetTheApp />
            </Reveal>
          </Container>
        }
      >
        <DepositCard />
      </HeroTilt>

      {/* The method: the three questions. Room at the top for the hero's card, which overhangs it by
          120px, and then about as much air again as a section has above its heading. */}
      <DialSection dial="prompts" id="how-it-works" className="scroll-mt-6">
        <Container className="flex flex-col items-center pb-[115px] pt-[310px] text-center lg:pb-[144px] lg:pt-[384px]">
          <Heading
            eyebrow={e.method.eyebrow}
            title={<Lines lines={e.method.title} />}
            sub={
              <>
                {e.method.credit}
                <sup className="ml-px">
                  <a href="#esp-source" aria-label="Note 1" className="transition-opacity hover:opacity-70">
                    1
                  </a>
                </sup>{" "}
                {e.method.how}
              </>
            }
          />
          <Reveal kind="visual" className="mt-8 w-full sm:mt-14">
            <ul className="grid w-full gap-2 text-left lg:grid-cols-3">
              {e.method.questions.map(({ field, name, question, line }) => (
                <li key={field} className="flex min-h-[250px] flex-col justify-between gap-8 rounded-tile bg-tile p-6">
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden className="inline-flex size-[26px] items-center justify-center rounded-full border border-blue bg-blue text-xs text-white">
                      {field}
                    </span>
                    <span className="text-[14px] tracking-[-0.02em] sm:text-[16px]">{name}</span>
                  </span>
                  <span className="flex flex-col gap-2.5">
                    <h3 className={`text-balance ${tileTitle}`}>{question}</h3>
                    <p className="text-[17px] leading-[1.35] tracking-[-0.02em] text-muted-strong">{line}</p>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </DialSection>

      {/* The statement: what affirmations do, then what this does (reframe.tsx). */}
      <DialSection dial="reframe">
        <Container className="flex flex-col items-center py-[230px] text-center lg:py-[288px]">
          <Reframe {...e.reframe} />
        </Container>
      </DialSection>

      {/* The account: four tiles, a wide one and a portrait one in each row, the wide ones crossing over. */}
      <DialSection dial="bento" id="what-you-get">
        <Container className="flex flex-col items-center py-[115px] text-center lg:py-[144px]">
          <Heading eyebrow={e.account.eyebrow} title={<Lines lines={e.account.title} />} sub={e.account.sub} />
          <div className="mt-8 grid w-full gap-2 text-left sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            <Reveal kind="visual" className="lg:col-span-2">
              <Tile wide title={<Lines lines={e.account.writeTitle} />}>
                {/* Straight on the tile. The week is drawn for the page's ground (its front day the tile's
                    colour, the older ones fading into the ground), so here the two colours change places:
                    the front day stands out in the ground's colour and the older ones fade into the tile. */}
                <div className="[--color-bg:#f9f9f7] [--color-tile:#ededE9]">
                  <FadingWeek week={e.account.week} />
                </div>
              </Tile>
            </Reveal>
            <Reveal kind="visual" order={1}>
              <Tile title={<Lines lines={e.account.pilesTitle} />}>
                <FeelingPiles />
              </Tile>
            </Reveal>
            <Reveal kind="visual">
              <Tile title={<Lines lines={e.account.readTitle} />}>
                {/* A Stack card on its pile, as the app hands a line back: two more behind it, fanned. */}
                <div className="relative mx-2 mb-2">
                  <span aria-hidden className="absolute inset-0 origin-bottom rotate-[7deg] rounded-tile border border-hairline bg-white" />
                  <span aria-hidden className="absolute inset-0 origin-bottom -rotate-[4deg] rounded-tile border border-hairline bg-white" />
                <div className="relative flex min-h-[190px] flex-col justify-between gap-10 rounded-tile border border-hairline bg-white p-[18px] shadow-[0_10px_36px_-8px_rgba(0,0,0,0.18)]">
                  <span className="flex items-center gap-2 text-xs text-muted-strong">
                    <span className="size-1.5 rounded-full bg-[#34c759]" />
                    {card.area}
                  </span>
                  <span className="text-[22px] leading-[1.2] tracking-[-0.03em]">{card.line}</span>
                  <span className="flex justify-between text-xs text-muted-strong">
                    <span>#{card.seq}</span>
                    <span>{card.date}</span>
                  </span>
                </div>
                </div>
              </Tile>
            </Reveal>
            <Reveal kind="visual" order={1} className="lg:col-span-2">
              <div className="@container relative flex h-full min-h-[300px] flex-col justify-between gap-10 overflow-hidden rounded-tile bg-blue p-7 text-white sm:p-8">
                <Mark className="pointer-events-none absolute -top-[6cqw] left-0 w-[41cqw] text-white opacity-[0.06]" />
                <div className="relative flex flex-col gap-4">
                  <h3 className={`text-trim ${tileTitle}`}>{e.account.balanceTitle}</h3>
                  <p className="max-w-[440px] text-body text-white/75">{e.account.balanceBody}</p>
                </div>
                <TickingBalance
                  from={249}
                  className="relative -mb-[0.113em] mr-[0.03em] self-end text-[clamp(6rem,2rem+13vw,13rem)] leading-none tracking-[-0.083em]"
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </DialSection>

      {/* Why it works: the home page's four cards, under this page's heading. */}
      <DialSection dial="why" id="why-it-works" className="scroll-mt-6 overflow-x-clip">
        <Container className="pb-[115px] pt-24 lg:pb-[144px] lg:pt-[120px]">
          <WhySection {...e.why} />
        </Container>
      </DialSection>

      {/* How to do it: four steps, each in a tile. */}
      <DialSection dial="flipBack">
        <Container className="flex flex-col items-center pb-[115px] text-center lg:pb-[144px]">
          <Heading eyebrow={e.steps.eyebrow} title={<Lines lines={e.steps.title} />} />
          <Reveal kind="visual" className="mt-8 w-full sm:mt-12">
            <ol className="grid w-full gap-2 text-left sm:grid-cols-2 lg:grid-cols-4">
              {e.steps.items.map(({ title, body }, i) => (
                // Top-aligned, so the four titles sit on one line across the row whatever their bodies' lengths.
                <li key={title} className="flex min-h-[240px] flex-col rounded-tile bg-tile p-6">
                  <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-full bg-blue-tint text-[13px] text-blue-text">
                    {i + 1}
                  </span>
                  <h3 className="mt-16 text-[24px] leading-[1.2] tracking-[-0.03em]">{title}</h3>
                  <p className="mt-2.5 text-pretty text-[15px] leading-[1.4] text-muted-strong">{body}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </Container>
      </DialSection>

      {/* Questions: the accordion of the /for/ pages (globals.css › .faq-item), then the source. */}
      <DialSection dial="privacy" id="questions" className="scroll-mt-6">
        <Container className="flex flex-col items-center pb-[115px] text-center lg:pb-[144px]">
          <Heading eyebrow={e.faq.eyebrow} title={e.faq.title} />
          <Reveal kind="visual" className="mt-8 w-full sm:mt-10">
            <div className="mx-auto flex w-full max-w-[880px] flex-col gap-2 text-left">
              {e.faq.items.map(({ q, a }) => (
                <details key={q} className="faq-item group rounded-tile bg-tile">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-tile p-5 outline-offset-4 sm:p-6 [&::-webkit-details-marker]:hidden">
                    <h3 className={`text-balance ${tileTitle}`}>{q}</h3>
                    <Plus
                      aria-hidden
                      className="size-5 shrink-0 text-blue transition-transform duration-300 ease-out group-open:rotate-45 motion-reduce:transition-none sm:size-6"
                      strokeWidth={1.75}
                    />
                  </summary>
                  <p className="max-w-[680px] px-5 pb-5 text-pretty text-body text-muted-strong sm:px-6 sm:pb-6">{a}</p>
                </details>
              ))}
            </div>
          </Reveal>
          {/* Note 1: where the method comes from, and that inCordo is independent of its author. */}
          <p id="esp-source" className="mx-auto mt-10 max-w-[880px] scroll-mt-24 text-pretty text-left text-[13px] leading-[1.5] text-muted-strong">
            <sup className="mr-0.5">1</sup>
            {e.source.before}
            {e.source.bookUrl ? (
              <a href={e.source.bookUrl} className="text-blue-text transition-opacity hover:opacity-70">
                {e.source.book}
              </a>
            ) : (
              <cite className="not-italic">{e.source.book}</cite>
            )}
            {e.source.after}
          </p>
        </Container>
      </DialSection>

      {/* The closing lines; the ground turns to night under them, into the footer (closing.tsx). */}
      <DialSection dial="closing">
        <Container className="flex flex-col items-center py-[230px] text-center lg:py-[288px]">
          <Closing {...e.closing} />
        </Container>
      </DialSection>
    </>
  );
}
