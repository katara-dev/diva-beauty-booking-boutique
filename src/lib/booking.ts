// Pure booking rules: money, offers and slot availability. No browser or storage access here.
import type { Appointment, Db, Offer, Package, Settings, Staff } from "./types";

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

export function toMinutes(time: string): number {
  const [h, m] = time.split(":");
  return Number(h ?? 0) * 60 + Number(m ?? 0);
}

export function fromMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTime(time: string): string {
  const mins = toMinutes(time);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-");
  return new Date(Number(y), Number(m ?? 1) - 1, Number(d ?? 1));
}

export function formatDate(iso: string): string {
  return parseISODate(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function packageSavings(pkg: Pick<Package, "originalPrice" | "price">): number {
  return Math.max(0, pkg.originalPrice - pkg.price);
}

/** Advance booking fee: a percentage of the total or a fixed amount, never more than the total. */
export function computeAdvance(
  total: number,
  settings: Pick<Settings, "advanceType" | "advanceValue">,
): number {
  const raw =
    settings.advanceType === "percent"
      ? Math.round((total * settings.advanceValue) / 100)
      : settings.advanceValue;
  return Math.max(0, Math.min(total, raw));
}

export function isOfferValid(offer: Offer, onDate: string): boolean {
  return offer.active && onDate >= offer.validFrom && onDate <= offer.validTo;
}

export function offerDiscount(subtotal: number, offer: Offer | null): number {
  if (!offer) return 0;
  const raw = offer.type === "percent" ? Math.round((subtotal * offer.value) / 100) : offer.value;
  return Math.max(0, Math.min(subtotal, raw));
}

export function findOffer(offers: Offer[], code: string, onDate: string): Offer | null {
  const wanted = code.trim().toUpperCase();
  if (!wanted) return null;
  return offers.find((o) => o.code.toUpperCase() === wanted && isOfferValid(o, onDate)) ?? null;
}

export function packageDuration(pkg: Package, db: Pick<Db, "services">): number {
  return pkg.serviceIds.reduce(
    (sum, id) => sum + (db.services.find((sv) => sv.id === id)?.duration ?? 0),
    0,
  );
}

export function isDateBookable(iso: string, settings: Settings): boolean {
  const hours = settings.hours[parseISODate(iso).getDay()];
  if (!hours || hours.closed) return false;
  return !settings.blocks.some((b) => b.date === iso && b.from === null);
}

export interface Slot {
  time: string;
  available: boolean;
}

interface SlotInput {
  date: string;
  duration: number;
  staffId: string | null;
  settings: Settings;
  staff: Staff[];
  appointments: Appointment[];
  now: Date;
  /** Appointment to ignore, used when rescheduling it. */
  ignoreId?: string;
}

const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) =>
  aStart < bEnd && bStart < aEnd;

/** Every slot of the salon day, marked available or not for the chosen professional. */
export function generateSlots(input: SlotInput): Slot[] {
  const { date, duration, staffId, settings, staff, appointments, now, ignoreId } = input;
  if (!isDateBookable(date, settings)) return [];
  const weekday = parseISODate(date).getDay();
  const hours = settings.hours[weekday];
  if (!hours) return [];
  const open = toMinutes(hours.open);
  const close = toMinutes(hours.close);
  const step = Math.max(5, settings.slotMinutes);
  const length = Math.max(step, duration);

  const working = staff.filter((p) => p.active && p.workingDays.includes(weekday));
  const chosen = staffId ? working.find((p) => p.id === staffId) : undefined;
  const dayAppointments = appointments.filter(
    (a) => a.date === date && a.status !== "cancelled" && a.id !== ignoreId,
  );
  const dayBlocks = settings.blocks.filter((b) => b.date === date && b.from && b.to);
  const today = toISODate(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const slots: Slot[] = [];
  for (let start = open; start + step <= close; start += step) {
    const end = start + length;
    let available = end <= close && working.length > 0;
    if (available && date < today) available = false;
    if (available && date === today && start < nowMinutes + 60) available = false;
    if (available && staffId && !chosen) available = false;
    if (
      available &&
      dayBlocks.some((b) => overlaps(start, end, toMinutes(b.from ?? ""), toMinutes(b.to ?? "")))
    ) {
      available = false;
    }
    if (available) {
      const clashing = dayAppointments.filter((a) => {
        const aStart = toMinutes(a.time);
        return overlaps(start, end, aStart, aStart + a.duration);
      });
      if (staffId && clashing.some((a) => a.staffId === staffId)) available = false;
      if (clashing.length >= working.length) available = false;
    }
    slots.push({ time: fromMinutes(start), available });
  }
  return slots;
}

/** Professionals who can perform every selected category. */
export function eligibleStaff(staff: Staff[], categoryIds: string[]): Staff[] {
  return staff.filter((p) => p.active && categoryIds.every((c) => p.categoryIds.includes(c)));
}
