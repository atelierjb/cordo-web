import { Ban, Cloud, FileDown, Smartphone } from "lucide-react";
import type { ReactNode } from "react";
import { EspRings } from "@/components/esp-rings";
import { EspPrompts } from "@/components/esp-prompts";
import { FadingWeek } from "@/components/fading-week";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { HeroScroll } from "@/components/hero-scroll";
import { Reveal } from "@/components/reveal";
import { Mark } from "@/components/mark";
import { NotifyMe } from "@/components/notify-me";
import { DialSection } from "@/components/dial-section";
import { DialsMount } from "@/components/dials-mount";
import { BlurredLine } from "@/components/progressive-blur";
import { DepositCalendar } from "@/components/deposit-calendar";
import { FeelingPiles } from "@/components/feeling-piles";
import { SplitBands } from "@/components/split-bands";
import { StackDeck } from "@/components/stack-deck";
import { Container, Eyebrow } from "@/components/ui";
import { TickingBalance } from "@/components/ticking-balance";
import { WhySection } from "@/components/why-section";

// The landing page — pen.dev "Cordo — Website explorations" › "A++ · Sharp · Centred · StoryBrand",
// section by section: every section centred, its heading above its visual. Copy follows the app's
// glossary (deposit / bank / balance; no streaks, nothing that says the balance "only goes up").

const promises = [
  { icon: Smartphone, title: "On your device.", line: "Stored privately on your iPhone. Works offline." },
  { icon: Cloud, title: "Syncs through your own iCloud.", line: "End-to-end encrypted. Only you hold the keys." },
  { icon: Ban, title: "No ads. No tracking.", line: "No analytics, no ad trackers. Nothing is collected." },
  {
    icon: FileDown,
    title: "Export everything, anytime.",
    line: "All your deposits can be exported as Markdown, member or not.",
  },
];

/** A bento tile's title: the card size, a step smaller on desktop (from lg), where five sit together. */
const bentoTitle = "text-card lg:text-[1.75rem]";

/** Where a bento title breaks as designed: on a phone (one wide column) and from xl (three tiles of
 *  ~400px). In between the tiles are too narrow for those lines, so the title wraps, balanced. */
function TitleBreak() {
  return <br className="sm:max-xl:hidden" />;
}

/** A light bento tile: its title at the top, its picture or list at the bottom, padded evenly. The
 *  tiles are portrait (4:5), growing if their content needs more, so both rows are the same height
 *  (the balance, beside Yours alone, stretches to its row). */
function Tile({
  id,
  title,
  portrait = false,
  children,
}: {
  id?: string;
  title: ReactNode;
  portrait?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      data-replay-on-hover={portrait || undefined}
      className={`flex scroll-mt-24 flex-col justify-between gap-10 rounded-tile bg-tile p-7 sm:p-8 ${
        portrait ? "aspect-[4/5] min-h-full" : "h-full"
      }`}
    >
      <h3 className={`text-trim text-balance ${bentoTitle}`}>{title}</h3>
      {children}
    </div>
  );
}

/** A centred section heading: eyebrow, headline, subline — each rising into view a beat after the last. */
function Heading({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub: ReactNode }) {
  return (
    <>
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
      </Reveal>
      <Reveal order={1}>
        <h2 className="mt-5 text-headline">{title}</h2>
      </Reveal>
      <Reveal order={2}>
        <p className="mt-5 max-w-[760px] text-balance text-body text-muted-strong">{sub}</p>
      </Reveal>
    </>
  );
}

