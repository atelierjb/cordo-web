"use client";

import { ArrowRight, Bell } from "lucide-react";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { joinLaunchList, type LaunchListState } from "@/app/actions/launch-list";

/**
 * The hero's call to action until the app is out: an outlined tile, the tile button's size and type
 * ("Launching soon", and a bell in a pill that says "Notify me"). Pressed, it becomes an email field in the same tile, with an arrow
 * to send; then a thank-you. The address goes to the launch list (actions/launch-list.ts). It shows
 * twice on the landing page — centred in the hero, and set left in the footer (`align`). Opened but
 * left empty, a click or tap outside it (or Escape) closes it back to "Launching soon"; once something
 * is typed, it stays open.
 */
export function NotifyMe({ align = "center" }: { align?: "center" | "start" }) {
  const emailId = useId();
  const [open, setOpen] = useState(false);
  /** Held here, so a failed try keeps what was typed (React resets a form after its action). */
  const [email, setEmail] = useState("");
  const [state, action, pending] = useActionState<LaunchListState, FormData>(joinLaunchList, { status: "idle" });
  const tile = "flex h-14 w-full max-w-[360px] items-center rounded-tile border border-ink/35 text-[17px] text-ink";
  const field = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  /** Escape closed it: give the focus back to the button it came from. */
  const refocus = useRef(false);

  // Open and still empty: a press outside it, or Escape, closes it again.
  useEffect(() => {
    if (!open || email.trim() || pending) return;
    const onPointerDown = (event: PointerEvent) => {
      if (field.current && event.target instanceof Node && field.current.contains(event.target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      refocus.current = true;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, email, pending]);

  useEffect(() => {
    if (open || !refocus.current) return;
    refocus.current = false;
    button.current?.focus();
  }, [open]);

  if (state.status === "done") {
    return (
      <p role="status" className={`${tile} px-5`}>
        Thanks! We’ll be in touch.
      </p>
    );
  }

  if (!open) {
    return (
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(true)}
        className={`${tile} group justify-between gap-4 pl-5 pr-2.5 transition-[border-color,scale] duration-150 ease-out hover:border-ink/70 active:scale-[0.98] motion-reduce:active:scale-100`}
      >
        <span className="text-[15px]">Launching soon</span>
        {/* The bell in a pill, saying what the press does. */}
        <span className="flex items-center gap-1.5 rounded-tile bg-ink/10 px-2.5 py-1.5 text-[13px] transition-colors duration-150 ease-out group-hover:bg-ink/16">
          <Bell aria-hidden className="size-[14px]" strokeWidth={1.75} />
          Notify me
        </span>
      </button>
    );
  }

  return (
    <div
      ref={field}
      className={`flex w-full max-w-[360px] flex-col gap-3 ${align === "center" ? "items-center" : "items-start"}`}
    >
      <form action={action} className={`${tile} focus-within:border-ink/70`}>
        <label htmlFor={emailId} className="sr-only">
          Email address
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          required
          autoFocus
          autoComplete="email"
          placeholder="Your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={pending}
          className="h-full min-w-0 flex-1 bg-transparent pl-5 text-ink outline-none placeholder:text-muted-strong"
        />
        {/* Only bots fill this in (actions/launch-list.ts). */}
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button
          type="submit"
          disabled={pending}
          aria-label="Notify me"
          className="flex h-full items-center px-5 transition-opacity duration-150 hover:opacity-70 disabled:opacity-40"
        >
          {pending ? <span className="text-[15px] text-muted-strong">Adding you…</span> : <ArrowRight aria-hidden className="size-[18px]" strokeWidth={1.75} />}
        </button>
      </form>
      <p aria-live="polite" className="text-sm text-muted-strong">
        {state.status === "error" ? state.message : "Just a note when inCordo is out. Unsubscribe anytime."}
      </p>
    </div>
  );
}
