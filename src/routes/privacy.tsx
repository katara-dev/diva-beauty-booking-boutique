import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Privacy Policy", "How DivaÉ collects, uses and protects your personal information."),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Legal" title="Privacy Policy">
        Sample policy text for demonstration — please replace with reviewed legal wording.
      </PageHero>
      <div className="mx-auto max-w-3xl space-y-10 px-5 py-14 md:py-20">
        <section>
          <h2 className="text-2xl md:text-3xl">Information we collect</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">When you book an appointment or contact us, we collect your name, phone number, email address and any notes you choose to share about your booking.</p>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">How we use it</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">We use your details to confirm and manage appointments, respond to enquiries and, with your consent, share occasional offers. We do not sell your information.</p>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">Demo website notice</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">This website is currently a demonstration. Bookings you make are stored only in your own browser and are not sent to DivaÉ or to any payment provider.</p>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">Payments</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">When online payments are introduced, card and UPI details will be handled by a licensed payment gateway and will not be stored by DivaÉ.</p>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">Your choices</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">You may ask us to update or delete your details at any time by contacting the studio.</p>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">Contact</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">Questions about this policy can be sent to the studio using the details on our Contact page.</p>
        </section>
      </div>
    </SiteLayout>
  );
}
