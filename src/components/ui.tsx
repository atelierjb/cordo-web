import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Fragment, type ReactNode } from "react";

/** The page's content column: 1200 wide at desktop (120px gutters on the 1440 board). */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1280px] px-6 sm:px-10 ${className}`}>{children}</div>;
}

/**
 * Copy set on more than one line (content/landing.ts › TwoLines): each line, a space, then the break.
 * `breakClassName` says where the break applies (e.g. "max-sm:hidden": from sm up).
 */
export function Lines({ lines, breakClassName }: { lines: readonly string[]; breakClassName?: string }) {
  return lines.map((line, i) =>
    i < lines.length - 1 ? (
      <Fragment key={i}>
        {`${line} `}
        <br className={breakClassName} />
      </Fragment>
    ) : (
      line
    ),
  );
}

/** The small blue label above a section headline ("The problem", "01 · Bank"). */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm text-blue-text">{children}</p>;
}

/**
 * A highlighted word in a title: the word in blue on a blue-tint box (`blue`), the word as it is on a
 * faint ink box (`quiet`, for a word set against a blue one), or both stepped back (`faded`, a prompt
 * that isn't current in Three short prompts). Colours change over 300ms, so a tone can be animated.
 */
export function Highlight({
  children,
  tone = "blue",
  boxClassName = "",
}: {
  children: ReactNode;
  tone?: "blue" | "quiet" | "faded";
  /** Extra classes for the box, e.g. a hook for animating it in. */
  boxClassName?: string;
}) {
  const word = { blue: "text-blue-text", quiet: "", faded: "text-muted" }[tone];
  const box = tone === "blue" ? "bg-blue-tint" : "bg-ink/5";
  return (
    <span className="relative isolate inline-block">
      <span className={`transition-colors duration-300 ease-out ${word}`}>{children}</span>
      <span
        aria-hidden
        className={`absolute -inset-x-[0.12em] top-1/2 -z-10 h-[0.92em] -translate-y-[46%] rounded-tile transition-colors duration-300 ease-out ${box} ${boxClassName}`}
      />
    </span>
  );
}

type Field = "E" | "S" | "P";

/** The app's E·S·P indicator: circle + letter, always a 1pt ring; `banked` fills it. */
export function Ring({ field, banked = false }: { field: Field; banked?: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-flex size-[26px] items-center justify-center rounded-full border border-blue text-xs ${
        banked ? "bg-blue text-white" : "bg-blue-tint text-blue"
      }`}
    >
      {field}
    </span>
  );
}

/**
 * The app's .dsPrimary tile button: 4px radius, label left, arrow right. `tone` picks the surface it
 * sits on — ink on the light ground, white on blue.
 */
export function TileButton({
  href,
  children,
  tone = "ink",
  className = "",
}: {
  href: string;
  children: ReactNode;
  tone?: "ink" | "white";
  className?: string;
}) {
  const surface = tone === "ink" ? "bg-ink text-on-ink" : "bg-white text-[#161a22]";
  return (
    <a
      href={href}
      className={`group inline-flex h-14 w-full max-w-[360px] items-center justify-between gap-10 rounded-tile px-5 text-[17px] transition-[opacity,scale] duration-150 ease-out hover:opacity-90 active:scale-[0.98] motion-reduce:active:scale-100 ${surface} ${className}`}
    >
      <span>{children}</span>
      <ArrowRight
        aria-hidden
        className="size-[18px] transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
        strokeWidth={1.75}
      />
    </a>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("http") || href.startsWith("mailto:");
  const className = "text-muted-strong transition-colors hover:text-ink";
  return external ? (
    <a href={href} className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
