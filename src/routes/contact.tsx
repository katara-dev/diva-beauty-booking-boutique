import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import { PageHero } from "@/components/site/blocks";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { business, whatsappLink } from "@/data/business";
import { formatTime } from "@/lib/booking";
import { pageHead } from "@/lib/seo";
import { useDb } from "@/lib/store";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead("Contact Us", "Visit, call or WhatsApp DivaÉ. Find our address, opening hours and contact details."),
  component: ContactPage,
});

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  message: z.string().trim().min(5, "Please write a short message").max(600),
});

function ContactPage() {
  const db = useDb();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [sent, setSent] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    const result = schema.safeParse({ name, message });
    if (!result.success) {
      const next: { name?: string; message?: string } = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "message") next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    window.open(
      whatsappLink(`Hello DivaÉ, this is ${result.data.name}. ${result.data.message}`),
      "_blank",
      "noopener",
    );
    setSent(true);
  }

  return (
    <SiteLayout>
      <PageHero eyebrow="Contact Us" title="We would love to welcome you">
        Call, message or visit the studio. For appointments, booking online is the quickest way.
      </PageHero>
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="text-3xl">The studio</h2>
          <p className="mt-2 text-xs text-muted-foreground">
            Placeholder business details shown for demonstration.
          </p>
          <ul className="mt-8 space-y-6">
            <li className="flex gap-4">
              <MapPin className="mt-1 size-5 shrink-0 text-bronze" strokeWidth={1.25} />
              <div>
                {business.addressLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <a
                  href={business.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block text-sm underline underline-offset-4 hover:text-bronze"
                >
                  Open in Maps
                </a>
              </div>
            </li>
            <li className="flex gap-4">
              <Phone className="mt-1 size-5 shrink-0 text-bronze" strokeWidth={1.25} />
              <a href={business.phoneHref} className="hover:text-bronze">
                {business.phoneDisplay}
              </a>
            </li>
            <li className="flex gap-4">
              <MessageCircle className="mt-1 size-5 shrink-0 text-bronze" strokeWidth={1.25} />
              <a
                href={whatsappLink("Hello DivaÉ, I would like to book an appointment.")}
                target="_blank"
                rel="noreferrer"
                className="hover:text-bronze"
              >
                Chat on WhatsApp
              </a>
            </li>
            <li className="flex gap-4">
              <Mail className="mt-1 size-5 shrink-0 text-bronze" strokeWidth={1.25} />
              <a href={`mailto:${business.email}`} className="hover:text-bronze">
                {business.email}
              </a>
            </li>
          </ul>

          <h2 className="mt-12 flex items-center gap-3 text-3xl">
            <Clock className="size-5 text-bronze" strokeWidth={1.25} /> Opening hours
          </h2>
          <dl className="mt-6 divide-y divide-border border-y border-border">
            {db.settings.hours.map((h, i) => (
              <div key={dayNames[i]} className="flex justify-between py-3 text-sm">
                <dt>{dayNames[i]}</dt>
                <dd className="text-muted-foreground">
                  {h.closed ? "Closed" : `${formatTime(h.open)} – ${formatTime(h.close)}`}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="border border-border bg-card p-7 md:p-10">
          <h2 className="text-3xl">Send us a message</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your message opens in WhatsApp, ready to send to the studio.
          </p>
          <form onSubmit={submit} noValidate className="mt-8 space-y-6">
            <div>
              <Label htmlFor="contact-name">Your name</Label>
              <Input
                id="contact-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                aria-invalid={Boolean(errors.name)}
                className="mt-2 h-12"
              />
              {errors.name ? <p className="mt-1.5 text-sm text-destructive">{errors.name}</p> : null}
            </div>
            <div>
              <Label htmlFor="contact-message">Message</Label>
              <Textarea
                id="contact-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={600}
                rows={5}
                aria-invalid={Boolean(errors.message)}
                className="mt-2"
              />
              {errors.message ? (
                <p className="mt-1.5 text-sm text-destructive">{errors.message}</p>
              ) : null}
            </div>
            <button type="submit" className="btn-luxe w-full">
              <MessageCircle className="size-4" strokeWidth={1.25} /> Send via WhatsApp
            </button>
            {sent ? (
              <p role="status" className="text-sm text-muted-foreground">
                WhatsApp has opened in a new tab with your message — press send there to reach us.
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </SiteLayout>
  );
}
