import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => pageHead("Terms & Conditions", "The terms that apply to appointments, payments and services at DivaÉ."),
  component: TermsPage,
});

function TermsPage() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Legal" title="Terms &amp; Conditions">
        Sample policy text for demonstration — please replace with reviewed legal wording.
      </PageHero>
      <div className="mx-auto max-w-3xl space-y-10 px-5 py-14 md:py-20">
        <section>
          <h2 className="text-2xl md:text-3xl">Appointments</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">Appointments are confirmed on receipt of the advance booking fee. Please arrive ten minutes before your slot; late arrival may shorten your service.</p>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">Advance booking fee</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">The advance is adjusted against your final bill. The remaining balance is payable at the studio after your service.</p>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">Cancellations and rescheduling</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">You may cancel or reschedule up to 24 hours before your appointment. Later cancellations may forfeit the advance.</p>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">Pricing</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">Prices shown on this demo website are sample prices and may vary with hair length, product selection and customisation.</p>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">Bridal bookings</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">Bridal dates are reserved against a separate booking amount and are subject to a written bridal agreement.</p>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">Demo website notice</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">This website is a demonstration. No real payments are taken and no booking made here is a confirmed appointment.</p>
        </section>
      </div>
    </SiteLayout>
  );
}
