"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { color, pt } from "./parts";

// A bottom sheet on the live screen, as the app's drawers: a scrim over the screen, the sheet up on
// a spring (as iOS presents one) and down quicker on an ease-in. It takes focus when it opens,
// gives it back to whatever opened it when it closes, and closes with its ×, on Escape, or on a tap
// on the scrim.

export function Sheet({
  open,
  label,
  onClose,
  children,
}: {
  open: boolean;
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  /** What had focus when it opened, to go back to. */
  const opener = useRef<HTMLElement | null>(null);

  // What opened it is noted in a layout effect, before the browser moves focus off it (it goes inert
  // behind the sheet)…
  useLayoutEffect(() => {
    if (open) opener.current = document.activeElement as HTMLElement | null;
  }, [open]);
  // …and focus moves in a passive one: after the commit, where React puts back whatever had focus
  // before it (a layout effect's cleanup would be undone).
  useEffect(() => {
    if (!open) return;
    // The sheet itself takes focus, so it's announced, and Tab goes on to its first control.
    panel.current?.focus({ preventScroll: true });
    return () => opener.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="scrim"
          className="absolute inset-0"
          style={{ background: "rgb(22 26 34 / 0.25)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.2 }}
          onClick={onClose}
        />
      )}
      {open && (
        <motion.div
          key="sheet"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          tabIndex={-1}
          className="absolute inset-x-0 bottom-0 outline-none"
          style={{ background: color.ground, borderRadius: `${pt(38)}px ${pt(38)}px 0 0`, padding: `14px ${pt(24)}px 30px` }}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%", transition: reduced ? { duration: 0 } : { duration: 0.24, ease: [0.32, 0, 0.67, 0] } }}
          transition={reduced ? { duration: 0 } : { type: "spring", visualDuration: 0.38, bounce: 0.12 }}
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            e.stopPropagation();
            onClose();
          }}
        >
          <div aria-hidden className="mx-auto mb-[18px] h-[4.5px] w-[32px] rounded-full" style={{ background: "rgb(22 26 34 / 0.15)" }} />
          {/* iOS 26's close: an × on a pale disc, top-right. */}
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="hero-app-press absolute grid place-items-center rounded-full"
            style={{ top: 16, right: pt(16), width: pt(36), height: pt(36), background: color.pill, color: color.ink }}
          >
            <X size={pt(15)} strokeWidth={1.8} aria-hidden />
          </button>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
