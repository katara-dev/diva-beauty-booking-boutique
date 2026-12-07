import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Mail, MapPin, Menu, MessageCircle, Phone, Youtube } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { business, whatsappLink } from "@/data/business";

const nav = [
  { to: "/services", label: "Services" },
  { to: "/packages", label: "Packages" },
  { to: "/bridal", label: "Bridal" },
  { to: "/gallery", label: "Gallery" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

const footerExplore = [
  ...nav,
  { to: "/testimonials", label: "Testimonials" },
  { to: "/faq", label: "FAQ" },
] as const;

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display text-3xl tracking-[0.18em] ${className}`}>
      DIVA<span className="text-gold">É</span>
    </span>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-10">
        <Link to="/" aria-label="DivaÉ home">
          <Wordmark />
        </Link>
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="link-underline pb-1 text-[0.72rem] font-normal uppercase tracking-[0.22em] text-foreground/80 hover:text-foreground"
              activeProps={{ className: "text-foreground bg-size-[100%_1px]" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/book" className="btn-luxe hidden min-h-10 px-5 sm:inline-flex">
            Book Appointment
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="inline-flex size-11 items-center justify-center lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" strokeWidth={1.25} />
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm bg-background p-8">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <Wordmark />
              <nav className="mt-10 flex flex-col" aria-label="Mobile">
                {[{ to: "/", label: "Home" } as const, ...footerExplore].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="border-b border-border py-4 font-display text-2xl"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <Link to="/book" onClick={() => setOpen(false)} className="btn-luxe mt-8 w-full">
                Book Appointment
              </Link>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-espresso text-background">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 md:px-10 lg:grid-cols-4 lg:py-20">
        <div>
          <Wordmark />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-background/70">
            A premium beauty parlour, makeup studio and salon devoted to considered, quietly
            glamorous beauty.
          </p>
          <div className="mt-6 flex gap-4">
            {[
              { href: business.social.instagram, label: "Instagram", Icon: Instagram },
              { href: business.social.facebook, label: "Facebook", Icon: Facebook },
              { href: business.social.youtube, label: "YouTube", Icon: Youtube },
            ].map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex size-10 items-center justify-center border border-background/25 transition-colors hover:border-gold hover:text-gold"
              >
                <Icon className="size-4" strokeWidth={1.25} />
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="eyebrow">Explore</p>
          <ul className="mt-5 space-y-3 text-sm text-background/75">
            {footerExplore.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition-colors hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Visit</p>
          <ul className="mt-5 space-y-4 text-sm text-background/75">
            <li>
              <a
                href={business.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex gap-3 transition-colors hover:text-gold"
              >
                <MapPin className="mt-0.5 size-4 shrink-0" strokeWidth={1.25} />
                <span>
                  {business.addressLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              </a>
            </li>
            <li>
              <a href={business.phoneHref} className="flex gap-3 transition-colors hover:text-gold">
                <Phone className="mt-0.5 size-4 shrink-0" strokeWidth={1.25} />
                {business.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={whatsappLink("Hello DivaÉ, I would like to know more about your services.")}
                target="_blank"
                rel="noreferrer"
                className="flex gap-3 transition-colors hover:text-gold"
              >
                <MessageCircle className="mt-0.5 size-4 shrink-0" strokeWidth={1.25} />
                WhatsApp us
              </a>
            </li>
            <li>
              <a
                href={`mailto:${business.email}`}
                className="flex gap-3 transition-colors hover:text-gold"
              >
                <Mail className="mt-0.5 size-4 shrink-0" strokeWidth={1.25} />
                {business.email}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Reserve</p>
          <p className="mt-5 text-sm leading-relaxed text-background/75">
            Choose your services, your artist and your time — in a few unhurried steps.
          </p>
          <Link
            to="/book"
            className="btn-luxe mt-6 border-gold bg-gold text-espresso hover:border-background hover:bg-background"
          >
            Book Appointment
          </Link>
        </div>
      </div>
      <div className="border-t border-background/15">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-background/55 md:flex-row md:items-center md:justify-between md:px-10">
          <p>© 2026 DivaÉ. Demo website — prices, contact details and reviews are sample content.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-gold">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-gold">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
