// The live screen's glyphs: line drawings of the SF Symbols the app uses (which can't ship on the
// web), drawn to the boxes they take in the hero's render. Each strokes or fills with currentColor.

type IconProps = { className?: string; style?: React.CSSProperties };

/** "book": Why it works, in Home's header. */
export function BookIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth={1.35} strokeLinejoin="round" aria-hidden {...props}>
      <path d="M10 3.2C8.2 1.6 5.2 1 1 1.3v12.4c4.2-.3 7.2.3 9 1.9 1.8-1.6 4.8-2.2 9-1.9V1.3c-4.2-.3-7.2.3-9 1.9Z" />
      <path d="M10 3.2v12.4" />
    </svg>
  );
}

/** "slider.horizontal.3": Settings, in Home's header. */
export function SlidersIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 18 15" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" aria-hidden {...props}>
      <path d="M1 2.3h9.6M14.4 2.3H17M1 7.5h2.6M7.4 7.5H17M1 12.7h9.6M14.4 12.7H17" />
      <circle cx="12.5" cy="2.3" r="1.75" />
      <circle cx="5.5" cy="7.5" r="1.75" />
      <circle cx="12.5" cy="12.7" r="1.75" />
    </svg>
  );
}

/** "line.3.horizontal": the Deposits tab. */
export function LinesIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 13 8" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden {...props}>
      <path d="M.8 .8h11.4M.8 4h11.4M.8 7.2h11.4" />
    </svg>
  );
}

/** "chart.bar.xaxis.ascending": the Overview tab. */
export function ChartIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 14 12" fill="currentColor" aria-hidden {...props}>
      <rect x="0.4" y="6.6" width="2.4" height="3.6" rx=".5" />
      <rect x="3.9" y="4.6" width="2.4" height="5.6" rx=".5" />
      <rect x="7.4" y="2.6" width="2.4" height="7.6" rx=".5" />
      <rect x="10.9" y="0.4" width="2.4" height="9.8" rx=".5" />
      <rect x="0" y="10.9" width="14" height="1" rx=".5" />
    </svg>
  );
}

/** "sparkles.rectangle.stack": the Stack tab. */
export function StackIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 14 15" fill="none" stroke="currentColor" strokeWidth={1.1} aria-hidden {...props}>
      <path d="M3.4 .9h7.2M2.2 2.9h9.6" strokeLinecap="round" />
      <rect x="0.7" y="5" width="12.6" height="9.3" rx="1.6" />
      <path
        d="M7.6 7.1c.25 1.3.75 1.8 2 2.05-1.25.25-1.75.75-2 2.05-.25-1.3-.75-1.8-2-2.05 1.25-.25 1.75-.75 2-2.05Z"
        fill="currentColor"
        stroke="none"
      />
      <path d="M4.3 10.6c.1.55.33.78.9.88-.57.1-.8.33-.9.88-.1-.55-.33-.78-.9-.88.57-.1.8-.33.9-.88Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** "plus": the (+). */
export function PlusIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden {...props}>
      <path d="M6.5 1.1v10.8M1.1 6.5h10.8" />
    </svg>
  );
}
