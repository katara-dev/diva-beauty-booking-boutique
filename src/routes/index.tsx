import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Instagram, Quote } from "lucide-react";

import { PackageCard, SectionHeading, ServiceCard } from "@/components/site/blocks";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { business } from "@/data/business";
import { testimonials } from "@/data/content";
import { gallery, images } from "@/data/images";
import { useDb } from "@/lib/store";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DivaÉ — Luxury Beauty, Makeup & Bridal Studio" },
      {
        name: "description",
        content:
          "DivaÉ is a premium beauty parlour, makeup studio and salon. Signature hair, skin, nails and bridal artistry — book your appointment online.",
      },
      { property: "og:title", content: "DivaÉ — Luxury Beauty, Makeup & Bridal Studio" },
      {
        property: "og:description",
        content: "Signature hair, skin, nails and bridal artistry. Book your appointment online.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const disciplines = [
  { title: "Hair", text: "Cuts, colour & care", image: images.hair, anchor: "hair-cut" },
  { title: "Skin", text: "Facials & rituals", image: images.skin, anchor: "facials" },
  { title: "Nails", text: "Art & extensions", image: images.nails, anchor: "nails" },
  { title: "Makeup", text: "Party to bridal", image: images.makeup, anchor: "party" },
] as const;

function Index() {
  const db = useDb();
  const featuredServices = db.services.filter((s) => s.enabled && s.featured).slice(0, 6);
  const featuredPackages = db.packages.filter((p) => p.featured).slice(0, 3);

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-cream">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          <div className="animate-fade-up order-2 flex flex-col justify-center px-5 py-14 md:px-10 lg:order-1 lg:py-24 lg:pr-16">
            <p className="eyebrow">Beauty Parlour · Makeup Studio · Salon</p>
            <h1 className="mt-6 text-[3.4rem] leading-[0.98] sm:text-7xl xl:text-[5.5rem]">
              The art of <em className="font-light text-gold">quiet</em> glamour.
            </h1>
            <div className="gold-rule mt-8" />
            <p className="mt-8 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
              At DivaÉ, beauty is unhurried and deeply personal. From a precise cut to the makeup
              you will wear on your wedding day, every detail is shaped around you.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link to="/book" className="btn-luxe">
                Book Appointment
              </Link>
              <Link to="/services" className="btn-luxe-outline">
                Explore Services
              </Link>
            </div>
          </div>
          <div className="relative order-1 lg:order-2">
            <img
              src={images.hero}
              alt="Editorial portrait of a woman with luminous, sculpted makeup and a sleek low bun"
              fetchPriority="high"
              width={1104}
              height={1472}
              className="aspect-[4/5] w-full object-cover object-top lg:absolute lg:inset-0 lg:aspect-auto lg:h-full"
            />
            <div className="absolute bottom-5 left-5 hidden border border-background/60 bg-background/85 px-6 py-4 backdrop-blur-sm md:block">
              <p className="eyebrow">Now booking</p>
              <p className="mt-1 font-display text-xl">Bridal season 2026–27</p>
            </div>
          </div>
        </div>
      </section>

      {/* Ribbon */}
      <div className="border-y border-border bg-background py-5">
        <p className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-8 gap-y-2 px-5 font-display text-lg italic text-muted-foreground md:text-xl">
          {["Hair", "Skin", "Nails", "Makeup", "Bridal", "Pre-Bridal"].map((word, i) => (
            <span key={word} className="flex items-center gap-8">
              {i > 0 ? <span className="hidden text-gold sm:inline">✦</span> : null}
              {word}
            </span>
          ))}
        </p>
      </div>

      {/* Introduction */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:px-10 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <Reveal className="relative">
          <img
            src={images.salon}
            alt="The DivaÉ studio with arched brass mirrors and cream chairs"
            loading="lazy"
            width={1536}
            height={1024}
            className="aspect-[4/3] w-full object-cover shadow-soft"
          />
          <img
            src={images.flatlay}
            alt="Gold-handled makeup brushes on ivory linen"
            loading="lazy"
            width={1024}
            height={1024}
            className="absolute -bottom-8 -right-2 hidden aspect-square w-40 border-8 border-background object-cover sm:block lg:-right-8 lg:w-52"
          />
        </Reveal>
        <Reveal delay={120}>
          <SectionHeading eyebrow="The House of DivaÉ" title="A studio where beauty is a ritual" align="left">
            DivaÉ began with a simple belief: that the finest beauty work is calm, precise and
            personal. Our artists pair couture-level technique with the gentlest hospitality, in a
            space designed to slow the day down.
          </SectionHeading>
          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-border pt-8">
            {[
              ["Artistry", "Senior artists only"],
              ["Hygiene", "Single-use & sterilised"],
              ["Privacy", "Private bridal suite"],
            ].map(([term, detail]) => (
              <div key={term}>
                <dt className="font-display text-2xl">{term}</dt>
                <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
          <Link
            to="/about"
            className="link-underline mt-10 inline-flex items-center gap-3 pb-1 text-xs uppercase tracking-[0.24em]"
          >
            Our story <ArrowRight className="size-3.5" />
          </Link>
        </Reveal>
      </section>

      {/* Disciplines */}
      <section className="bg-cream py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <SectionHeading eyebrow="The Menu" title="Four disciplines, one standard" />
          <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {disciplines.map((d, i) => (
              <Reveal key={d.title} delay={i * 90}>
                <Link to="/services" hash={d.anchor} className="group relative block overflow-hidden">
                  <img
                    src={d.image}
                    alt={`${d.title} services at DivaÉ`}
                    loading="lazy"
                    width={1152}
                    height={1440}
                    className="aspect-[3/4] w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-espresso/75 via-espresso/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-background">
                    <h3 className="text-3xl">{d.title}</h3>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-background/80">
                      {d.text}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured services */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-10 lg:py-28">
        <SectionHeading eyebrow="Signature Services" title="Most loved at DivaÉ">
          A selection of the treatments our guests return for. Sample prices in INR.
        </SectionHeading>
        {featuredServices.length === 0 ? (
          <p className="mt-12 text-center text-muted-foreground">
            Our featured services are being refreshed. Please see the full menu.
          </p>
        ) : (
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, i) => (
              <Reveal key={service.id} delay={(i % 3) * 90} className="h-full">
                <ServiceCard service={service} />
              </Reveal>
            ))}
          </div>
        )}
        <div className="mt-12 text-center">
          <Link to="/services" className="btn-luxe-outline">
            View the full menu
          </Link>
        </div>
      </section>

      {/* Packages */}
      <section className="bg-espresso py-20 text-background lg:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Exclusive Packages</p>
            <h2 className="mt-4 text-4xl leading-[1.1] md:text-5xl">Curated, and kinder on price</h2>
            <div className="gold-rule mx-auto mt-6" />
          </div>
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {featuredPackages.map((pkg, i) => (
              <Reveal key={pkg.id} delay={i * 90} className="h-full">
                <PackageCard pkg={pkg} db={db} tone="dark" />
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link
              to="/packages"
              className="btn-luxe-outline border-background/50 text-background hover:border-gold hover:bg-gold hover:text-espresso"
            >
              All packages &amp; offers
            </Link>
          </div>
        </div>
      </section>

      {/* Bridal */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:px-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:py-28">
        <Reveal>
          <SectionHeading eyebrow="The Bridal Atelier" title={<>For the day you will remember <em className="text-gold">always</em></>} align="left">
            Bridal makeup at DivaÉ begins with a private consultation and trial, and ends with a
            look that feels unmistakably yours — luminous in person, flawless on camera, and
            composed from the first ritual to the last photograph.
          </SectionHeading>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link to="/bridal" className="btn-luxe">
              The bridal showcase
            </Link>
            <Link to="/book" search={{ package: "maharani" }} className="btn-luxe-outline">
              Reserve your date
            </Link>
          </div>
        </Reveal>
        <Reveal delay={120} className="grid grid-cols-2 gap-4">
          <img
            src={images.bridal}
            alt="Bride in an ivory and blush lehenga with soft-glam makeup"
            loading="lazy"
            width={1104}
            height={1472}
            className="aspect-[3/4] w-full object-cover"
          />
          <img
            src={images.draping}
            alt="Stylist pinning an embroidered dupatta over a floral bun"
            loading="lazy"
            width={1152}
            height={1440}
            className="mt-10 aspect-[3/4] w-full object-cover"
          />
        </Reveal>
      </section>

      {/* Testimonials */}
      <section className="bg-accent/50 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <SectionHeading eyebrow="Kind Words" title="From our guests" />
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {testimonials.slice(0, 3).map((t, i) => (
              <Reveal key={t.name} delay={i * 90} className="h-full">
                <figure className="flex h-full flex-col bg-background p-8">
                  <Quote className="size-6 text-gold" strokeWidth={1} />
                  <blockquote className="mt-5 flex-1 font-display text-2xl leading-snug italic">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-6 border-t border-border pt-4">
                    <p className="text-sm font-normal">{t.name}</p>
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      {t.occasion}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-center text-xs text-muted-foreground">
            Sample reviews shown for demonstration.{" "}
            <Link to="/testimonials" className="underline underline-offset-4 hover:text-gold">
              Read more
            </Link>
          </p>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-10 lg:py-28">
        <SectionHeading eyebrow="@divae" title="Moments from the studio" />
        <div className="mt-14 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
          {gallery.slice(0, 6).map((img) => (
            <Link key={img.src} to="/gallery" className="group relative block overflow-hidden">
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                width={600}
                height={600}
                className="aspect-square w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-espresso/0 text-background opacity-0 transition-all duration-500 group-hover:bg-espresso/45 group-hover:opacity-100">
                <Instagram className="size-6" strokeWidth={1.25} />
              </span>
            </Link>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link to="/gallery" className="btn-luxe-outline">
            View gallery
          </Link>
          <a href={business.social.instagram} target="_blank" rel="noreferrer" className="btn-luxe-outline">
            <Instagram className="size-4" strokeWidth={1.25} /> Follow on Instagram
          </a>
        </div>
      </section>

      {/* Closing call */}
      <section className="border-t border-border bg-cream px-5 py-20 text-center lg:py-24">
        <p className="eyebrow">Your appointment awaits</p>
        <h2 className="mx-auto mt-5 max-w-2xl text-4xl leading-tight md:text-5xl">
          Reserve an hour that is entirely your own
        </h2>
        <Link to="/book" className="btn-luxe mt-10">
          Book Appointment
        </Link>
      </section>
    </SiteLayout>
  );
}
