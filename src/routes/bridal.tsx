import { createFileRoute, Link } from "@tanstack/react-router";

import { PackageCard, PageHero, SectionHeading, ServiceCard } from "@/components/site/blocks";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { images } from "@/data/images";
import { pageHead } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/bridal")({
  head: () =>
    pageHead(
      "Bridal Makeup Showcase",
      "Signature bridal makeup by DivaÉ: HD and airbrush bridal looks, trials, pre-bridal rituals and complete bridal packages.",
    ),
  component: BridalPage,
});

const journey = [
  ["Consultation", "We talk through your outfits, jewellery, venue light and the feeling you want."],
  ["The trial", "A full trial look four to six weeks ahead, refined until it is exactly right."],
  ["Pre-bridal care", "A skin, hair and body programme timed to peak on your wedding day."],
  ["The day itself", "Your artist, your suite and a calm morning — with touch-ups to carry you through."],
] as const;

function BridalPage() {
  const db = useDb();
  const bridalServices = db.services.filter(
    (s) => s.enabled && ["bridal", "pre-bridal", "engagement"].includes(s.categoryId),
  );
  const bridalPackages = db.packages.filter((p) =>
    ["bridal", "pre-bridal", "engagement"].includes(p.type),
  );
  return (
    <SiteLayout>
      <PageHero
        eyebrow="The Bridal Atelier"
        title={<>Bridal artistry, made to be <em className="text-bronze">remembered</em></>}
        image={images.bridal}
        imageAlt="Bride in blush and ivory with soft-glam bridal makeup"
      >
        Luminous in person and flawless on camera. Our bridal looks are designed around you — never
        a template — and built to last from the first ritual to the final farewell.
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-20 md:px-10">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {[
            { src: images.bridalDetail, alt: "Bridal profile with a fine gold nose ring", cls: "aspect-square" },
            { src: images.draping, alt: "Stylist pinning an embroidered dupatta", cls: "aspect-square md:aspect-[3/4] md:row-span-2 md:h-full" },
            { src: images.engagement, alt: "Engagement look with romantic waves", cls: "aspect-square md:aspect-[3/4] md:row-span-2 md:h-full" },
            { src: images.makeup, alt: "Artist applying rose-gold eyeshadow", cls: "aspect-square" },
            { src: images.nails, alt: "Bridal manicure with a gold ring", cls: "aspect-square" },
            { src: images.flatlay, alt: "Gold-handled brushes and a blush rose", cls: "aspect-square" },
          ].map((img, i) => (
            <Reveal key={img.src} delay={i * 60} className={img.cls.includes("row-span-2") ? "md:row-span-2" : ""}>
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                width={1024}
                height={1024}
                className={`w-full object-cover ${img.cls}`}
              />
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">Sample imagery shown for demonstration.</p>
      </section>

      <section className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <SectionHeading eyebrow="The Journey" title="From first hello to final look" />
          <ol className="mt-14 grid gap-px bg-border md:grid-cols-2 lg:grid-cols-4">
            {journey.map(([title, text], i) => (
              <li key={title} className="bg-cream p-8">
                <p className="font-display text-4xl text-bronze/70">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-4 text-2xl">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {bridalPackages.length > 0 ? (
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-10">
          <SectionHeading eyebrow="Bridal Packages" title="Complete experiences" />
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {bridalPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} db={db} />
            ))}
          </div>
        </section>
      ) : null}

      {bridalServices.length > 0 ? (
        <section className="mx-auto max-w-7xl px-5 pb-20 md:px-10">
          <SectionHeading eyebrow="À la carte" title="Bridal & engagement services" />
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {bridalServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="bg-espresso px-5 py-20 text-center text-background">
        <p className="eyebrow">Limited dates each season</p>
        <h2 className="mx-auto mt-5 max-w-2xl text-4xl leading-tight md:text-5xl">Begin with a bridal trial</h2>
        <Link
          to="/booking"
          search={{ service: "bridal-trial" }}
          className="btn-luxe mt-10 border-gold bg-gold text-espresso hover:border-background hover:bg-background"
        >
          Book a bridal trial
        </Link>
      </section>
    </SiteLayout>
  );
}
