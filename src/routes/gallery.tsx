import { createFileRoute } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { Instagram } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { PageHero } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { business } from "@/data/business";
import { gallery, type GalleryImage } from "@/data/images";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

const searchSchema = z.object({ tag: fallback(z.string(), "All").default("All") });

export const Route = createFileRoute("/gallery")({
  validateSearch: zodValidator(searchSchema),
  head: () =>
    pageHead(
      "Gallery",
      "A look inside DivaÉ: bridal looks, makeup, hair, skin and nail artistry from our studio.",
    ),
  component: GalleryPage,
});

const tags = ["All", "Bridal", "Makeup", "Hair", "Skin", "Nails", "Studio"];

function GalleryPage() {
  const { tag } = Route.useSearch();
  const navigate = Route.useNavigate();
  const active = tags.includes(tag) ? tag : "All";
  const [open, setOpen] = useState<GalleryImage | null>(null);
  const shown = gallery.filter((g) => active === "All" || g.tag === active);

  return (
    <SiteLayout>
      <PageHero eyebrow="Gallery" title="Moments from the studio">
        A glimpse of the work we love. Sample imagery shown for demonstration.
      </PageHero>
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter gallery">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={active === t}
              onClick={() => navigate({ to: ".", search: { tag: t }, resetScroll: false })}
              className={cn(
                "border px-4 py-2 text-[0.7rem] uppercase tracking-[0.2em] transition-colors",
                active === t
                  ? "border-espresso bg-espresso text-background"
                  : "border-border text-muted-foreground hover:border-gold hover:text-foreground",
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-10 columns-2 gap-3 md:columns-3 md:gap-4">
          {shown.map((img) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setOpen(img)}
              aria-label={`View image: ${img.alt}`}
              className="group relative mb-3 block w-full overflow-hidden md:mb-4"
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                width={800}
                height={img.shape === "portrait" ? 1000 : img.shape === "wide" ? 533 : 800}
                className={cn(
                  "w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105",
                  img.shape === "portrait" ? "aspect-[4/5]" : img.shape === "wide" ? "aspect-[3/2]" : "aspect-square",
                )}
              />
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-espresso/70 to-transparent p-4 text-left text-[0.65rem] uppercase tracking-[0.22em] text-background opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                {img.tag}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-12 text-center">
          <a href={business.social.instagram} target="_blank" rel="noreferrer" className="btn-luxe-outline">
            <Instagram className="size-4" strokeWidth={1.25} /> Follow on Instagram
          </a>
        </div>
      </div>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-3xl border-0 bg-background p-3">
          <DialogTitle className="sr-only">{open?.tag ?? "Gallery image"}</DialogTitle>
          <DialogDescription className="sr-only">{open?.alt ?? ""}</DialogDescription>
          {open ? (
            <img src={open.src} alt={open.alt} className="max-h-[80vh] w-full object-contain" />
          ) : null}
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
}
