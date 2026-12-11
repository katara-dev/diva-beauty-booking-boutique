import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  MessageCircle,
  Smartphone,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { whatsappLink } from "@/data/business";
import { packageTypeLabels } from "@/data/seed";
import {
  computeAdvance,
  eligibleStaff,
  findOffer,
  formatDate,
  formatDuration,
  formatINR,
  formatTime,
  generateSlots,
  isDateBookable,
  offerDiscount,
  packageDuration,
  packageSavings,
  parseISODate,
  toISODate,
} from "@/lib/booking";
import { profileQuery, saveBookingToAccount, saveProfile } from "@/lib/customer";
import { useSession } from "@/lib/session";
import { newBookingId, updateDb, useDb } from "@/lib/store";
import type { Appointment, BookingItem, Offer } from "@/lib/types";
import { cn } from "@/lib/utils";

const steps = ["Services", "Professional", "Date", "Time", "Details", "Summary", "Payment"] as const;

const customerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().trim().email("Enter a valid email address").max(120),
  notes: z.string().trim().max(400, "Notes must be under 400 characters"),
});

type Customer = z.infer<typeof customerSchema>;

const paymentMethods = [
  { id: "UPI", label: "UPI", hint: "Google Pay, PhonePe, Paytm", Icon: Smartphone },
  { id: "Card", label: "Credit / Debit Card", hint: "Visa, Mastercard, RuPay", Icon: CreditCard },
  { id: "Net Banking", label: "Net Banking", hint: "All major banks", Icon: Building2 },
  { id: "Wallet", label: "Wallet", hint: "Popular wallets", Icon: Wallet },
] as const;

function SelectRow({
  selected,
  onClick,
  title,
  subtitle,
  right,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  subtitle?: string;
  right?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label ?? title}
      onClick={onClick}
      className={cn(
        "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border p-4 text-left transition-colors",
        selected ? "border-gold bg-accent/50" : "border-border bg-card hover:border-gold/70",
      )}
    >
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center border",
          selected ? "border-espresso bg-espresso text-background" : "border-input",
        )}
      >
        {selected ? <Check className="size-3.5" /> : null}
      </span>
      <span className="min-w-0">
        <span className="block font-display text-xl leading-tight">{title}</span>
        {subtitle ? (
          <span className="mt-0.5 block text-xs text-muted-foreground">{subtitle}</span>
        ) : null}
      </span>
      {right ? <span className="shrink-0 font-display text-xl text-bronze">{right}</span> : null}
    </button>
  );
}

