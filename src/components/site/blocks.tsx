import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clock } from "lucide-react";
import type { ReactNode } from "react";

import { packageTypeLabels } from "@/data/seed";
import { formatDuration, formatINR, packageSavings } from "@/lib/booking";
import type { Db, Package, Service } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  children,
  align = "center",
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "mx-auto text-center" : "", "max-w-2xl", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 text-4xl leading-[1.1] md:text-5xl">{title}</h2>
      <div className={cn("gold-rule mt-6", align === "center" && "mx-auto")} />
      {children ? (
        <p className="mt-6 text-base leading-relaxed text-muted-foreground">{children}</p>
      ) : null}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  children,
  image,
  imageAlt = "",
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  image?: string;
  imageAlt?: string;
}) {
  return (
    <section className="border-b border-border bg-cream">
      <div
        className={cn(
          "mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 md:px-10 md:py-20",
          image && "lg:grid-cols-[1.2fr_1fr]",
        )}
      >
        <div className="animate-fade-up max-w-2xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-5 text-5xl leading-[1.05] md:text-6xl">{title}</h1>
          <div className="gold-rule mt-7" />
          {children ? (
            <p className="mt-7 text-base leading-relaxed text-muted-foreground md:text-lg">
              {children}
            </p>
          ) : null}
        </div>
        {image ? (
          <img
            src={image}
            alt={imageAlt}
            fetchPriority="high"
            width={1152}
            height={1440}
            className="aspect-[4/3] w-full object-cover shadow-soft lg:aspect-[5/4]"
          />
        ) : null}
      </div>
    </section>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <p className="border border-dashed border-gold/60 bg-card px-4 py-3 text-center text-xs tracking-wide text-muted-foreground">
      {children}
    </p>
  );
}

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="group flex h-full flex-col border border-border bg-card p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold hover:shadow-soft md:p-7">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4">
        <h3 className="min-w-0 text-2xl leading-tight">{service.name}</h3>
        <p className="shrink-0 font-display text-2xl text-bronze">{formatINR(service.price)}</p>
      </div>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
        {service.description}
      </p>
      <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
        <span className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
          <Clock className="size-3.5" strokeWidth={1.25} />
          {formatDuration(service.duration)}
        </span>
        <Link
          to="/booking"
          search={{ service: service.id }}
          aria-label={`Book ${service.name}`}
          className="flex items-center gap-2 text-xs font-normal uppercase tracking-[0.22em] transition-colors group-hover:text-bronze"
        >
          Book Now
          <ArrowRight className="size-3.5 transition-transform duration-500 group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}

export function PackageCard({
  pkg,
  db,
  tone = "light",
}: {
  pkg: Package;
  db: Pick<Db, "services">;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  const savings = packageSavings(pkg);
  const included = pkg.serviceIds
    .map((id) => db.services.find((s) => s.id === id))
    .filter((s): s is Service => Boolean(s));
  return (
    <article
      className={cn(
        "flex h-full flex-col border p-7 transition-all duration-500 hover:-translate-y-1 md:p-8",
        dark
          ? "border-background/20 bg-background/5 hover:border-gold"
          : "border-border bg-card hover:border-gold hover:shadow-soft",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="eyebrow">{packageTypeLabels[pkg.type]}</p>
        {savings > 0 ? (
          <span className="bg-blush px-3 py-1 text-[0.65rem] font-normal uppercase tracking-[0.18em] text-espresso">
            Save {formatINR(savings)}
          </span>
        ) : null}
      </div>
      <h3 className="mt-5 text-3xl leading-tight">{pkg.name}</h3>
      <p className={cn("mt-3 text-sm leading-relaxed", dark ? "text-background/70" : "text-muted-foreground")}>
        {pkg.description}
      </p>
      <ul className="mt-6 flex-1 space-y-2.5 text-sm">
        {included.map((s) => (
          <li key={s.id} className="flex gap-3">
            <Check className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.5} />
            <span>{s.name}</span>
          </li>
        ))}
      </ul>
      <div
        className={cn(
          "mt-7 flex items-end justify-between gap-4 border-t pt-5",
          dark ? "border-background/20" : "border-border",
        )}
      >
        <div>
          {savings > 0 ? (
            <p className={cn("text-sm line-through", dark ? "text-background/50" : "text-muted-foreground")}>
              {formatINR(pkg.originalPrice)}
            </p>
          ) : null}
          <p className={cn("font-display text-4xl leading-none", dark ? "text-gold" : "text-bronze")}>{formatINR(pkg.price)}</p>
        </div>
        <Link
          to="/booking"
          search={{ package: pkg.id }}
          aria-label={`Book ${pkg.name}`}
          className={cn(
            "btn-luxe min-h-10 px-5",
            dark && "border-gold bg-gold text-espresso hover:border-background hover:bg-background",
          )}
        >
          Book Package
        </Link>
      </div>
    </article>
  );
}
