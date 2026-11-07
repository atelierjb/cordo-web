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
import { Reframe } from "@/components/reframe";
import { Closing } from "@/components/closing";
import { WhySection } from "@/components/why-section";

// The landing page — pen.dev "Cordo — Website explorations" › "A++ · Sharp · Centred · StoryBrand",
// section by section: every section centred, its heading above its visual. Copy follows the app's
// glossary (deposit / bank / balance; no streaks, no scores).

/** The privacy promises — the App Store's privacy screenshot's titles and lines. */
const promises = [
  { icon: Smartphone, title: "On your device.", body: "Stored privately on your iPhone. Works offline." },
  { icon: Cloud, title: "Syncs through your own iCloud.", body: "End-to-end encrypted. Only you hold the keys." },
  { icon: Ban, title: "No ads. No tracking.", body: "No analytics, no ad trackers. Nothing is collected." },
  { icon: FileDown, title: "Export everything, anytime.", body: "Your whole history as Markdown, member or not." },
];

/** A bento tile's title: the card size, a step smaller on desktop (from lg), where three sit together. */
const bentoTitle = "text-card lg:text-[1.75rem]";

/** Where a bento title breaks as designed: on a phone (one wide column) and from xl (three tiles of
 *  ~400px). In between the tiles are too narrow for those lines, so the title wraps, balanced. */
function TitleBreak() {
  return <br className="sm:max-xl:hidden" />;
}

/** A light bento tile: its title at the top, its picture at the bottom, padded evenly. Portrait
 *  (4:5), growing if their content needs more; `wide` spans two columns from lg, where it takes the
 *  row's height (its portrait neighbour's) instead. */
