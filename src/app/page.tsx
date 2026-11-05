import { Cloud, Hand, Smartphone } from "lucide-react";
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
import { StackDeck } from "@/components/stack-deck";
import { Container, Eyebrow, Highlight } from "@/components/ui";
import { StackUp } from "@/components/stack-up";
import { TickingBalance } from "@/components/ticking-balance";
import { WhySection } from "@/components/why-section";

// The landing page — pen.dev "Cordo — Website explorations" › "A++ · Sharp · Centred · StoryBrand",
// section by section: every section centred, its heading above its visual. Copy follows the app's
// glossary (deposit / bank / balance; no streaks, nothing that says the balance "only goes up").

/** What changes: the before line, and the with-Cordo line — the words before its highlight, the
 *  highlight, the words after. */
const changes = [
  { before: "One hard day rewrites the whole week.", lead: "One hard day sits next to ", mark: "249 things you did", trail: "." },
  { before: "Monday’s win is gone by Friday.", lead: "Monday’s win is ", mark: "still there", trail: " months later." },
  { before: "You walk into the big moment on a feeling.", lead: "You walk in ", mark: "knowing", trail: " what you’ve already done." },
];

const promises = [
  { icon: Smartphone, title: "On your device", line: "Stored privately on your iPhone. Works offline." },
  {
    icon: Cloud,
    title: "Your own iCloud",
    line: "Synced end-to-end encrypted. No one else can read it — not us, not Apple.",
  },
  { icon: Hand, title: "No ads. No AI.", line: "No trackers, no analytics, nothing reading your words." },
];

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
              You’re more capable <br className="max-sm:hidden" />
              than you think.
            </h1>
          </Reveal>
          <Reveal order={2}>
            <p className="mt-6 max-w-[720px] text-lead text-muted-strong">
              Cordo is an iPhone app that builds confidence from evidence. Bank what you did, and flip back to it on
              the days you doubt yourself.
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
                That’s how memory is wired. <br className="max-sm:hidden" />
                But how capable you feel shouldn’t depend on what you happen to remember.
              </>
            }
          />
          <Reveal kind="visual" className="mt-8 w-full text-left sm:mt-14">
            <FadingWeek />
          </Reveal>
        </Container>
      </DialSection>

      {/* Three short prompts — as one sentence over three columns (esp-prompts.tsx) */}
      <DialSection dial="prompts" id="how-it-works" className="scroll-mt-6">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Reveal>
            <Eyebrow>Three short prompts</Eyebrow>
          </Reveal>
          <div className="mt-5 w-full">
            <EspPrompts />
          </div>
        </Container>
      </DialSection>

      {/* What you get — Watch it grow, What changes and Yours alone distilled into one bento: What
          changes, No streaks, Yours alone with the privacy promises, and the balance. */}
      <DialSection dial="bento" id="what-you-get">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Heading
            eyebrow="What you get"
            title="Proof that adds up. And stays yours."
            sub="Every deposit adds to it, and nothing takes from it."
          />
          {/* Two rows, wide and narrow tiles swapping sides: What changes and No streaks; Yours alone and the
              balance (bottom-right). One column on a phone, in the same order. Every tile's title is the
              same size (text-card). */}
          <div className="mt-8 grid w-full gap-2 text-left sm:mt-12 md:grid-cols-3">
            {/* What changes: the before line, its end blurring out as it comes into view; the with-Cordo
                line beneath it, the difference highlighted. */}
            <Reveal kind="visual" className="md:col-span-2">
              <div className="flex h-full flex-col justify-between gap-10 rounded-tile bg-tile p-7 sm:p-9">
                <h3 className="text-trim text-card">
                  From a fleeting feeling <br className="max-sm:hidden" />
                  to a record of proof.
                </h3>
                <ul className="flex flex-col divide-y divide-hairline">
                  {changes.map(({ before, lead, mark, trail }) => (
                    <li key={before} className="flex flex-col gap-2.5 py-5 first:pt-0 last:pb-0">
                      <p className="text-trim text-[17px] leading-[1.35] tracking-[-0.01em] text-muted-strong">
                        <BlurredLine>{before}</BlurredLine>
                      </p>
                      <p className="text-trim text-[17px] leading-[1.35] tracking-[-0.01em]">
                        {lead}
                        <Highlight>{mark}</Highlight>
                        {trail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {/* No streaks, with a stack that grows a slab for each banked day and holds on missed ones. */}
            <Reveal kind="visual" order={1}>
              <div className="flex h-full flex-col justify-between gap-10 rounded-tile bg-tile p-7 sm:p-9">
                <h3 className="text-trim text-card">
                  No streaks.
                  <br />
                  Nothing resets.
                </h3>
                <StackUp className="w-[140px] self-end" />
              </div>
            </Reveal>

            {/* It's all yours: the three privacy promises, listed. Where the nav's Privacy link lands. */}
            <Reveal kind="visual">
              <div
                id="privacy"
                className="flex h-full scroll-mt-24 flex-col justify-between gap-10 rounded-tile bg-tile p-7 sm:p-9"
              >
                <h3 className="text-trim text-card">It’s all yours.</h3>
                <ul className="flex flex-col gap-5">
                  {promises.map(({ icon: Icon, title, line }) => (
                    <li key={title} className="flex items-start gap-3">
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
              </div>
            </Reveal>

            {/* The balance: the app's Total deposits, always ticking up. */}
            <Reveal kind="visual" order={1} className="md:col-span-2">
              <div className="@container relative flex h-full min-h-[300px] flex-col justify-between gap-10 overflow-hidden rounded-tile bg-blue p-7 text-white sm:p-9">
                <Mark className="pointer-events-none absolute -top-[6cqw] left-0 w-[41cqw] text-white opacity-[0.06]" />
                <h3 className="relative text-trim text-card">A balance that keeps growing.</h3>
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
            eyebrow="Flip back"
            title={
              <>
                On a doubting day, <br />
                flip back to your proof.
              </>
            }
            sub={
              <>
                Before the big moment, Stack brings back what you’ve <br className="max-sm:hidden" />
                already banked — in your own words.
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
        <Container className="pb-24 pt-20 lg:pb-[140px] lg:pt-[100px]">
          <WhySection />
        </Container>
      </DialSection>

      {/* Live motion controls (DialKit), in development only */}
      <DialsMount />
    </>
  );
}
