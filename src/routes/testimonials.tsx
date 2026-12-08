import { createFileRoute, Link } from "@tanstack/react-router";
import { Quote, Star } from "lucide-react";

import { DemoNote, PageHero } from "@/components/site/blocks";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { testimonials } from "@/data/content";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/testimonials")({
  head: () =>
    pageHead("Customer Testimonials", "What guests and brides say about their experience at DivaÉ."),
  component: TestimonialsPage,
});

function TestimonialsPage() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Customer Testimonials" title="Kind words from our guests">
        The greatest compliment is a guest who returns — and brings her sister.
      </PageHero>
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
        <DemoNote>Demo content — these are sample reviews, not real customer reviews.</DemoNote>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={(i % 3) * 80} className="h-full">
              <figure className="flex h-full flex-col border border-border bg-card p-8">
                <div className="flex items-center justify-between">
                  <Quote className="size-6 text-bronze" strokeWidth={1} />
                  <span className="flex gap-1" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((n) => (
                      <Star key={n} className="size-3.5 fill-gold text-gold" />
                    ))}
                  </span>
                </div>
                <blockquote className="mt-5 flex-1 font-display text-2xl leading-snug italic">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-border pt-4">
                  <p className="text-sm font-normal">{t.name}</p>
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{t.occasion}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <div className="mt-14 text-center">
          <Link to="/booking" className="btn-luxe">
            Book your visit
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}