function Tile({
  title,
  portrait = false,
  wide = false,
  children,
}: {
  title: ReactNode;
  portrait?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      data-replay-on-hover={portrait || undefined}
      className={`flex flex-col justify-between gap-10 rounded-tile bg-tile p-7 sm:p-8 ${
        portrait ? "aspect-[4/5] min-h-full" : "h-full"
      } ${wide ? "lg:aspect-auto lg:h-full" : ""}`}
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
      <HeroScroll alt="inCordo's Home screen on an iPhone: Total deposits 248, with 208 Effort, 88 Success and 83 Progress lines.">
        <Container className="flex flex-col items-center pt-24 text-center lg:pt-32">
          {/* In view from the start, so it comes in as the loader leaves (the intro moment). */}
          <Reveal>
            <EspRings />
          </Reveal>
          <Reveal order={1}>
            <h1 className="mt-7 text-display">
              Proof you’re more capable <br className="max-sm:hidden" />
              than you think.
            </h1>
          </Reveal>
          <Reveal order={2}>
            <p className="mt-6 max-w-[576px] text-lead text-muted-strong">
              {/* The mark set in the line: about cap height, on the baseline, in the text's own colour. */}
              <Mark className="mr-[0.25em] inline-block h-[0.78em] w-auto align-[-0.04em]" />
              {/* "effort", "success" and "progress" light up in turn with the E·S·P rings above (esp-rings.tsx). */}
              inCordo is a daily confidence practice.
              <br />
              Write down what you actually did: the{" "}
              <span data-esp-word="0">effort</span>, a <span data-esp-word="1">success</span>, a bit of{" "}
              <span data-esp-word="2">progress</span>. Then watch the proof add up.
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
        <Container className="flex flex-col items-center py-[115px] text-center lg:py-[144px]">
          <Heading
            eyebrow="The problem"
            title={
              <>
                <BlurredLine scale={1.4}>Your daily wins fade fast.</BlurredLine> <br />
                Your misses stick around.
              </>
            }
            sub={
              <>
                That’s how memory is wired, not a flaw in you. But how capable you feel shouldn’t depend on what
                you happen to remember.
              </>
            }
          />
          <Reveal kind="visual" className="mt-8 w-full text-left sm:mt-14">
            <FadingWeek />
          </Reveal>
        </Container>
      </DialSection>

      {/* Reframe — text only: the question other apps ask, then the one this one asks (reframe.tsx). */}
      <DialSection dial="reframe">
        {/* Twice the other sections' room: the statement stands on its own. */}
        <Container className="flex flex-col items-center py-[230px] text-center lg:py-[288px]">
          <Reframe />
        </Container>
      </DialSection>

      {/* Deposit what you did — the three prompts as one sentence over three columns (esp-prompts.tsx) */}
      <DialSection dial="prompts" id="how-it-works" className="scroll-mt-6">
        <Container className="flex flex-col items-center py-[115px] text-center lg:py-[144px]">
          <Reveal>
            <Eyebrow>Deposit what you did</Eyebrow>
          </Reveal>
          <div className="mt-5 w-full">
            <EspPrompts />
          </div>
        </Container>
      </DialSection>

      {/* It adds up (the nav's "What you get") — four tiles: the calendar (double width) and the fleeting
          feeling on a row, the focus areas and the balance (double width) on the next. */}
      <DialSection dial="bento" id="what-you-get">
        <Container className="flex flex-col items-center py-[115px] text-center lg:py-[144px]">
          <Heading
            eyebrow="It adds up"
            title={
              <>
                One deposit is small. <br />
                Hundreds are hard to argue with.
              </>
            }
            sub="Every deposit is kept, numbered and dated. Over weeks and months, it becomes a record your doubts can’t talk you out of."
          />
          {/* From lg, two rows of three columns, a wide tile and a portrait one in each, the wide ones
              crossing over (calendar | feeling, focus areas | balance); from sm two by two; one column on
              a phone — no empty cells at any width. */}
          <div className="mt-8 grid w-full gap-2 text-left sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            {/* The calendar: a month of deposits — across two columns from lg. */}
            <Reveal kind="visual" className="lg:col-span-2">
              <Tile portrait wide title={<>Show up day by day, <br />the proof piles up.</>}>
                <DepositCalendar wide />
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

            {/* Focus areas: the app's Split overview, each area's deposits counting up — starting the
                second row from lg. */}
            <Reveal kind="visual">
              <Tile portrait title={<>See what you’re building, <TitleBreak />area by area.</>}>
                {/* As tall as the tile leaves it under the title. */}
                <SplitBands className="min-h-[220px] flex-1" />
              </Tile>
            </Reveal>

            {/* The balance: the app's Total deposits, always ticking up — across two columns from lg. */}
            <Reveal kind="visual" order={1} className="lg:col-span-2">
              <div className="@container relative flex h-full min-h-[300px] flex-col justify-between gap-10 overflow-hidden rounded-tile bg-blue p-7 text-white sm:p-8">
                <Mark className="pointer-events-none absolute -top-[6cqw] left-0 w-[41cqw] text-white opacity-[0.06]" />
                <div className="relative flex flex-col gap-4">
                  <h3 className={`text-trim ${bentoTitle}`}>A balance that only goes up.</h3>
                  <p className="max-w-[440px] text-body text-white/75">
                    No streaks to break. No score to lose. Miss a week and it’s all still here.
                  </p>
                </div>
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
        <Container className="flex flex-col items-center py-[115px] text-center lg:py-[144px]">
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

      {/* Private by design — the promises two by two (a column on a phone), each a tile
          laid out as on the App Store's privacy screenshot: its icon at the top, its title at the
          bottom. Where the nav's privacy link lands. */}
      <DialSection dial="privacy" id="privacy" className="scroll-mt-6">
        <Container className="flex flex-col items-center py-[72px] text-center lg:py-[96px]">
          <Heading
            eyebrow="Private by design"
            title="This is your practice. Yours alone."
            sub="What you write stays between you and your phone. We never see it."
          />
          <Reveal kind="visual" className="mt-8 w-full sm:mt-10">
            <ul className="mx-auto grid w-full max-w-[880px] gap-2 text-left sm:grid-cols-2">
              {promises.map(({ icon: Icon, title, body }) => (
                <li
                  key={title}
                  className="@container flex min-h-[150px] flex-col justify-between gap-8 rounded-tile bg-tile p-5 sm:min-h-[190px] sm:p-6 lg:min-h-[220px]"
                >
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-tint sm:size-9">
                    <Icon aria-hidden className="size-4 text-blue" strokeWidth={1.75} />
                  </span>
                  {/* The title at the card size (as the bento's titles: a step smaller from lg), on one
                      line: where the card is too narrow for the longest ("Syncs through your own
                      iCloud.", about 13.9em), every title steps down with the card's width (cqw, the
                      card's content box) so that one just fits. Its line under it in the quieter body type. */}
                  <div className="flex flex-col gap-2.5">
                    <p className={`text-trim whitespace-nowrap ${bentoTitle}`}>
                      <span style={{ fontSize: "min(1em, 100cqw / 14.2)" }}>{title}</span>
                    </p>
                    <p className="text-pretty text-[15px] leading-[1.35] tracking-[-0.005em] text-muted-strong">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </DialSection>

      {/* Why it works */}
      {/* Clipped across: cards pushed aside on hover can reach past the page's edge. */}
      <DialSection dial="why" id="why-it-works" className="scroll-mt-6 overflow-x-clip">
        <Container className="pb-[115px] pt-24 lg:pb-[144px] lg:pt-[120px]">
          <WhySection />
        </Container>
      </DialSection>

      {/* The closing lines — text only, like the reframe; the ground turns to night under them, into the
          footer (closing.tsx). */}
      <DialSection dial="closing">
        <Container className="flex flex-col items-center py-[230px] text-center lg:py-[288px]">
          <Closing />
        </Container>
      </DialSection>

      {/* Live motion controls (DialKit), in development only */}
      <DialsMount />
    </>
  );
}
