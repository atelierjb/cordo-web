import { Cloud, Hand, Smartphone } from "lucide-react";
import type { ReactNode } from "react";
import { EspRings } from "@/components/esp-rings";
import { EspPrompts } from "@/components/esp-prompts";
import { FadingWeek } from "@/components/fading-week";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { HeroScroll } from "@/components/hero-scroll";
import { Reveal } from "@/components/reveal";
import { Mark } from "@/components/mark";
import { DialSection } from "@/components/dial-section";
import { DialsMount } from "@/components/dials-mount";
import { BlurredLine } from "@/components/progressive-blur";
import { StackDeck } from "@/components/stack-deck";
import { Container, Eyebrow, TileButton } from "@/components/ui";
import { TickingBalance } from "@/components/ticking-balance";
import { WhatChanges } from "@/components/what-changes";
import { WhySection } from "@/components/why-section";
import { appStoreUrl } from "@/content/site";

// The landing page — pen.dev "Cordo — Website explorations" › "A++ · Sharp · Centred · StoryBrand",
// section by section: every section centred, its heading above its visual. Copy follows the app's
// glossary (deposit / bank / balance; no streaks, nothing that says the balance "only goes up").

const promises = [
  { icon: Smartphone, title: "On your device", line: "Stored privately on your iPhone. Works offline." },
  {
    icon: Cloud,
    title: "Your own iCloud",
    line: "Synced end-to-end encrypted. No one else can read it — not us, not Apple.",
  },
  { icon: Hand, title: "No ads. No AI.", line: "No trackers, no analytics, nothing reading your words." },
];

const price = "30 days free, then $29.99/year. Cancel anytime.";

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
        <Container className="flex flex-col items-center pt-16 text-center lg:pt-20">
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
            <TileButton href={appStoreUrl}>Download on App Store</TileButton>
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
          <Reveal kind="visual" className="mt-14 w-full text-left">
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

      {/* Watch it grow — the Total deposits card, in the app's Home card proportions */}
      <DialSection dial="grow">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Heading
            eyebrow="Watch it grow"
            title="A balance that keeps growing."
            sub="No streaks. Nothing resets. A missed day takes nothing away."
          />
          {/* HomeView's totalCardFace, laid out in globals.css (.total-card): "Total deposits"
              top-left, the figure top-right, the same padding on every edge measured to the glyphs'
              ink; taller on a phone, with the figure bottom-right. */}
          <Reveal kind="visual" className="mt-12 w-full max-w-[800px]">
            <div className="total-card @container relative w-full overflow-hidden rounded-tile bg-blue text-left text-white">
              <Mark className="pointer-events-none absolute left-0 -top-[6cqw] w-[41cqw] text-white opacity-[0.06]" />
              <p className="total-card-label absolute leading-none">Total deposits</p>
              <TickingBalance from={249} className="total-card-figure absolute leading-none tracking-[-0.083em]" />
            </div>
          </Reveal>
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
          <Reveal kind="visual" className="mt-10 w-full text-left">
            <StackDeck />
          </Reveal>
        </Container>
      </DialSection>

      {/* What changes — the stakes and the success, side by side, played once (what-changes.tsx) */}
      <DialSection dial="whatChanges">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Heading
            eyebrow="What changes"
            title={
              <>
                <BlurredLine scale={1.4}>From a fleeting feeling</BlurredLine> <br />
                to a record of proof.
              </>
            }
            sub="Same days, same you. The difference is what you can see."
          />
          <Reveal kind="visual" className="mt-14 flex w-full justify-center">
            <WhatChanges />
          </Reveal>
        </Container>
      </DialSection>

      {/* Why it works */}
      <DialSection dial="why" id="why-it-works" className="scroll-mt-6">
        <Container className="pb-24 pt-20 lg:pb-[140px] lg:pt-[100px]">
          <WhySection />
        </Container>
      </DialSection>

      {/* Not a … */}
      <DialSection dial="notA">
        <Container className="flex flex-col items-center pb-32 pt-16 text-center lg:pb-[140px] lg:pt-10">
          <Reveal>
            <h2 className="text-display">
              Not a journal.
              <br />
              Not a streak.
              <br />
              Not a pep talk.
            </h2>
          </Reveal>
          <Reveal order={1}>
            <p className="mt-5 text-lead text-muted-strong">Just your own evidence, in your own words.</p>
          </Reveal>
        </Container>
      </DialSection>

      {/* Yours alone — the board's dark band */}
      <DialSection dial="privacy" id="privacy" className="theme-dark scroll-mt-6 bg-bg">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Reveal>
            <h2 className="text-headline">Yours alone.</h2>
          </Reveal>
          <div className="mt-12 grid w-full gap-2 md:grid-cols-3">
            {promises.map(({ icon: Icon, title, line }, i) => (
              <Reveal
                key={title}
                order={i}
                className="flex flex-col items-center gap-10 rounded-tile bg-tile p-7"
              >
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-blue-tint">
                  <Icon aria-hidden className="size-[18px] text-blue" strokeWidth={1.75} />
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-point">{title}</h3>
                  <p className="text-base leading-[1.45] text-muted-strong">{line}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </DialSection>

      {/* Final CTA */}
      <section className="bg-blue text-white">
        <Container className="flex flex-col items-center gap-7 py-24 text-center lg:py-[120px]">
          <h2 className="text-[clamp(2.5rem,1.7rem+3vw,4rem)] leading-[1.05] tracking-[-0.0375em]">
            Start your balance tonight.
          </h2>
          <p className="text-body text-white/85">One line is enough.</p>
          <div className="flex w-full flex-col items-center gap-3">
            <TileButton href={appStoreUrl} tone="white">
              Start your free trial
            </TileButton>
            <p className="text-sm text-white/70">{price}</p>
          </div>
        </Container>
      </section>

      {/* Live motion controls (DialKit), in development only */}
      <DialsMount />
    </>
  );
}
