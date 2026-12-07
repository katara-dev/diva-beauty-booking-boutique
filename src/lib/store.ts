// Demo data layer. Everything the site reads or the admin edits goes through this module,
// which keeps a copy in the browser. A future backend replaces the bodies of these functions.
import { useSyncExternalStore } from "react";

import { seedDb } from "@/data/seed";
import { toISODate } from "./booking";
import type { Appointment, Db } from "./types";

const KEY = "divae-demo-db-v1";

let state: Db = seedDb;
let loaded = false;
const listeners = new Set<() => void>();

function demoAppointments(now: Date): Appointment[] {
  const day = (offset: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + offset);
    return toISODate(d);
  };
  const make = (
    n: number,
    offset: number,
    time: string,
    name: string,
    item: { kind: "service" | "package"; refId: string; name: string; price: number; duration: number },
    staffId: string,
    status: Appointment["status"],
  ): Appointment => {
    const advance = Math.round(item.price * 0.2);
    return {
      id: `DVE-DEMO-S${n}`,
      items: [item],
      staffId,
      date: day(offset),
      time,
      duration: item.duration,
      customer: {
        name,
        phone: `98765 0000${n}`,
        email: `${name.split(" ")[0]?.toLowerCase() ?? "guest"}@example.com`,
        notes: "",
      },
      subtotal: item.price,
      discount: 0,
      offerCode: null,
      total: item.price,
      advance,
      balance: item.price - advance,
      paymentMethod: "UPI (demo)",
      status,
      createdAt: now.toISOString(),
    };
  };
  return [
    make(1, 2, "11:00", "Ishita Roy", { kind: "service", refId: "bridal-trial", name: "Bridal Makeup Trial", price: 4000, duration: 90 }, "ananya", "upcoming"),
    make(2, 3, "14:00", "Priyanka Mehta", { kind: "service", refId: "balayage", name: "Hand-Painted Balayage", price: 7500, duration: 210 }, "meera", "upcoming"),
    make(3, 5, "12:30", "Sanya Gupta", { kind: "package", refId: "promise", name: "The Promise", price: 9900, duration: 240 }, "rhea", "upcoming"),
    make(4, -2, "16:00", "Aditi Bose", { kind: "service", refId: "hydra-facial", name: "Hydra Glow Facial", price: 3800, duration: 75 }, "tara", "completed"),
    make(5, -4, "10:30", "Naina Kaur", { kind: "package", refId: "mani-pedi-duo", name: "The Mani-Pedi Duo", price: 1700, duration: 100 }, "zoya", "completed"),
    make(6, -1, "17:00", "Rohini Shah", { kind: "service", refId: "party-classic", name: "Party Glam Makeup", price: 3500, duration: 75 }, "rhea", "cancelled"),
  ];
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      state = { ...seedDb, ...(JSON.parse(raw) as Partial<Db>) };
      return;
    }
  } catch {
    // Unreadable storage: fall back to the sample data.
  }
  state = { ...seedDb, appointments: demoAppointments(new Date()) };
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: changes stay for this visit only.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Db {
  load();
  return state;
}

function getServerSnapshot(): Db {
  return seedDb;
}

/** Live read of all demo data. Server render and first paint use the sample data. */
export function useDb(): Db {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function getDb(): Db {
  load();
  return state;
}

export function updateDb(change: (db: Db) => Db) {
  load();
  state = change(state);
  persist();
}

export function resetDb() {
  state = { ...seedDb, appointments: demoAppointments(new Date()) };
  persist();
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function newBookingId(): string {
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `DVE-DEMO-${stamp}${rand}`;
}
