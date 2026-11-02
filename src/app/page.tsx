import { Cloud, Hand, Smartphone } from "lucide-react";
import type { ReactNode } from "react";
import { EspRings } from "@/components/esp-rings";
import { EspPrompts } from "@/components/esp-prompts";
import { FadingWeek } from "@/components/fading-week";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { HeroScroll } from "@/components/hero-scroll";
import { Mark } from "@/components/mark";
import { StackDeck } from "@/components/stack-deck";
import { Container, Eyebrow, TileButton } from "@/components/ui";
import { TickingBalance } from "@/components/ticking-balance";
import { WhySection } from "@/components/why-section";
import { appStoreUrl } from "@/content/site";

// The landing page — pen.dev "Cordo — Website explorations" › "A++ · Sharp · Centred · StoryBrand",
// section by section: every section centred, its heading above its visual. Copy follows the app's
// glossary (deposit / bank / balance; no streaks, nothing that says the balance "only goes up").

const changes = [
  ["One hard day rewrites the whole week.", "One hard day sits next to 249 things you did."],
  ["Monday’s win is gone by Friday.", "Monday’s win is still there months later."],
  ["You walk into the big moment on a feeling.", "You walk in knowing what you’ve already done."],
] as const;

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

/** A centred section heading: eyebrow, headline, subline. */
function Heading({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub: ReactNode }) {
  return (
    <>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-5 text-headline">{title}</h2>
      <p className="mt-5 max-w-[760px] text-balance text-body text-muted-strong">{sub}</p>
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
          <EspRings />
          <h1 className="mt-7 text-display">
            You’re more capable <br className="max-sm:hidden" />
            than you think.
          </h1>
          <p className="mt-6 max-w-[720px] text-lead text-muted-strong">
            Cordo is an iPhone app that builds confidence from evidence. Bank what you did, and flip back to it on the
            days you doubt yourself.
          </p>
          <TileButton href={appStoreUrl} className="mt-8">
            Download on App Store
          </TileButton>
        </Container>
      </HeroScroll>

      {/* The problem */}
      <section id="problem">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Heading
            eyebrow="The problem"
            title={
              <>
                You forget your wins. <br />
                You remember your misses.
              </>
            }
            sub={
              <>
                That’s how memory is wired. <br className="max-sm:hidden" />
                But how capable you feel shouldn’t depend on what you happen to remember.
              </>
            }
          />
          <div className="mt-14 w-full text-left">
            <FadingWeek />
          </div>
        </Container>
      </section>

      {/* Three short prompts — as one sentence over three columns (esp-prompts.tsx) */}
      <section id="how-it-works" className="scroll-mt-24">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Eyebrow>Three short prompts</Eyebrow>
          <div className="mt-5 w-full">
            <EspPrompts />
          </div>
        </Container>
      </section>

      {/* 02 · Watch it grow — the Total deposits card, in the app's Home card proportions */}
      <section>
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Heading
            eyebrow="02 · Watch it grow"
            title="A balance that keeps growing."
            sub="No streaks. Nothing resets. A missed day takes nothing away."
          />
          {/* HomeView's totalCardFace: "Total deposits" top-left, the figure top-right, the same padding
              (3.2% of the width, the app's 12pt) on every edge, measured to the glyphs' ink, and the
              mark faintly at the top left. The figure fills the height between the paddings. Glyph
              offsets are Untitled Sans' metrics in a 1em line box: digits' ink runs 0.149em–0.887em
              from the top; a capital's top sits 0.161em down; ink starts 0.04em in. */}
          <div
            className="@container relative mt-12 w-full max-w-[800px] overflow-hidden rounded-tile bg-blue text-left text-white"
            style={{ aspectRatio: "392 / 85.3" }}
          >
            <Mark className="pointer-events-none absolute left-0 -top-[6cqw] w-[41cqw] text-white opacity-[0.06]" />
            <p
              className="absolute leading-none"
              style={{
                fontSize: "max(12px, 2.2cqw)",
                top: "calc(3.2cqw - 0.161 * max(12px, 2.2cqw))",
                left: "calc(3.2cqw - 0.04 * max(12px, 2.2cqw))",
              }}
            >
              Total deposits
            </p>
            <TickingBalance
              from={249}
              className="absolute leading-none tracking-[-0.083em]"
              style={{
                // The card's height (21.8cqw) less two paddings is the digits' ink (0.738em).
                fontSize: "calc((21.8cqw - 6.4cqw) / 0.738)",
                top: "calc(3.2cqw - 0.149 * (21.8cqw - 6.4cqw) / 0.738)",
                // Tabular digits' side bearing and the tracking cancel out: the column's edge is the ink's.
                right: "3.2cqw",
              }}
            />
          </div>
        </Container>
      </section>

      {/* 03 · Flip back */}
      <section>
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Heading
            eyebrow="03 · Flip back"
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
          <div className="mt-10 w-full text-left">
            <StackDeck />
          </div>
        </Container>
      </section>

      {/* What changes — the stakes and the success, side by side */}
      <section>
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <Heading
            eyebrow="What changes"
            title="From a feeling to a record."
            sub="Same days, same you. The difference is what you can see."
          />
          <div className="mt-14 grid w-full max-w-[1000px] gap-2 md:grid-cols-2">
            <p className="pb-2 text-sm text-muted-strong max-md:hidden">Before</p>
            <p className="pb-2 text-sm text-blue max-md:hidden">With Cordo</p>
            {changes.map(([before, after], i) => (
              // On a phone each pair stacks, before above after, with its own labels.
              <div key={i} className="contents max-md:mb-4 max-md:flex max-md:flex-col max-md:gap-2">
                <div className="flex min-h-[136px] flex-col items-center justify-center gap-2 rounded-tile border border-hairline px-8 py-6 md:px-10">
                  <span className="text-xs text-muted-strong md:hidden">Before</span>
                  <p className="text-[clamp(1.125rem,1rem+0.45vw,1.375rem)] leading-[1.25] tracking-[-0.02em] text-balance text-muted-strong">
                    {before}
                  </p>
                </div>
                <div className="flex min-h-[136px] flex-col items-center justify-center gap-2 rounded-tile bg-blue px-8 py-6 text-white md:px-10">
                  <span className="text-xs text-white/70 md:hidden">With Cordo</span>
                  <p className="text-[clamp(1.125rem,1rem+0.45vw,1.375rem)] leading-[1.25] tracking-[-0.02em] text-balance">{after}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Why it works */}
      <section>
        <Container className="pb-24 pt-20 lg:pb-[140px] lg:pt-[100px]">
          <WhySection />
        </Container>
      </section>

      {/* Not a … */}
      <section>
        <Container className="flex flex-col items-center pb-32 pt-16 text-center lg:pb-[140px] lg:pt-10">
          <h2 className="text-display">
            Not a journal.
            <br />
            Not a streak.
            <br />
            Not a pep talk.
          </h2>
          <p className="mt-5 text-lead text-muted-strong">Just your own evidence, in your own words.</p>
        </Container>
      </section>

      {/* Yours alone — the board's dark band */}
      <section id="privacy" className="theme-dark scroll-mt-24 bg-bg">
        <Container className="flex flex-col items-center py-24 text-center lg:py-[120px]">
          <h2 className="text-headline">Yours alone.</h2>
          <div className="mt-12 grid w-full gap-2 md:grid-cols-3">
            {promises.map(({ icon: Icon, title, line }) => (
              <div key={title} className="flex flex-col items-center gap-10 rounded-tile bg-tile p-7">
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-blue-tint">
                  <Icon aria-hidden className="size-[18px] text-blue" strokeWidth={1.75} />
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-point">{title}</h3>
                  <p className="text-base leading-[1.45] text-muted-strong">{line}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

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
    </>
  );
}
