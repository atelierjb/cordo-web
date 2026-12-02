import type { Metadata } from "next";
import { LeadParagraph, TextPage } from "@/components/legal-page";
import { TileButton } from "@/components/ui";
import { brand, contactEmail, freeTrialMonths } from "@/content/site";

export const metadata: Metadata = {
  title: "Support",
  description: `Help with ${brand}: your membership, restoring a purchase, sync, export and how to reach us.`,
  alternates: { canonical: "/support" },
};

// App Store Connect's Support URL. Answers follow the app's own wording (CLAUDE.md glossary):
// "Restore purchase", "Cancel anytime under Settings › Membership", sync — never "backup".
const answers = [
  {
    lead: "Your free trial.",
    body: `${brand} starts with a ${freeTrialMonths}-month free trial of the whole app. It renews as the plan you chose unless you cancel at least 24 hours before it ends. Cancel anytime under Settings › Membership, or in the Settings app › your name › Subscriptions.`,
  },
  {
    lead: "Restore purchase.",
    body: `On a new iPhone, or after reinstalling, open ${brand} › Settings › Membership › Restore purchase. It uses the Apple Account you subscribed with.`,
  },
  {
    lead: "If your membership ends.",
    body: "You keep everything. Your balance, every deposit, the Overview and export stay available; banking new deposits and Stack pause until you become a member again.",
  },
  {
    lead: "Sync across your devices.",
    body: "Sign into the same iCloud account on each device and your deposits sync through your own private, end-to-end encrypted iCloud. Without iCloud, everything still works on the one device. Sync isn't a backup: deleting a deposit on one device deletes it everywhere.",
  },
  {
    lead: "Export your evidence.",
    body: "Settings › Your evidence saves every deposit as a Markdown file, on every plan. It's the backup — keep a copy now and then.",
  },
  {
    lead: "Deleting everything.",
    body: `Settings › Your evidence › Delete all your evidence removes every deposit and focus area from your iPhone, your iCloud and every device you sync with. It can't be undone, so export a copy first if you might want it.`,
  },
];

export default function SupportPage() {
  return (
    <TextPage eyebrow="Support" title="How can we help?">
      {answers.map((answer) => (
        <LeadParagraph key={answer.lead} lead={answer.lead}>
          {answer.body}
        </LeadParagraph>
      ))}
      <div className="mt-6 flex flex-col gap-4 border-t border-hairline pt-10">
        <h2 className="text-point">Still stuck?</h2>
        {contactEmail ? (
          <>
            <p className="text-muted-strong">Write to us and we’ll get back to you.</p>
            <TileButton href={`mailto:${contactEmail}`}>{contactEmail}</TileButton>
          </>
        ) : (
          <p className="text-muted-strong">Reach us through Settings › Feedback in the app.</p>
        )}
      </div>
    </TextPage>
  );
}
