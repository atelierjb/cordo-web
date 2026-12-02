import type { Metadata } from "next";
import { LeadParagraph, TextPage } from "@/components/legal-page";
import { privacy, privacyUpdated } from "@/content/legal";

export const metadata: Metadata = { title: privacy.title, description: privacy.summary, alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <TextPage eyebrow="Legal" title={privacy.title} meta={`Last updated ${privacyUpdated}`}>
      {privacy.sections.map((section, i) => (
        <LeadParagraph key={i} lead={section.lead}>
          {section.body}
        </LeadParagraph>
      ))}
    </TextPage>
  );
}