export default function Home() {
  return (
    <>
      {/* Hero — on night; the copy scrolls away while the phone rises and turns (hero-scroll.tsx), and
          the ground fades to the pale grey over the end of the turn (hero-backdrop.tsx) */}
      <HeroBackdrop until="problem" />
      <HeroScroll alt="Cordo's Home screen on an iPhone: Total deposits 248, with 208 Effort, 88 Success and 83 Progress lines.">
        <Container className="flex flex-col items-center pt-24 text-center lg:pt-32">
          {/* In view from the start, so it comes in as the loader leaves (the intro moment). */}
          <Reveal>
            <EspRings />
          </Reveal>
          <Reveal order={1}>
            <h1 className="mt-7 text-display">
              {/* "capable" catches the light now and then (globals.css › .shiny-word). */}
              You’re more <span className="shiny-word">capable</span> <br className="max-sm:hidden" />
              than you think.
            </h1>
          </Reveal>
          <Reveal order={2}>
            <p className="mt-6 max-w-[720px] text-lead text-muted-strong">
              {/* The mark set in the line: about cap height, on the baseline, in the text's own colour. */}
              <Mark className="mr-[0.25em] inline-block h-[0.78em] w-auto align-[-0.04em]" />
              Cordo is an iPhone app that helps build confidence from your own evidence. Deposit what you did. Each
              deposit turns your focus to what you did, not what went wrong. Over time it all adds up.
            </p>
          </Reveal>
          <Reveal order={3} className="mt-8 flex w-full justify-center">
            {/* Until the app is on the App Store: then a TileButton to appStoreUrl, "Download on App Store". */}
            <NotifyMe />
          </Reveal>
        </Container>
      </HeroScroll>

      {/* The problem */}
      <DialSection dial="problem" id="problem">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Heading
            eyebrow="The problem"
            title={
              <>
                <BlurredLine scale={1.4}>You tend to forget your wins,</BlurredLine> <br />
                while focusing too much on your misses.
              </>
            }
            sub={
              <>
                That’s how memory is wired. But how capable you feel shouldn’t depend on what you happen to
                remember.
              </>
            }
          />
          <Reveal kind="visual" className="mt-8 w-full text-left sm:mt-14">
            <FadingWeek />
          </Reveal>
        </Container>
      </DialSection>

      {/* Deposit what you did — the three prompts as one sentence over three columns (esp-prompts.tsx) */}
      <DialSection dial="prompts" id="how-it-works" className="scroll-mt-6">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Reveal>
            <Eyebrow>Deposit what you did</Eyebrow>
          </Reveal>
          <div className="mt-5 w-full">
            <EspPrompts />
          </div>
        </Container>
      </DialSection>

      {/* What you get — one bento: all your deposits, fleeting feeling to proof, yours alone (the
          privacy promises), the focus areas, and the balance. */}
      <DialSection dial="bento" id="what-you-get">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Heading
            eyebrow="What you get"
            title="Proof that adds up. And stays yours."
            sub={
              <>
                Each deposit turns your focus to what you did, not just what went wrong.{" "}
                <br className="max-sm:hidden" />
                Every deposit adds to it, and nothing takes from it.
              </>
            }
          />
          {/* All your deposits, fleeting feeling and the privacy promises; then the focus areas and the
              balance. Three columns from lg, two from sm (the balance across both),
              one on a phone, in the same order. Every tile's title is the same size (text-card). */}
          <div className="mt-8 grid w-full gap-2 text-left sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            {/* All your deposits: a month of the app's calendar. */}
            <Reveal kind="visual">
              <Tile portrait title={<>All your deposits, <TitleBreak />safe in one place.</>}>
                <DepositCalendar />
              </Tile>
            </Reveal>

            {/* From a fleeting feeling: the feelings that bury each other beside the proof that stays. */}
            <Reveal kind="visual" order={1}>
              {/* The fleeting feeling blurs away towards its end, as it does in the problem headline. */}
              <Tile
                portrait
                title={
                  <>
                    <BlurredLine scale={1.2}>From a fleeting feeling</BlurredLine> <TitleBreak />
                    to a record of proof.
                  </>
                }
              >
                <FeelingPiles />
              </Tile>
            </Reveal>

            {/* Yours alone: the privacy promises, listed. Where the nav's Privacy link lands. */}
            <Reveal kind="visual" order={2}>
              <Tile portrait id="privacy" title={<>This is your practice. <TitleBreak />Yours alone.</>}>
                <ul className="flex flex-col divide-y divide-hairline">
                  {promises.map(({ icon: Icon, title, line }) => (
                    <li key={title} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-tint">
                        <Icon aria-hidden className="size-3.5 text-blue" strokeWidth={1.75} />
                      </span>
                      <div className="flex flex-col gap-2">
                        <p className="text-trim text-[15px] leading-[1.3] tracking-[-0.01em]">{title}</p>
                        <p className="text-trim text-[13px] leading-[1.45] text-muted-strong">{line}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Tile>
            </Reveal>

            {/* Focus areas: the app's Split overview, rising into its shares. */}
            <Reveal kind="visual">
              <Tile portrait title={<>See your progress, <TitleBreak />area by area.</>}>
                {/* As tall as the tile leaves it under the title. */}
                <SplitBands className="min-h-[220px] flex-1" />
              </Tile>
            </Reveal>

            {/* The balance: the app's Total deposits, always ticking up. */}
            <Reveal kind="visual" order={1} className="sm:col-span-2">
              <div className="@container relative flex h-full min-h-[300px] flex-col justify-between gap-10 overflow-hidden rounded-tile bg-blue p-7 text-white sm:p-8">
                <Mark className="pointer-events-none absolute -top-[6cqw] left-0 w-[41cqw] text-white opacity-[0.06]" />
                <h3 className={`relative text-trim ${bentoTitle}`}>
                  A balance that keeps growing.
                  <br />
                  Nothing takes from it.
                </h3>
                {/* Its ink on the padding, not its line box: digits sit on the baseline, 0.113em above the
                    box's bottom, and overhang their columns about 0.03em on the right. */}
                <TickingBalance
                  from={249}
                  className="relative -mb-[0.113em] mr-[0.03em] self-end text-[clamp(6rem,2rem+13vw,13rem)] leading-none tracking-[-0.083em]"
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </DialSection>

      {/* Flip back */}
      <DialSection dial="flipBack">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Heading
            eyebrow="Stack of proof"
            title={
              <>
                On a doubting day, <br />
                flip back to your proof.
              </>
            }
            sub={
              <>
                Swipe back through what you’ve already deposited, <br className="max-sm:hidden" />
                one line at a time, in your own words.
              </>
            }
          />
          <Reveal kind="visual" className="mt-8 w-full text-left sm:mt-10">
            <StackDeck />
          </Reveal>
        </Container>
      </DialSection>

      {/* Why it works */}
      <DialSection dial="why" id="why-it-works" className="scroll-mt-6">
        {/* Twice the usual bottom padding: room on night between the last card and the footer's box. */}
        <Container className="pb-48 pt-20 lg:pb-[280px] lg:pt-[100px]">
          <WhySection />
        </Container>
      </DialSection>

      {/* Live motion controls (DialKit), in development only */}
      <DialsMount />
    </>
  );
}
