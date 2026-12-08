import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHero, SectionHeading } from "@/components/site/blocks";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { brand, images } from "@/data/images";
import { pageHead } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About DivaÉ",
      "The story, philosophy and artists behind DivaÉ — a premium beauty parlour, makeup studio and salon.",
    ),
  component: AboutPage,
});

const values = [
  ["Artistry first", "Every artist at DivaÉ trains continuously in technique, colour theory and skin science."],
  ["Honest advice", "We recommend only what suits you — your features, your skin and your day."],
  ["Immaculate hygiene", "Sterilised tools, single-use applicators and freshly laundered linen, always."],
  ["Unhurried time", "Appointments are spaced generously, so nothing about your visit feels rushed."],
] as const;

function AboutPage() {
  const db = useDb();
  const team = db.staff.filter((p) => p.active);
  return (
    <SiteLayout>
      <PageHero
        eyebrow="About DivaÉ"
        title="Beauty, practised as a craft"
        image={images.salon}
        imageAlt="The DivaÉ studio interior"
      >
        DivaÉ is a beauty parlour, makeup studio and salon for those who value quiet luxury:
        exceptional technique, a calm room and people who remember how you like your tea.
      </PageHero>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:px-10 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <SectionHeading eyebrow="Our Story" title="Founded on a feeling" align="left">
            We opened DivaÉ to offer something we could not find: a salon with the polish of an
            international beauty house and the warmth of a neighbourhood studio. Today our team of
            specialists looks after everything from weekly blow-dries to once-in-a-lifetime bridal
            mornings — with the same care for both.
          </SectionHeading>
          <Link to="/services" className="btn-luxe mt-10">
            Explore services
          </Link>
        </Reveal>
        <Reveal delay={120}>
          <img
            src={images.hair}
            alt="Stylist finishing long glossy waves"
            loading="lazy"
            width={1152}
            height={1440}
            className="aspect-[4/5] w-full object-cover shadow-soft"
          />
        </Reveal>
      </section>

      <section className="bg-espresso text-background">
        <div className="mx-auto grid max-w-7xl items-center lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <img
              src={brand.logoWall}
              alt="The illuminated gold DivaÉ logo — Beauty, Bridal, Wellness — on the studio wall"
              loading="lazy"
              width={1774}
              height={887}
              className="aspect-[2/1] w-full object-cover"
            />
          </Reveal>
          <Reveal delay={120} className="px-5 py-14 md:px-10 lg:px-14">
            <p className="eyebrow">Our Mark</p>
            <h2 className="mt-4 text-4xl leading-[1.1]">A name, lit in gold</h2>
            <div className="gold-rule mt-6" />
            <p className="mt-6 text-sm leading-relaxed text-background/75">
              The DivaÉ emblem holds a woman's profile within the letter D — a quiet promise that
              every guest is at the centre of our work. Beneath it sit the three things we do:
              beauty, bridal and wellness.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <SectionHeading eyebrow="Our Philosophy" title="What we hold to" />
          <div className="mt-14 grid gap-px bg-border md:grid-cols-2 lg:grid-cols-4">
            {values.map(([title, text], i) => (
              <div key={title} className="bg-cream p-8">
                <p className="font-display text-4xl text-bronze/70">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-4 text-2xl">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 md:px-10">
        <SectionHeading eyebrow="The Artists" title="Meet the team">
          Sample team profiles shown for demonstration.
        </SectionHeading>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((person) => (
            <article key={person.id} className="border border-border bg-card p-8">
              <div className="flex size-14 items-center justify-center bg-accent font-display text-2xl">
                {person.name.charAt(0)}
              </div>
              <h3 className="mt-5 text-2xl">{person.name}</h3>
              <p className="eyebrow mt-2">{person.role}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{person.bio}</p>
            </article>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