export function BookingFlow({
  initialService,
  initialPackage,
}: {
  initialService: string | null;
  initialPackage: string | null;
}) {
  const db = useDb();
  const topRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [tab, setTab] = useState<"services" | "packages">(
    initialPackage && !initialService ? "packages" : "services",
  );
  const [serviceIds, setServiceIds] = useState<string[]>(initialService ? [initialService] : []);
  const [packageIds, setPackageIds] = useState<string[]>(initialPackage ? [initialPackage] : []);
  const [staffChoice, setStaffChoice] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Customer>({ name: "", phone: "", email: "", notes: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Customer, string>>>({});
  const [codeInput, setCodeInput] = useState("");
  const [offer, setOffer] = useState<Offer | null>(null);
  const [codeError, setCodeError] = useState("");
  const [method, setMethod] = useState<string>("UPI");
  const [outcome, setOutcome] = useState<"success" | "failure">("success");
  const [payState, setPayState] = useState<"idle" | "processing" | "failed">("idle");
  const [stepError, setStepError] = useState("");
  const [confirmed, setConfirmed] = useState<Appointment | null>(null);
  const [savedToAccount, setSavedToAccount] = useState(false);

  // Signed-in customers get their saved name, phone and email filled in.
  const { ready: sessionReady, session } = useSession();
  const queryClient = useQueryClient();
  const user = session?.user ?? null;
  const profile = useQuery({ ...profileQuery(user?.id ?? ""), enabled: Boolean(user) });
  useEffect(() => {
    if (!user) return;
    setCustomer((c) => ({
      ...c,
      name: c.name || profile.data?.fullName || "",
      phone: c.phone || profile.data?.phone || "",
      email: c.email || user.email || "",
    }));
  }, [user, profile.data]);

  const selectedServices = db.services.filter((s) => s.enabled && serviceIds.includes(s.id));
  const selectedPackages = db.packages.filter((p) => packageIds.includes(p.id));

  const items: BookingItem[] = useMemo(
    () => [
      ...selectedPackages.map((p) => ({
        kind: "package" as const,
        refId: p.id,
        name: p.name,
        price: p.price,
        duration: packageDuration(p, db),
      })),
      ...selectedServices.map((s) => ({
        kind: "service" as const,
        refId: s.id,
        name: s.name,
        price: s.price,
        duration: s.duration,
      })),
    ],
    [selectedPackages, selectedServices, db],
  );

  const subtotal = items.reduce((sum, i) => sum + i.price, 0);
  const duration = items.reduce((sum, i) => sum + i.duration, 0);
  const discount = offerDiscount(subtotal, offer);
  const total = subtotal - discount;
  const advance = computeAdvance(total, db.settings);
  const balance = total - advance;

  const categoryIds = Array.from(
    new Set([
      ...selectedServices.map((s) => s.categoryId),
      ...selectedPackages.flatMap((p) =>
        p.serviceIds
          .map((id) => db.services.find((s) => s.id === id)?.categoryId)
          .filter((c): c is string => Boolean(c)),
      ),
    ]),
  );
  const eligible = eligibleStaff(db.staff, categoryIds);
  const chosenStaff = eligible.find((p) => p.id === staffChoice) ?? null;
  const staffId = chosenStaff?.id ?? null;
  const slotStaff = staffId || eligible.length === 0 ? db.staff : eligible;

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, [step, confirmed]);

  function resetTiming() {
    setDate(null);
    setTime(null);
  }

  function toggleService(id: string) {
    setServiceIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
    setStaffChoice(null);
    resetTiming();
  }

  function togglePackage(id: string) {
    setPackageIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
    setStaffChoice(null);
    resetTiming();
  }

  function slotsFor(day: string) {
    return generateSlots({
      date: day,
      duration,
      staffId,
      settings: db.settings,
      staff: slotStaff,
      appointments: db.appointments,
      now: new Date(),
    });
  }

  function next() {
    setStepError("");
    if (step === 1 && items.length === 0) {
      setStepError("Please select at least one service or package to continue.");
      return;
    }
    if (step === 2 && staffChoice === null) {
      setStepError("Please choose a professional, or select “No preference”.");
      return;
    }
    if (step === 3 && !date) {
      setStepError("Please choose a date for your appointment.");
      return;
    }
    if (step === 4 && !time) {
      setStepError("Please choose a time slot.");
      return;
    }
    if (step === 5) {
      const result = customerSchema.safeParse(customer);
      if (!result.success) {
        const nextErrors: Partial<Record<keyof Customer, string>> = {};
        for (const issue of result.error.issues) {
          const key = issue.path[0] as keyof Customer;
          if (!nextErrors[key]) nextErrors[key] = issue.message;
        }
        setErrors(nextErrors);
        setStepError("Please correct the highlighted fields.");
        return;
      }
      setErrors({});
      setCustomer(result.data);
    }
    setStep((s) => Math.min(7, s + 1));
  }

  function back() {
    setStepError("");
    setPayState("idle");
    setStep((s) => Math.max(1, s - 1));
  }

  function applyCode() {
    const found = findOffer(db.offers, codeInput, toISODate(new Date()));
    if (found) {
      setOffer(found);
      setCodeError("");
    } else {
      setOffer(null);
      setCodeError("This code is not valid or has expired.");
    }
  }

  function pay() {
    if (!date || !time) return;
    setPayState("processing");
    window.setTimeout(() => {
      if (outcome === "failure") {
        setPayState("failed");
        return;
      }
      const stillFree = slotsFor(date).find((s) => s.time === time)?.available;
      if (!stillFree) {
        setPayState("idle");
        setTime(null);
        setStep(4);
        setStepError("That time has just been taken. Please choose another slot.");
        return;
      }
      const appointment: Appointment = {
        id: newBookingId(),
        items,
        staffId,
        date,
        time,
        duration,
        customer,
        subtotal,
        discount,
        offerCode: offer?.code ?? null,
        total,
        advance,
        balance,
        paymentMethod: `${method} (demo)`,
        status: "upcoming",
        createdAt: new Date().toISOString(),
      };
      updateDb((d) => ({ ...d, appointments: [appointment, ...d.appointments] }));
      setPayState("idle");
      setSavedToAccount(false);
      setConfirmed(appointment);
      if (user) {
        saveBookingToAccount(user.id, appointment)
          .then(() => {
            setSavedToAccount(true);
            void queryClient.invalidateQueries({ queryKey: ["my-bookings", user.id] });
            // Remember the name and phone for next time if the account has none yet.
            if (profile.data?.fullName && profile.data.phone) return undefined;
            return saveProfile(
              user.id,
              profile.data?.fullName || customer.name.trim(),
              profile.data?.phone || customer.phone.trim(),
            ).then(() => queryClient.invalidateQueries({ queryKey: ["profile", user.id] }));
          })
          .catch(() => toast.error("Your booking is confirmed, but we could not add it to your account."));
      }
    }, 1400);
  }

  function startOver() {
    setConfirmed(null);
    setServiceIds([]);
    setPackageIds([]);
    setStaffChoice(null);
    resetTiming();
    setOffer(null);
    setCodeInput("");
    setStep(1);
  }

  const staffName = (id: string | null) =>
    id ? (db.staff.find((p) => p.id === id)?.name ?? "DivaÉ professional") : "First available professional";

  if (confirmed) {
    return (
      <div ref={topRef} className="mx-auto max-w-2xl scroll-mt-24 px-5 py-14 md:py-20">
        <div className="border border-gold bg-card p-7 text-center md:p-12">
          <CheckCircle2 className="mx-auto size-12 text-bronze" strokeWidth={1} />
          <p className="eyebrow mt-6">Demo booking confirmed</p>
          <h1 className="mt-3 text-4xl md:text-5xl">Thank you, {confirmed.customer.name.split(" ")[0]}</h1>
          <p className="mt-6 text-sm text-muted-foreground">Your demo booking ID</p>
          <p data-testid="booking-id" className="mt-1 font-display text-3xl tracking-[0.12em]">
            {confirmed.id}
          </p>
          <p className="mx-auto mt-6 max-w-md border border-dashed border-gold/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            This is a demonstration. No payment was taken and no money has been collected.{" "}
            {savedToAccount ? (
              <>
                The booking is saved to your account — see it under{" "}
                <Link to="/account" className="text-bronze underline underline-offset-4">
                  My bookings
                </Link>
                .
              </>
            ) : user ? (
              "Saving the booking to your account…"
            ) : (
              "The booking is saved in this browser only."
            )}
          </p>
          <dl className="mt-8 space-y-3 border-t border-border pt-6 text-left text-sm">
            {[
              ["Date", formatDate(confirmed.date)],
              ["Time", `${formatTime(confirmed.time)} · ${formatDuration(confirmed.duration)}`],
              ["Professional", staffName(confirmed.staffId)],
              ["Services", confirmed.items.map((i) => i.name).join(", ")],
              ["Total", formatINR(confirmed.total)],
              ["Advance (demo, not collected)", formatINR(confirmed.advance)],
              ["Balance payable at the studio", formatINR(confirmed.balance)],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-4">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a
              href={whatsappLink(`Hello DivaÉ, my demo booking ID is ${confirmed.id}.`)}
              target="_blank"
              rel="noreferrer"
              className="btn-luxe-outline"
            >
              <MessageCircle className="size-4" strokeWidth={1.25} /> Share on WhatsApp
            </a>
            <button type="button" onClick={startOver} className="btn-luxe-outline">
              Book another
            </button>
            <Link to="/" className="btn-luxe">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={topRef} className="mx-auto max-w-7xl scroll-mt-24 px-5 py-10 md:px-10 md:py-14">
      <p className="eyebrow">Book an appointment</p>
      <h1 className="mt-3 text-4xl md:text-5xl">
        Step {step} of 7 <span className="text-bronze">·</span> {steps[step - 1]}
      </h1>
      <ol className="mt-6 grid grid-cols-7 gap-1.5" aria-label="Booking progress">
        {steps.map((label, i) => (
          <li key={label}>
            <div className={cn("h-0.5", i < step ? "bg-gold" : "bg-border")} />
            <p
              className={cn(
                "mt-2 hidden text-[0.65rem] uppercase tracking-[0.18em] md:block",
                i + 1 === step ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {label}
            </p>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <div className="min-w-0">
          {step === 1 ? (
            <section aria-label="Select services">
              {sessionReady && !user ? (
                <p className="mb-5 border border-dashed border-gold/60 bg-card px-4 py-3 text-sm text-muted-foreground">
                  Have an account?{" "}
                  <Link to="/auth" search={{ redirect: "/booking" }} className="text-bronze underline underline-offset-4">
                    Sign in
                  </Link>{" "}
                  to fill in your details and keep your bookings in one place — or simply continue as a guest.
                </p>
              ) : null}
              <div className="grid grid-cols-2 border border-border" role="tablist">
                {(["services", "packages"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={cn(
                      "py-3 text-[0.72rem] uppercase tracking-[0.22em] transition-colors",
                      tab === t ? "bg-espresso text-background" : "bg-card hover:bg-accent/50",
                    )}
                  >
                    {t === "services" ? "Individual services" : "Combo packages"}
                  </button>
                ))}
              </div>
              {tab === "services" ? (
                <Accordion
                  type="multiple"
                  defaultValue={[
                    db.services.find((s) => s.id === initialService)?.categoryId ??
                      db.categories[0]?.id ??
                      "",
                  ]}
                  className="mt-4"
                >
                  {db.categories.map((c) => {
                    const list = db.services.filter((s) => s.categoryId === c.id && s.enabled);
                    if (list.length === 0) return null;
                    const count = list.filter((s) => serviceIds.includes(s.id)).length;
                    return (
                      <AccordionItem key={c.id} value={c.id}>
                        <AccordionTrigger className="py-5 font-display text-2xl font-normal hover:no-underline">
                          <span>
                            {c.name}
                            {count > 0 ? (
                              <span className="ml-3 font-sans text-xs text-bronze">{count} selected</span>
                            ) : null}
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-2 pb-5">
                          {list.map((s) => (
                            <SelectRow
                              key={s.id}
                              selected={serviceIds.includes(s.id)}
                              onClick={() => toggleService(s.id)}
                              title={s.name}
                              subtitle={`${formatDuration(s.duration)} · ${s.description}`}
                              right={formatINR(s.price)}
                            />
                          ))}
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              ) : (
                <div className="mt-4 space-y-2">
                  {db.packages.length === 0 ? (
                    <p className="py-10 text-center text-muted-foreground">
                      No packages are available at the moment.
                    </p>
                  ) : (
                    db.packages.map((p) => (
                      <SelectRow
                        key={p.id}
                        selected={packageIds.includes(p.id)}
                        onClick={() => togglePackage(p.id)}
                        title={p.name}
                        subtitle={`${packageTypeLabels[p.type]} · ${p.serviceIds.length} services · save ${formatINR(packageSavings(p))}`}
                        right={formatINR(p.price)}
                      />
                    ))
                  )}
                </div>
              )}
            </section>
          ) : null}

          {step === 2 ? (
            <section aria-label="Select a professional" className="space-y-2">
              <SelectRow
                selected={staffChoice === "any"}
                onClick={() => {
                  setStaffChoice("any");
                  resetTiming();
                }}
                title="No preference"
                subtitle="We will assign the first available professional"
              />
              {eligible.map((p) => (
                <SelectRow
                  key={p.id}
                  selected={staffChoice === p.id}
                  onClick={() => {
                    setStaffChoice(p.id);
                    resetTiming();
                  }}
                  title={p.name}
                  subtitle={`${p.role} · ${p.bio}`}
                />
              ))}
              {eligible.length === 0 ? (
                <p className="pt-3 text-sm text-muted-foreground">
                  Your selection spans several specialists, so our team will assign the right
                  professionals for each service.
                </p>
              ) : null}
            </section>
          ) : null}

          {step === 3 ? (
            <section aria-label="Choose a date" className="flex flex-col items-center border border-border bg-card p-4 md:p-8">
              <Calendar
                mode="single"
                {...(date ? { selected: parseISODate(date) } : {})}
                onSelect={(d) => {
                  setDate(d ? toISODate(d) : null);
                  setTime(null);
                  setStepError("");
                }}
                disabled={(d) => {
                  const iso = toISODate(d);
                  const now = new Date();
                  const max = new Date();
                  max.setDate(max.getDate() + 90);
                  return (
                    iso < toISODate(now) ||
                    iso > toISODate(max) ||
                    !isDateBookable(iso, db.settings) ||
                    (chosenStaff !== null && !chosenStaff.workingDays.includes(d.getDay()))
                  );
                }}
                className="pointer-events-auto bg-transparent [--cell-size:2.6rem]"
              />
              <p className="mt-4 text-center text-sm text-muted-foreground">
                {date
                  ? `Selected: ${formatDate(date)}`
                  : "Greyed-out dates are closed, fully blocked or outside your professional's days."}
              </p>
            </section>
          ) : null}

          {step === 4 && date ? (
            <section aria-label="Choose a time">
              <p className="text-sm text-muted-foreground">
                {formatDate(date)} · your appointment takes about {formatDuration(duration)}.
              </p>
              {(() => {
                const slots = slotsFor(date);
                if (!slots.some((s) => s.available)) {
                  return (
                    <div className="mt-6 border border-border bg-card p-10 text-center">
                      <h2 className="text-2xl">No times available on this date</h2>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Please choose another date or a different professional.
                      </p>
                      <button type="button" onClick={() => setStep(3)} className="btn-luxe-outline mt-6">
                        Choose another date
                      </button>
                    </div>
                  );
                }
                return (
                  <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                    {slots.map((s) => (
                      <button
                        key={s.time}
                        type="button"
                        disabled={!s.available}
                        aria-pressed={time === s.time}
                        onClick={() => {
                          setTime(s.time);
                          setStepError("");
                        }}
                        className={cn(
                          "border py-3 text-sm transition-colors",
                          time === s.time
                            ? "border-espresso bg-espresso text-background"
                            : s.available
                              ? "border-border bg-card hover:border-gold"
                              : "cursor-not-allowed border-border/60 text-muted-foreground/50 line-through",
                        )}
                      >
                        {formatTime(s.time)}
                      </button>
                    ))}
                  </div>
                );
              })()}
            </section>
          ) : null}

          {step === 5 ? (
            <section aria-label="Your details" className="grid gap-6 border border-border bg-card p-6 md:grid-cols-2 md:p-8">
              {(
                [
                  ["name", "Full name", "text", "name"],
                  ["phone", "Phone number", "tel", "tel"],
                  ["email", "Email address", "email", "email"],
                ] as const
              ).map(([key, label, type, auto]) => (
                <div key={key} className={key === "name" ? "md:col-span-2" : ""}>
                  <Label htmlFor={`bk-${key}`}>{label}</Label>
                  <Input
                    id={`bk-${key}`}
                    type={type}
                    autoComplete={auto}
                    value={customer[key]}
                    maxLength={120}
                    aria-invalid={Boolean(errors[key])}
                    onChange={(e) => setCustomer((c) => ({ ...c, [key]: e.target.value }))}
                    className="mt-2 h-12"
                  />
                  {errors[key] ? <p className="mt-1.5 text-sm text-destructive">{errors[key]}</p> : null}
                </div>
              ))}
              <div className="md:col-span-2">
                <Label htmlFor="bk-notes">Booking notes (optional)</Label>
                <Textarea
                  id="bk-notes"
                  rows={4}
                  maxLength={400}
                  value={customer.notes}
                  onChange={(e) => setCustomer((c) => ({ ...c, notes: e.target.value }))}
                  className="mt-2"
                />
                {errors.notes ? <p className="mt-1.5 text-sm text-destructive">{errors.notes}</p> : null}
              </div>
            </section>
          ) : null}

          {step === 6 && date && time ? (
            <section aria-label="Booking summary" className="border border-border bg-card p-6 md:p-8">
              <dl className="grid gap-4 border-b border-border pb-6 text-sm sm:grid-cols-2">
                {[
                  ["Date", formatDate(date)],
                  ["Time", `${formatTime(time)} · ${formatDuration(duration)}`],
                  ["Professional", staffName(staffId)],
                  ["Guest", `${customer.name} · ${customer.phone}`],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{k}</dt>
                    <dd className="mt-1">{v}</dd>
                  </div>
                ))}
              </dl>
              <ul className="divide-y divide-border">
                {items.map((i) => (
                  <li key={`${i.kind}-${i.refId}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-4">
                    <span className="min-w-0">
                      <span className="block font-display text-xl">{i.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {i.kind === "package" ? "Package" : "Service"} · {formatDuration(i.duration)}
                      </span>
                    </span>
                    <span className="font-display text-xl">{formatINR(i.price)}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-border pt-5">
                <Label htmlFor="bk-code">Offer code (optional)</Label>
                <div className="mt-2 flex gap-2">
                  <Input
                    id="bk-code"
                    value={codeInput}
                    maxLength={20}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    className="h-12 uppercase"
                  />
                  <button type="button" onClick={applyCode} className="btn-luxe-outline shrink-0 px-5">
                    Apply
                  </button>
                </div>
                {codeError ? <p className="mt-1.5 text-sm text-destructive">{codeError}</p> : null}
                {offer ? (
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    “{offer.title}” applied — you save {formatINR(discount)}.
                  </p>
                ) : null}
              </div>
              <dl className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
                <div className="flex justify-between">
                  <dt>Total service amount</dt>
                  <dd data-testid="summary-subtotal">{formatINR(subtotal)}</dd>
                </div>
                {discount > 0 ? (
                  <div className="flex justify-between text-muted-foreground">
                    <dt>Offer discount ({offer?.code})</dt>
                    <dd>− {formatINR(discount)}</dd>
                  </div>
                ) : null}
                {discount > 0 ? (
                  <div className="flex justify-between">
                    <dt>Amount after discount</dt>
                    <dd>{formatINR(total)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between font-normal">
                  <dt>
                    Advance booking fee
                    {db.settings.advanceType === "percent" ? ` (${db.settings.advanceValue}%)` : ""}
                  </dt>
                  <dd data-testid="summary-advance" className="font-display text-2xl text-bronze">
                    {formatINR(advance)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Remaining balance (pay at the studio)</dt>
                  <dd data-testid="summary-balance">{formatINR(balance)}</dd>
                </div>
              </dl>
            </section>
          ) : null}

          {step === 7 ? (
            <section aria-label="Demo payment" className="border border-border bg-card p-6 md:p-8">
              <p className="border border-dashed border-gold/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                <strong className="font-normal text-foreground">Demo checkout.</strong> No real
                payment is processed and no money is collected. This screen is prepared for a
                future Razorpay connection.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-5 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Advance due now</p>
                  <p className="mt-1 font-display text-4xl text-bronze">{formatINR(advance)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Balance at studio</p>
                  <p className="mt-1 font-display text-4xl">{formatINR(balance)}</p>
                </div>
              </div>
              <fieldset className="mt-6" disabled={payState === "processing"}>
                <legend className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Payment method</legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {paymentMethods.map(({ id, label, hint, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={method === id}
                      onClick={() => setMethod(id)}
                      className={cn(
                        "flex items-center gap-4 border p-4 text-left transition-colors",
                        method === id ? "border-gold bg-accent/50" : "border-border hover:border-gold/70",
                      )}
                    >
                      <Icon className="size-5 shrink-0 text-bronze" strokeWidth={1.25} />
                      <span>
                        <span className="block text-sm font-normal">{label}</span>
                        <span className="block text-xs text-muted-foreground">{hint}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-6" disabled={payState === "processing"}>
                <legend className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Demo outcome to simulate
                </legend>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {(["success", "failure"] as const).map((o) => (
                    <button
                      key={o}
                      type="button"
                      aria-pressed={outcome === o}
                      onClick={() => setOutcome(o)}
                      className={cn(
                        "border py-3 text-sm transition-colors",
                        outcome === o ? "border-espresso bg-espresso text-background" : "border-border hover:border-gold/70",
                      )}
                    >
                      {o === "success" ? "Payment succeeds" : "Payment fails"}
                    </button>
                  ))}
                </div>
              </fieldset>
              {payState === "failed" ? (
                <div role="alert" className="mt-6 flex gap-3 border border-destructive/50 bg-destructive/5 p-4 text-sm">
                  <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" strokeWidth={1.5} />
                  <div>
                    <p className="font-normal">Demo payment failed</p>
                    <p className="mt-1 text-muted-foreground">
                      The simulated payment was declined and your booking has not been created.
                      Switch the outcome to “Payment succeeds” and try again.
                    </p>
                  </div>
                </div>
              ) : null}
              <button
                type="button"
                onClick={pay}
                disabled={payState === "processing"}
                className="btn-luxe mt-8 w-full"
              >
                {payState === "processing" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Processing demo payment…
                  </>
                ) : payState === "failed" ? (
                  `Retry demo payment of ${formatINR(advance)}`
                ) : (
                  `Pay ${formatINR(advance)} (demo)`
                )}
              </button>
            </section>
          ) : null}

          {stepError ? (
            <p role="alert" className="mt-4 flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" /> {stepError}
            </p>
          ) : null}

          <div className="sticky bottom-0 z-20 -mx-5 mt-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-border bg-background/95 px-5 py-4 backdrop-blur-md md:static md:mx-0 md:px-0">
            <div className="min-w-0">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={back}
                  disabled={payState === "processing"}
                  className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] hover:text-bronze disabled:opacity-40"
                >
                  <ArrowLeft className="size-3.5" /> Back
                </button>
              ) : (
                <p className="truncate text-sm text-muted-foreground lg:hidden">
                  {items.length === 0 ? "Nothing selected yet" : `${items.length} selected · ${formatINR(subtotal)}`}
                </p>
              )}
            </div>
            {step < 7 ? (
              <button type="button" onClick={next} className="btn-luxe shrink-0">
                {step === 6 ? "Proceed to payment" : "Continue"} <ArrowRight className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <aside className="hidden lg:block" aria-label="Your selection">
          <div className="sticky top-28 border border-border bg-cream p-7">
            <p className="eyebrow">Your selection</p>
            {items.length === 0 ? (
              <p className="mt-5 text-sm text-muted-foreground">
                Choose services or a package to begin.
              </p>
            ) : (
              <ul className="mt-5 space-y-3 text-sm">
                {items.map((i) => (
                  <li key={`${i.kind}-${i.refId}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                    <span className="min-w-0">{i.name}</span>
                    <span>{formatINR(i.price)}</span>
                  </li>
                ))}
              </ul>
            )}
            <dl className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
              {staffChoice ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">With</dt>
                  <dd className="text-right">{staffName(staffId)}</dd>
                </div>
              ) : null}
              {date ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">When</dt>
                  <dd className="text-right">
                    {formatDate(date)}
                    {time ? `, ${formatTime(time)}` : ""}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Duration</dt>
                <dd>{duration > 0 ? formatDuration(duration) : "—"}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 pt-2">
                <dt>Total</dt>
                <dd className="font-display text-3xl text-bronze">{formatINR(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
