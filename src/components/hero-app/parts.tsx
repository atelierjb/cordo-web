import type { CSSProperties, ReactNode } from "react";

// What the live screen's views share: the render's colours, its scale, and the app's small parts
// (the E·S·P indicator, a screen's header, the text-tab filter row) drawn at that scale.

export type Field = "E" | "S" | "P";
export const fieldNames: Record<Field, string> = { E: "Effort", S: "Success", P: "Progress" };
/** The app's order: Effort, then Success, then Progress. */
export const fieldOrder: Field[] = ["E", "S", "P"];

/** The render's colours: its lighting lifts the app's tokens a touch (dsBg #EDEDE9 → #F1F2ED). */
export const color = {
  ground: "#f1f2ed",
  tile: "#fdfdfb",
  blue: "#325ff9",
  ink: "#161a22",
  muted: "rgb(22 26 34 / 0.58)",
  faint: "rgb(22 26 34 / 0.4)",
  hairline: "rgb(22 26 34 / 0.12)",
  pill: "#ebece7",
  tint: "#e0e7ff",
} as const;

/**
 * The render shows the app at 0.89 of its points (measured from frame 119: Home's tiles are 5 apart,
 * not 6, and 102 tall, not 114). Every view drawn here takes the app's own values through this, so
 * the other tabs sit at the same scale as the Home that's matched to the render.
 */
export const pt = (appPoints: number) => +(appPoints * 0.89).toFixed(2);

/** Where the status bar ends: above this the render shows through. */
export const statusBar = 56;
/** DSSpacing.screenEdge: every screen's content, header included, starts this far in. */
export const edge = pt(24);
/** The top of the tab bar (and the + beside it): views end above it, or run on underneath it. */
export const tabBarTop = 778.75;
/** The app's tile radius. */
export const radius = pt(4);

/** Untitled Sans' ascent (0.94 em) with the line box at its natural 1.13: sets text by its baseline. */
export const onBaseline = (size: number, baseline: number): CSSProperties => ({
  position: "absolute",
  fontSize: size,
  lineHeight: 1.13,
  top: baseline - 0.94 * size,
  whiteSpace: "nowrap",
});

export const box = (left: number, top: number, width: number, height: number): CSSProperties => ({
  position: "absolute",
  left,
  top,
  width,
  height,
});

/** The tab bar's labels: the system face, as iOS draws them. */
export const systemFont = '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';

/** The app's text tokens at the render's scale (AppFont.swift). */
export const type = {
  /** TextToken.heading: headers, month titles. */
  heading: { fontSize: pt(24), lineHeight: 1.2, letterSpacing: pt(-0.75) },
  /** TextToken.title: a Stack card's evidence. */
  title: { fontSize: pt(34), lineHeight: 1.2, letterSpacing: pt(-1) },
  /** TextToken.entry: a deposit's first line in the list. */
  entry: { fontSize: pt(18), lineHeight: 1.31, letterSpacing: pt(-0.6) },
  callout: { fontSize: pt(16), lineHeight: 1.25 },
  subheadline: { fontSize: pt(15), lineHeight: 1.3 },
  footnote: { fontSize: pt(13), lineHeight: 1.3 },
  caption: { fontSize: pt(12), lineHeight: 1.25 },
} satisfies Record<string, CSSProperties>;

/** The app's E·S·P indicator (ESPIndicator.swift): a 1 pt ring with the field's letter. */
export function Indicator({
  field,
  state,
  size = 20,
  style,
}: {
  field: Field;
  state: "banked" | "current" | "empty";
  /** In the app's points: 16, 20 or 26. */
  size?: 16 | 20 | 26;
  style?: CSSProperties;
}) {
  const look = {
    banked: { background: color.tint, borderColor: color.blue, color: color.blue },
    current: { background: color.blue, borderColor: color.blue, color: "#fff" },
    empty: { background: "transparent", borderColor: color.faint, color: color.muted },
  }[state];
  const side = pt(size);
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full leading-none transition-colors duration-150"
      style={{
        width: side,
        height: side,
        border: `${pt(1)}px solid`,
        fontSize: pt(Math.round(size * 0.46)),
        ...look,
        ...style,
      }}
    >
      {field}
    </span>
  );
}

/** The app's E·S·P indicators side by side (ESPIndicatorGroup): which fields a deposit holds. */
export function IndicatorGroup({ fields, size = 16 }: { fields: Field[]; size?: 16 | 20 }) {
  return (
    <span aria-hidden className="flex" style={{ gap: pt(6) }}>
      {fieldOrder.map((f) => (
        <Indicator key={f} field={f} size={size} state={fields.includes(f) ? "banked" : "empty"} />
      ))}
    </span>
  );
}

/**
 * DSHeader: a tab's title, top-left on the line Home's mark sits on, with its icon buttons at the
 * right, the last one's glyph on the content edge where Home's Settings is.
 */
export function Header({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="absolute inset-x-0 flex items-center justify-between" style={{ top: 58.5, height: pt(44), paddingLeft: edge, paddingRight: pt(12) }}>
      <h2 className="m-0 font-normal" style={type.heading}>
        {title}
      </h2>
      <div className="flex" style={{ gap: pt(2) }}>
        {children}
      </div>
    </div>
  );
}

/** DSIconButton: an 18 pt glyph on a 44 pt target. Pass `onClick` for a real button; without one it's drawn only. */
export function IconButton({ label, onClick, children }: { label: string; onClick?: () => void; children: ReactNode }) {
  const style = { width: pt(44), height: pt(44), color: color.ink };
  if (!onClick)
    return (
      <span aria-hidden className="grid place-items-center" style={style}>
        {children}
      </span>
    );
  return (
    <button type="button" aria-label={label} onClick={onClick} className="hero-app-press grid place-items-center" style={style}>
      {children}
    </button>
  );
}

/**
 * DSFilterRow: text tabs in a row, the chosen one in ink and underlined, the rest muted. One row,
 * no scrolling (the options here all fit).
 */
export function FilterRow<T extends string>({
  options,
  value,
  onChange,
  label,
  top,
}: {
  options: { id: T; title: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  top: number;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="absolute flex" style={{ top, left: edge, gap: pt(18) }}>
      {options.map(({ id, title }) => {
        const on = id === value;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(id)}
            className="relative transition-colors duration-150"
            style={{ ...type.subheadline, height: pt(36), color: on ? color.ink : color.muted }}
          >
            {title}
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-0 transition-opacity duration-150"
              style={{ height: pt(2), background: color.ink, opacity: on ? 1 : 0 }}
            />
          </button>
        );
      })}
    </div>
  );
}

/** A focus area's colour dot (7 pt in the app). */
export function Dot({ fill }: { fill: string }) {
  return <span aria-hidden className="inline-block shrink-0 rounded-full" style={{ width: pt(7), height: pt(7), background: fill }} />;
}
