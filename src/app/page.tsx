import { Cloud, Hand, Smartphone } from "lucide-react";
import { EspRings } from "@/components/esp-rings";
import { HeroSwivel } from "@/components/hero-swivel";
import { Mark } from "@/components/mark";
import { StackDeck } from "@/components/stack-deck";
import { Container, Eyebrow, Ring, TileButton } from "@/components/ui";
import { TickingBalance } from "@/components/ticking-balance";
import { WhySection } from "@/components/why-section";
import { appStoreUrl, freeTrialDays } from "@/content/site";
import homePhone from "@/assets/home-phone.png";

// The landing page — pen.dev "Cordo — Website explorations" › "A++ · Sharp (edited)", section by
// section. Copy follows the app's glossary (deposit / bank / balance; no streaks, nothing that says
// the balance "only goes up").

const fading = [
  { day: "Mon", line: "Spoke up first in the standup.", fade: "opacity-100" },
  { day: "Tue", line: "Held my read through the whole client call.", fade: "opacity-70" },
  { day: "Wed", line: "Shipped the fix even though it was late.", fade: "opacity-45" },
  { day: "Thu", line: "Asked for the feedback I was avoiding.", fade: "opacity-25" },
];

const fields = [
  { field: "E", name: "Effort", line: "What you gave — even if it didn't land." },
  { field: "S", name: "Success", line: "What went right, big or small." },
  { field: "P", name: "Progress", line: "How you moved forward, however small." },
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

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section>
        <Container className="grid items-end gap-14 pb-20 pt-10 lg:min-h-[845px] lg:grid-cols-[minmax(0,627fr)_minmax(0,493fr)] lg:gap-20 lg:pb-24 lg:pt-16">
          <div className="flex flex-col lg:pb-6">
            <EspRings />
            <h1 className="mt-7 text-display">
              You’re more capable
              than you think.
            </h1>
            <p className="mt-7 max-w-[560px] text-lead text-muted-strong">
              Bank what you did. Watch the proof pile up — and flip back to it on the days you doubt yourself.
            </p>
            <div className="mt-7 flex flex-col gap-3">
              <TileButton href={appStoreUrl}>Start your {freeTrialDays}-day free trial</TileButton>
              <p className="text-sm text-muted-strong">{freeTrialDays} days free. Cancel anytime.</p>
            </div>
          </div>
          <HeroSwivel
            still={homePhone}
            alt="Cordo's Home screen on an iPhone: Total deposits 248, with 208 Effort, 88 Success and 83 Progress lines."
          />
        </Container>
      </section>

      {/* The problem */}
      <section>
        <Container className="grid items-center gap-12 py-24 lg:grid-cols-[640px_1fr] lg:gap-20 lg:py-[140px]">
          <div>
            <Eyebrow>The problem</Eyebrow>
            <h2 className="mt-5 text-headline">
              You forget your wins. <br />
              You remember your misses.
            </h2>
            <p className="mt-5 text-body text-muted-strong">That’s how memory is wired. Cordo keeps the record straight.</p>
          </div>
          <div className="flex flex-col gap-2" aria-label="A week of things that happened, fading from memory">
            {fading.map(({ day, line, fade }) => (
              <p key={day} className={`flex items-center gap-4 rounded-tile bg-tile px-5 py-[18px] ${fade}`}>
                <span className="w-8 shrink-0 text-[13px] text-muted-strong">{day}</span>
                <span className="text-[19px] tracking-[-0.025em] max-sm:text-[17px]">{line}</span>
              </p>
            ))}
            <p className="mt-2 text-[13px] text-muted-strong">Four good moments. Gone by Friday.</p>
          </div>
        </Container>
      </section>

      {/* The turn */}
      <section>
        <Container className="flex flex-col items-center gap-5 py-10 text-center">
          <h2 className="text-display">So keep the receipts.</h2>
          <p className="text-body text-muted-strong">Three steps. One line. Every evening.</p>
        </Container>
      </section>

      {/* 01 · Bank */}
      <section id="how-it-works" className="scroll-mt-6">
        <Container className="pb-20 pt-24 lg:pb-[120px] lg:pt-[120px]">
          <Eyebrow>01 · Bank</Eyebrow>
          <h2 className="mt-3 text-headline">One line. Every evening.</h2>
          <p className="mt-3 text-body text-muted-strong">Effort, Success or Progress — answer one. That’s a deposit.</p>
          <div className="mt-12 grid gap-2 md:grid-cols-3">
            {fields.map(({ field, name, line }) => (
              <div key={field} className="flex min-h-[200px] flex-col justify-between rounded-tile bg-tile p-7 md:min-h-[260px]">
                <Ring field={field} />
                <div className="mt-10 flex flex-col gap-1.5">
                  <h3 className="text-card">{name}</h3>
                  <p className="text-base text-muted-strong">{line}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 02 · Watch it grow */}
      <section>
        <Container className="grid gap-2 py-10 md:grid-cols-2">
          <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-tile bg-blue p-8 text-white md:min-h-[420px] md:p-10">
            <Mark className="pointer-events-none absolute -right-[10%] -top-[60px] w-[420px] text-white opacity-[0.1]" />
            <p className="relative text-[15px]">Total deposits</p>
            <TickingBalance from={249} className="relative -mb-[0.08em] text-[clamp(7.5rem,5rem+9vw,12.5rem)] leading-none tracking-[-0.07em]" />
          </div>
          <div className="flex flex-col justify-end gap-3.5 rounded-tile bg-tile p-8 md:min-h-[420px] md:p-10">
            <Eyebrow>02 · Watch it grow</Eyebrow>
            <h2 className="text-title">A balance that keeps growing.</h2>
            <p className="text-lg leading-[1.45] text-muted-strong">No streaks. Nothing resets. A missed day takes nothing away.</p>
          </div>
        </Container>
      </section>

      {/* 03 · Flip back */}
      <section>
        <Container className="grid items-center gap-12 py-24 lg:grid-cols-[620px_1fr] lg:gap-20 lg:py-[120px]">
          <StackDeck />
          <div className="flex flex-col gap-4">
            <Eyebrow>03 · Flip back</Eyebrow>
            <h2 className="text-headline">Doubt, meet evidence.</h2>
            <p className="max-w-[520px] text-body text-muted-strong">
              Before the big moment, Stack brings back what you’ve already banked — in your own words.
            </p>
          </div>
        </Container>
      </section>

      {/* Why it works */}
      <section>
        <Container className="py-24 lg:py-[110px]">
          <WhySection />
        </Container>
      </section>

      {/* Not a … */}
      <section>
        <Container className="pb-32 pt-16 lg:pb-[140px] lg:pt-10">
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
      <section id="privacy" className="theme-dark">
        <Container className="py-24 lg:py-[120px]">
          <h2 className="text-headline">Yours alone.</h2>
          <div className="mt-12 grid gap-2 md:grid-cols-3">
            {promises.map(({ icon: Icon, title, line }) => (
              <div key={title} className="flex flex-col gap-10 rounded-tile bg-tile p-7">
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
          <TileButton href={appStoreUrl} tone="white">
            Get Cordo on the App Store
          </TileButton>
        </Container>
      </section>
    </>
  );
}
