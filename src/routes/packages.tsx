import { createFileRoute } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";

import { DemoNote, PackageCard, PageHero } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { packageTypeLabels } from "@/data/seed";
import { images } from "@/data/images";
import { pageHead } from "@/lib/seo";
import { useDb } from "@/lib/store";
import type { PackageType } from "@/lib/types";
import { cn } from "@/lib/utils";

const searchSchema = z.object({ type: fallback(z.string(), "all").default("all") });

export const Route = createFileRoute("/packages")({
  validateSearch: zodValidator(searchSchema),
  head: () =>
    pageHead(
      "Packages & Combo Offers",
      "DivaÉ beauty packages: service combos, hair and skin rituals, party, engagement, pre-bridal and premium bridal packages with clear savings.",
    ),
  component: PackagesPage,
});

function PackagesPage() {
  const db = useDb();
  const { type } = Route.useSearch();
  const navigate = Route.useNavigate();
  const types = (Object.keys(packageTypeLabels) as PackageType[]).filter((t) =>
    db.packages.some((p) => p.type === t),
  );
  const active = types.includes(type as PackageType) ? type : "all";
  const shown = db.packages.filter((p) => active === "all" || p.type === active);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Packages & Combo Offers"
        title="Curated rituals, considered savings"
        image={images.engagement}
        imageAlt="Engagement look with romantic waves and soft glam makeup"
      >
        From a simple mani-pedi duo to a complete bridal experience — each package gathers our
        favourite services at a gentler price.
      </PageHero>
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter packages">
          {["all", ...types].map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={active === t}
              onClick={() => navigate({ to: ".", search: { type: t }, resetScroll: false })}
              className={cn(
                "border px-4 py-2 text-[0.7rem] uppercase tracking-[0.2em] transition-colors",
                active === t
                  ? "border-espresso bg-espresso text-background"
                  : "border-border text-muted-foreground hover:border-gold hover:text-foreground",
              )}
            >
              {t === "all" ? "All" : packageTypeLabels[t as PackageType]}
            </button>
          ))}
        </div>
        <div className="mt-8">
          <DemoNote>Demo content — package prices are sample prices in INR.</DemoNote>
        </div>
        {shown.length === 0 ? (
          <p className="py-24 text-center text-muted-foreground">
            No packages are available right now. Please check back soon.
          </p>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} db={db} />
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
