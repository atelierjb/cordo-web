"use client";

import { ArrowRight, Bell } from "lucide-react";
import { useActionState, useId, useState } from "react";
import { joinLaunchList, type LaunchListState } from "@/app/actions/launch-list";

/**
 * The hero's call to action until the app is out: an outlined tile, the tile button's size and type
 * ("Get notified"). Pressed, it becomes an email field in the same tile, with an arrow
 * to send; then a thank-you. The address goes to the launch list (actions/launch-list.ts). It shows
 * twice on the landing page — centred in the hero, and set left in the footer (`align`).
 */
export function NotifyMe({ align = "center" }: { align?: "center" | "start" }) {
  const emailId = useId();
  const [open, setOpen] = useState(false);
  /** Held here, so a failed try keeps what was typed (React resets a form after its action). */
  const [email, setEmail] = useState("");
  const [state, action, pending] = useActionState<LaunchListState, FormData>(joinLaunchList, { status: "idle" });
  const tile = "flex h-14 w-full max-w-[360px] items-center rounded-tile border border-ink/35 text-[17px] text-ink";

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
        type="button"
        onClick={() => setOpen(true)}
        className={`${tile} group justify-between gap-6 px-5 transition-[border-color,scale] duration-150 ease-out hover:border-ink/70 active:scale-[0.98] motion-reduce:active:scale-100`}
      >
        <span>Get notified</span>
        <Bell aria-hidden className="size-[18px]" strokeWidth={1.75} />
      </button>
    );
  }

  return (
    <div className={`flex w-full max-w-[360px] flex-col gap-3 ${align === "center" ? "items-center" : "items-start"}`}>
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
        {state.status === "error" ? state.message : "Just a note when Cordo is out. Unsubscribe anytime."}
      </p>
    </div>
  );
}
