import { formatDate, formatINR, formatTime, toISODate } from "@/lib/booking";
import type { Db } from "@/lib/types";

import { Empty, Panel, Pill } from "./ui";

export function Overview({ db, onOpen }: { db: Db; onOpen: (tab: "appointments") => void }) {
  const today = toISODate(new Date());
  const upcoming = db.appointments
    .filter((a) => a.status === "upcoming")
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const live = db.appointments.filter((a) => a.status !== "cancelled");
  const stats = [
    ["Upcoming appointments", String(upcoming.length)],
    ["Today", String(upcoming.filter((a) => a.date === today).length)],
    ["Advance collected", formatINR(live.reduce((sum, a) => sum + a.advance, 0))],
    ["Booked value", formatINR(live.reduce((sum, a) => sum + a.total, 0))],
    ["Services on the menu", String(db.services.filter((s) => s.enabled).length)],
    ["Packages", String(db.packages.length)],
    ["Active team members", String(db.staff.filter((p) => p.active).length)],
    ["Active offers", String(db.offers.filter((o) => o.active).length)],
  ] as const;

  return (
    <Panel title="Overview" hint="A snapshot of the studio. Figures come from demo data.">
      <dl className="grid grid-cols-2 gap-px border border-border bg-border lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="bg-card p-5">
            <dt className="text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">{label}</dt>
            <dd className="mt-2 font-display text-3xl text-bronze md:text-4xl">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 flex items-center justify-between gap-4">
        <h2 className="text-2xl">Next appointments</h2>
        <button
          type="button"
          onClick={() => onOpen("appointments")}
          className="text-xs uppercase tracking-[0.2em] underline underline-offset-4 hover:text-bronze"
        >
          View all
        </button>
      </div>
      <div className="mt-4 space-y-2">
        {upcoming.length === 0 ? (
          <Empty>No upcoming appointments.</Empty>
        ) : (
          upcoming.slice(0, 5).map((a) => (
            <div
              key={a.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border border-border bg-card px-5 py-4"
            >
              <div className="min-w-0">
                <p className="truncate font-display text-xl">{a.customer.name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {a.items.map((i) => i.name).join(", ")}
                </p>
              </div>
              <div className="text-right">
                <Pill tone="gold">{formatDate(a.date)}</Pill>
                <p className="mt-1 text-sm">{formatTime(a.time)}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </Panel>
  );
}
