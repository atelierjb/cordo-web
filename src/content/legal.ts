// The public copy of the app's legal text — App/Features/Onboarding/LegalDocument.swift. App Store
// Connect links here, so it must say exactly what the app says: change both together. One section is
// the website's own and isn't in the app: the privacy policy's "This website's launch list".
import { brand, contactEmail, freeTrialMonths, legalUpdated } from "./site";

export type LegalSection = { lead?: string; body: string };
export type LegalDocument = { slug: "terms" | "privacy"; title: string; summary: string; sections: LegalSection[] };

const contact = contactEmail ? `at ${contactEmail}` : "through Settings › Feedback in the app";

export const terms: LegalDocument = {
  slug: "terms",
  title: "Terms of Service",
  summary: `The terms for using ${brand}, including how the membership and free trial work.`,
  sections: [
    {
      body: `${brand} is a confidence practice: each evening you bank evidence of what you did — your effort, successes and progress — and watch it add up. By using ${brand}, you agree to these terms and to Apple's standard Licensed Application End User License Agreement (apple.com/legal/internet-services/itunes/dev/stdeula).`,
    },
    {
      body: "Your evidence is yours. Everything you write stays on your device and, if you're signed into iCloud, in your own private iCloud. We don't run a server that receives or stores your deposits, and we can never read them. You can export all of it as a Markdown file at any time, on any plan.",
    },
    {
      lead: "Membership.",
      body: `${brand} starts with a ${freeTrialMonths}-month free trial, then renews as the annual or monthly plan you chose, at the price shown when you subscribe. Payment is charged to your Apple Account when the trial ends, and the subscription renews automatically unless you cancel at least 24 hours before the end of the current period. Manage or cancel anytime in the Settings app › your name › Subscriptions. A one-time Lifetime purchase is also available. Refunds are handled by Apple.`,
    },
    {
      lead: "If your membership ends.",
      body: "You keep everything. Your balance, every deposit, the Overview and export stay available; banking new deposits and Stack pause until you become a member again.",
    },
    {
      lead: "Not medical advice.",
      body: `${brand} helps you notice what you've done. It isn't therapy or a substitute for professional care.`,
    },
    {
      lead: "No warranty.",
      body: `${brand} is provided as-is. We work hard to keep your evidence safe, but please keep your device and Apple Account secure, and export a copy now and then.`,
    },
    {
      lead: "Fair use.",
      body: `Use ${brand} for your own practice. Don't attempt to break, reverse engineer, or misuse the app.`,
    },
    {
      lead: "Changes.",
      body: "If these terms change materially, we'll ask you to review them again in the app.",
    },
    { lead: "Contact.", body: `Questions? Reach us ${contact}.` },
  ],
};

export const privacy: LegalDocument = {
  slug: "privacy",
  title: "Privacy Policy",
  summary: `The ${brand} app collects nothing. Your evidence stays on your device and in your own end-to-end encrypted iCloud.`,
  sections: [
    { body: "Short version: your evidence is yours, it stays private, and we never see it." },
    { lead: "On your device.", body: "Your deposits are stored on your iPhone and work fully offline." },
    {
      lead: "Your private iCloud, end-to-end encrypted.",
      body: "If you're signed into iCloud, your deposits sync through your own private iCloud database, so they're on every device you use. What you write — and your focus-area names — is end-to-end encrypted with keys only your devices hold: neither we nor Apple can read it. (Dates, sequence numbers, focus-area colours and the archived flag sync unencrypted, so your devices can stay in step.) If you lose access to all your devices and your iCloud Keychain, encrypted deposits can't be recovered — exporting a copy now and then is a good habit.",
    },
    {
      lead: "Nothing collected.",
      body: "No accounts, no sign-in, no ads, no trackers, no analytics, and no server of ours. We collect nothing about you, because there's nowhere for it to go.",
    },
    { lead: "No AI.", body: "Nothing you write is sent to or processed by any AI system." },
    {
      body: "Face ID and reminders run entirely on your iPhone. Purchases are handled by Apple; we never see your payment details.",
    },
    {
      lead: "Your control.",
      body: `Export everything as a Markdown file anytime in Settings › Your evidence. To delete it all — on this iPhone, in your iCloud and on every device you sync with — use Delete all your evidence on the same page. You can also remove ${brand}'s iCloud data in the Settings app › your name › iCloud › Manage Storage.`,
    },
    // The website's own (not in the app's LegalDocument): its visit counts (Plausible, layout.tsx) and
    // the hero's "Get notified" (actions/launch-list.ts).
    {
      lead: "This website's visit counts.",
      body: "This site counts its visits with Plausible Analytics (plausible.io): which pages are read, which site sent you, and your country, browser and type of device — only ever as totals, never as a record of you. It sets no cookies and stores nothing that identifies you: your IP address is only used to tell visits apart for a day, and isn't kept. Plausible is an EU company, and the counts stay in the EU. There are no ads or other trackers on this site.",
    },
    {
      lead: "This website's launch list.",
      body: `If you ask to hear when ${brand} is out, we keep the email address you give us, with your consent, and use it only to tell you when ${brand} is out. It's stored with Resend (resend.com), the email service we use, which processes it in the United States. It isn't shared with anyone else, and the app never sees it. Unsubscribe with the link in any email, or ask us ${contact} to see or delete your address. You can also complain to your data protection authority.`,
    },
    { lead: "Contact.", body: `Questions about privacy? Reach us ${contact}.` },
  ],
};

/** The privacy policy changed on its own (the website's launch list; Sign in with Apple removed; the
 *  website's visit counts), after the shared date. */
export const privacyUpdated = "2026-12-02";

export { legalUpdated };
