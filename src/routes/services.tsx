import { createFileRoute, Link } from "@tanstack/react-router";

import { DemoNote, PageHero, ServiceCard } from "@/components/site/blocks";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { images } from "@/data/images";
import { pageHead } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/services")({
  head: () =>
    pageHead(
      "Services & Pricing",
      "The full DivaÉ menu: haircuts, colour, facials, waxing, nails, party, engagement and bridal makeup, with prices in INR and online booking.",
    ),
  component: ServicesPage,
});

function ServicesPage() {
  const db = useDb();
  const groups = db.categories
    .map((category) => ({
      category,
      services: db.services.filter((s) => s.categoryId === category.id && s.enabled),
    }))
    .filter((g) => g.services.length > 0);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Services & Pricing"
        title="The DivaÉ menu"
        image={images.makeup}
        imageAlt="Makeup artist applying rose-gold eyeshadow"
      >
        Every service begins with a consultation and ends with a finish you will love. Choose one
        treatment or compose your own afternoon.
      </PageHero>

      <div className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur-md md:top-20">
        <nav
          aria-label="Service categories"
          className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-5 py-4 md:px-10"
        >
          {groups.map((g) => (
            <a
              key={g.category.id}
              href={`#${g.category.id}`}
              className="shrink-0 text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-bronze"
            >
              {g.category.name}
            </a>
          ))}
        </nav>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-12 md:px-10">
        <DemoNote>Demo content — all prices are sample prices in INR and can be edited from the admin dashboard.</DemoNote>

        {groups.length === 0 ? (
          <div className="py-24 text-center">
            <h2 className="text-3xl">Our menu is being updated</h2>
            <p className="mt-3 text-muted-foreground">Please check back shortly or contact us.</p>
            <Link to="/contact" className="btn-luxe mt-8">
              Contact us
            </Link>
          </div>
        ) : (
          groups.map((g, index) => (
            <section key={g.category.id} id={g.category.id} className="scroll-mt-36 py-12 md:py-16">
              <Reveal>
                <div className="grid gap-2 border-b border-border pb-6 md:grid-cols-[auto_1fr] md:items-end md:gap-8">
                  <p className="font-display text-5xl text-bronze/70">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <div>
                    <h2 className="text-3xl md:text-4xl">{g.category.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{g.category.blurb}</p>
                  </div>
                </div>
              </Reveal>
              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {g.services.map((service, i) => (
                  <Reveal key={service.id} delay={(i % 3) * 80} className="h-full">
                    <ServiceCard service={service} />
                  </Reveal>
                ))}
              </div>
            </section>
          ))
        )}

        <div className="border-t border-border py-14 text-center">
          <h2 className="text-3xl md:text-4xl">Looking for better value?</h2>
          <p className="mt-3 text-muted-foreground">Our curated packages combine favourites at a gentler price.</p>
          <Link to="/packages" className="btn-luxe mt-8">
            View packages
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}
