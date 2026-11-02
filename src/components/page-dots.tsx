import type { KeyboardEvent } from "react";

/**
 * The app's DSPageIndicator: 6px dots, the current one a 20px blue capsule. Each dot is a tab that
 * brings its card up; arrow keys move between them.
 */
export function PageDots({
  count,
  active,
  label,
  dotId,
  dotLabel,
  controls,
  onSelect,
  onKeyDown,
  className = "",
}: {
  count: number;
  active: number;
  label: string;
  dotId: (index: number) => string;
  dotLabel: (index: number) => string;
  controls: string;
  onSelect: (index: number) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={`flex items-center ${className}`}>
      {Array.from({ length: count }, (_, i) => {
        const selected = i === active;
        return (
          <button
            key={i}
            id={dotId(i)}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={controls}
            aria-label={`${i + 1} of ${count}: ${dotLabel(i)}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(i)}
            // 6px apart, as in the app; each target is 44px tall but only as wide as its dot plus the
            // gap (the cards themselves and the arrow keys also move the deck).
            className="group flex h-11 items-center px-[3px]"
          >
            <span
              className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none ${
                selected ? "w-5 bg-blue" : "w-1.5 bg-muted group-hover:bg-muted-strong"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
