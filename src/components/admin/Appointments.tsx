import { useState } from "react";
import { toast } from "sonner";

import { formatDate, formatINR, formatTime, generateSlots, toISODate } from "@/lib/booking";
import { updateDb } from "@/lib/store";
import type { Appointment, AppointmentStatus, Db } from "@/lib/types";

import { Empty, Field, Modal, Panel, Pill, inputCls, smallBtn } from "./ui";

const filters = ["upcoming", "completed", "cancelled", "all"] as const;
type Filter = (typeof filters)[number];

const tone = { upcoming: "gold", completed: "dark", cancelled: "muted" } as const;

export function Appointments({ db }: { db: Db }) {
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [moving, setMoving] = useState<Appointment | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const setStatus = (id: string, status: AppointmentStatus) => {
    updateDb((d) => ({
      ...d,
      appointments: d.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
    toast.success(`Appointment marked ${status}.`);
  };

  const shown = db.appointments
    .filter((a) => filter === "all" || a.status === filter)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  const slots =
    moving && date
      ? generateSlots({
          date,
          duration: moving.duration,
          staffId: moving.staffId,
          settings: db.settings,
          staff: db.staff,
          appointments: db.appointments,
          now: new Date(),
          ignoreId: moving.id,
        }).filter((s) => s.available)
      : [];

  function reschedule() {
    if (!moving) return;
    if (!date || !time) return void toast.error("Choose a new date and time.");
    updateDb((d) => ({
      ...d,
      appointments: d.appointments.map((a) => (a.id === moving.id ? { ...a, date, time } : a)),
    }));
    toast.success("Appointment rescheduled.");
    setMoving(null);
  }

  return (
    <Panel title="Appointments" hint="Review bookings, mark them completed, reschedule or cancel.">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Appointment status">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`${smallBtn} ${filter === f ? "border-espresso bg-espresso text-background" : ""}`}
          >
            {f} ({f === "all" ? db.appointments.length : db.appointments.filter((a) => a.status === f).length})
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-2">
        {shown.length === 0 ? <Empty>No {filter === "all" ? "" : filter} appointments.</Empty> : null}
        {shown.map((a) => (
          <article
            key={a.id}
            data-testid="admin-appointment"
            className="grid gap-4 border border-border bg-card px-5 py-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-xl">{a.customer.name}</p>
                <Pill tone={tone[a.status]}>{a.status}</Pill>
                <span className="text-xs text-muted-foreground">{a.id}</span>
              </div>
              <p className="mt-1 text-sm">
                {formatDate(a.date)} · {formatTime(a.time)} ·{" "}
                {db.staff.find((p) => p.id === a.staffId)?.name ?? "Any professional"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {a.items.map((i) => i.name).join(", ")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {a.customer.phone} · {a.customer.email}
              </p>
              <p className="mt-1 text-sm">
                Total {formatINR(a.total)} · Advance {formatINR(a.advance)} · Balance{" "}
                {formatINR(a.balance)}
                {a.offerCode ? ` · Offer ${a.offerCode}` : ""}
              </p>
              {a.customer.notes ? (
                <p className="mt-1 text-sm italic text-muted-foreground">“{a.customer.notes}”</p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {a.status === "upcoming" ? (
                <>
                  <button type="button" className={smallBtn} onClick={() => setStatus(a.id, "completed")}>
                    Complete
                  </button>
                  <button
                    type="button"
                    className={smallBtn}
                    onClick={() => {
                      setMoving(a);
                      setDate(a.date);
                      setTime("");
                    }}
                  >
                    Reschedule
                  </button>
                  <button type="button" className={smallBtn} onClick={() => setStatus(a.id, "cancelled")}>
                    Cancel
                  </button>
                </>
              ) : (
                <button type="button" className={smallBtn} onClick={() => setStatus(a.id, "upcoming")}>
                  Reopen
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={moving !== null}
        onClose={() => setMoving(null)}
        title="Reschedule appointment"
        description={moving ? `${moving.customer.name} — ${moving.items.map((i) => i.name).join(", ")}` : ""}
        onSubmit={reschedule}
        submitLabel="Move appointment"
      >
        <Field label="New date">
          <input
            type="date"
            className={inputCls}
            min={toISODate(new Date())}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setTime("");
            }}
          />
        </Field>
        <Field label="New time">
          <select className={inputCls} value={time} onChange={(e) => setTime(e.target.value)}>
            <option value="">{slots.length ? "Choose a time" : "No free times on this date"}</option>
            {slots.map((s) => (
              <option key={s.time} value={s.time}>
                {formatTime(s.time)}
              </option>
            ))}
          </select>
        </Field>
      </Modal>
    </Panel>
  );
}
