import { describe, expect, it } from "vitest";

import { settings as seedSettings, staff } from "@/data/seed";
import {
  computeAdvance,
  findOffer,
  generateSlots,
  offerDiscount,
  packageSavings,
} from "@/lib/booking";
import type { Appointment, Offer } from "@/lib/types";

const offer: Offer = {
  id: "o",
  title: "Test",
  code: "SAVE10",
  type: "percent",
  value: 10,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  active: true,
};

describe("booking money rules", () => {
  it("takes the advance as a percentage of the total", () => {
    expect(computeAdvance(5000, { advanceType: "percent", advanceValue: 20 })).toBe(1000);
  });

  it("never asks for a fixed advance larger than the total", () => {
    expect(computeAdvance(300, { advanceType: "fixed", advanceValue: 500 })).toBe(300);
  });

  it("shows package savings as original minus discounted price", () => {
    expect(packageSavings({ originalPrice: 6400, price: 5200 })).toBe(1200);
  });

  it("applies an offer only inside its validity dates", () => {
    expect(findOffer([offer], "save10", "2026-06-01")).toBe(offer);
    expect(findOffer([offer], "SAVE10", "2027-01-01")).toBeNull();
    expect(offerDiscount(4000, offer)).toBe(400);
  });
});

describe("slot availability", () => {
  const base = {
    duration: 60,
    settings: seedSettings,
    staff,
    appointments: [] as Appointment[],
    now: new Date(2026, 0, 1, 9, 0),
  };

  it("offers no slots on a closed day", () => {
    // 2026-01-05 is a Monday; the sample salon is closed on Mondays.
    expect(generateSlots({ ...base, date: "2026-01-05", staffId: null })).toEqual([]);
  });

  it("offers no slots on a blocked date", () => {
    const settings = {
      ...seedSettings,
      blocks: [{ id: "b", date: "2026-01-06", from: null, to: null, reason: "Holiday" }],
    };
    expect(generateSlots({ ...base, settings, date: "2026-01-06", staffId: null })).toEqual([]);
  });

  it("marks a professional's booked time as unavailable", () => {
    const booked = {
      id: "a1",
      date: "2026-01-06",
      time: "11:00",
      duration: 60,
      staffId: "ananya",
      status: "upcoming",
    } as Appointment;
    const slots = generateSlots({
      ...base,
      appointments: [booked],
      date: "2026-01-06",
      staffId: "ananya",
    });
    expect(slots.find((s) => s.time === "11:00")?.available).toBe(false);
    expect(slots.find((s) => s.time === "12:00")?.available).toBe(true);
  });

  it("does not offer a slot that would run past closing time", () => {
    const slots = generateSlots({ ...base, date: "2026-01-06", staffId: null });
    expect(slots.find((s) => s.time === "19:30")?.available).toBe(false);
    expect(slots.find((s) => s.time === "19:00")?.available).toBe(true);
  });
});
