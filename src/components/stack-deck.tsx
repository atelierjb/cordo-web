import { ArrowUpRight } from "lucide-react";

// The Stack section's deck, drawn like the app's Stack cards: focus dot + area top-left, ↗ top-right,
// the evidence, "#247" bottom-left; a white tile with a faint aura in the focus colour. Measured on
// the 620×640 board frame, so every size is a share of the deck's width (cqw).
const auras = {
  pink: "radial-gradient(ellipse at center, #f9f9f7 25%, #f9ecec 100%)",
  lilac: "radial-gradient(ellipse at center, #f9f9f7 25%, #eeeef5 100%)",
  green: "radial-gradient(ellipse at center, #f9f9f7 20%, #e3f4e6 100%)",
};

const card = "absolute w-[71%] h-[84.4%] rounded-tile border border-hairline";

export function StackDeck() {
  return (
    <div className="@container relative mx-auto aspect-[620/640] w-full max-w-[620px]" aria-hidden>
      <div className={`${card} left-[9.7%] top-[7.8%] -rotate-3`} style={{ background: auras.pink }} />
      <div className={`${card} left-[9.7%] top-[7.8%] rotate-4`} style={{ background: auras.lilac }} />
      <div
        className={`${card} left-[24.2%] top-[4.7%] rotate-8 flex flex-col justify-between p-[4.5cqw] shadow-[0_10px_36px_rgba(0,0,0,0.18)]`}
        style={{ background: auras.green }}
      >
        <div className="flex items-center justify-between text-[max(11px,1.95cqw)] text-muted-strong">
          <span className="flex items-center gap-[1.2cqw]">
            <span className="size-[1.3cqw] min-h-1.5 min-w-1.5 rounded-full bg-[#34c759]" />
            Sep 26 · Courage
          </span>
          <ArrowUpRight className="size-[max(12px,2.2cqw)] text-ink" strokeWidth={1.75} />
        </div>
        <div className="flex flex-col gap-[2cqw]">
          <span className="flex items-center gap-[1cqw] text-[max(11px,1.95cqw)] text-muted-strong">
            <span className="inline-flex size-[max(14px,2.6cqw)] items-center justify-center rounded-full border border-blue text-[max(8px,1.4cqw)] text-blue">
              E
            </span>
            Effort
          </span>
          <p className="text-[max(18px,5.5cqw)] leading-[1.2] tracking-[-0.03em] text-ink">
            Sat with the awkward silence instead of filling it.
          </p>
        </div>
        <span className="text-[max(11px,1.95cqw)] text-muted-strong">#247 · Sep 26</span>
      </div>
    </div>
  );
}
