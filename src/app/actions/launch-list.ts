"use server";

import { Resend } from "resend";

// The hero's "Get notified": adds an email to Resend's contacts, in the launch list segment
// (RESEND_SEGMENT_ID), for the note when Cordo is out. The API key never leaves the server.

export type LaunchListState =
  | { status: "idle" }
  | { status: "done" }
  | { status: "error"; message: string };

/** Plain enough to catch typos; Resend does the real validation. */
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function joinLaunchList(_previous: LaunchListState, form: FormData): Promise<LaunchListState> {
  // A field people never see: only a bot fills it in. Say yes and do nothing.
  if (String(form.get("company") ?? "").trim()) return { status: "done" };

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!emailPattern.test(email) || email.length > 254) {
    return { status: "error", message: "That doesn't look like an email address." };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[launch-list] RESEND_API_KEY isn't set");
    return { status: "error", message: "Sign-ups aren't open just yet. Try again soon." };
  }

  const segmentId = process.env.RESEND_SEGMENT_ID;
  const { error } = await new Resend(apiKey).contacts.create({
    email,
    unsubscribed: false,
    ...(segmentId ? { segments: [{ id: segmentId }] } : {}),
  });

  // Signing up again is fine: Resend answers an address that's already a contact with success.
  if (error) {
    console.error("[launch-list] Resend:", error.name, error.message);
    return { status: "error", message: "Something went wrong. Try again in a moment." };
  }
  return { status: "done" };
}
