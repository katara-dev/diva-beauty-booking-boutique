import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHero } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { faqs } from "@/data/content";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/faq")({
  head: () =>
    pageHead("FAQ", "Answers to common questions about booking, bridal makeup, payments and policies at DivaÉ."),
  component: FaqPage,
});

function FaqPage() {
  return (
    <SiteLayout>
      <PageHero eyebrow="FAQ" title="Questions, answered">
        Everything you may wish to know before your visit.
      </PageHero>
      <div className="mx-auto max-w-3xl px-5 py-14 md:py-20">
        <Accordion type="single" collapsible>
          {faqs.map((item) => (
            <AccordionItem key={item.q} value={item.q}>
              <AccordionTrigger className="py-6 text-left font-display text-2xl font-normal hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="pb-6 text-base leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-14 border border-border bg-cream p-8 text-center">
          <h2 className="text-3xl">Still have a question?</h2>
          <p className="mt-2 text-muted-foreground">We are happy to help by phone or WhatsApp.</p>
          <Link to="/contact" className="btn-luxe mt-6">
            Contact us
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}
