import { useState } from "react";
import { toast } from "sonner";

import { Switch } from "@/components/ui/switch";
import { formatDate, formatTime, toISODate } from "@/lib/booking";
import { newId, updateDb } from "@/lib/store";
import type { Db, DayHours, Settings } from "@/lib/types";

import { DeleteButton, Empty, Field, Panel, dayNames, inputCls } from "./ui";

export function Schedule({ db }: { db: Db }) {
  const { settings } = db;
  const [block, setBlock] = useState({ date: "", whole: true, from: "13:00", to: "15:00", reason: "" });

  const patch = (change: Partial<Settings>) =>
    updateDb((d) => ({ ...d, settings: { ...d.settings, ...change } }));
  const setDay = (index: number, change: Partial<DayHours>) =>
    patch({ hours: settings.hours.map((h, i) => (i === index ? { ...h, ...change } : h)) });

  function addBlock() {
    if (!block.date) return void toast.error("Choose a date to block.");
    if (!block.whole && block.from >= block.to)
      return void toast.error("The end time must be after the start time.");
    patch({
      blocks: [
        ...settings.blocks,
        {
          id: newId("blk"),
          date: block.date,
          from: block.whole ? null : block.from,
          to: block.whole ? null : block.to,
          reason: block.reason.trim(),
        },
      ],
    });
    toast.success("Time blocked.");
    setBlock({ ...block, date: "", reason: "" });
  }

  return (
    <Panel title="Schedule" hint="Opening hours, appointment times, the advance fee and blocked dates.">
      <h2 className="text-2xl">Opening hours</h2>
      <div className="mt-4 space-y-2">
        {settings.hours.map((h, i) => (
          <div
            key={dayNames[i]}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border border-border bg-card px-5 py-3 sm:grid-cols-[9rem_auto_minmax(0,1fr)]"
          >
            <p className="font-display text-xl">{dayNames[i]}</p>
            <label className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">
              <Switch
                checked={!h.closed}
                aria-label={`${dayNames[i] ?? ""} open`}
                onCheckedChange={(open) => setDay(i, { closed: !open })}
              />
              {h.closed ? "Closed" : "Open"}
            </label>
            {h.closed ? null : (
              <div className="col-span-2 flex items-center gap-2 sm:col-span-1 sm:justify-end">
                <input
                  type="time"
                  aria-label={`${dayNames[i] ?? ""} opens`}
                  className={`${inputCls} w-32`}
                  value={h.open}
                  onChange={(e) => e.target.value && setDay(i, { open: e.target.value })}
                />
                <span className="text-muted-foreground">to</span>
                <input
                  type="time"
                  aria-label={`${dayNames[i] ?? ""} closes`}
                  className={`${inputCls} w-32`}
                  value={h.close}
                  onChange={(e) => e.target.value && setDay(i, { close: e.target.value })}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-2xl">Booking rules</h2>
      <div className="mt-4 grid gap-4 border border-border bg-card p-5 sm:grid-cols-3">
        <Field label="Time between slots">
          <select
            className={inputCls}
            value={settings.slotMinutes}
            onChange={(e) => patch({ slotMinutes: Number(e.target.value) })}
          >
            {[15, 30, 45, 60].map((m) => (
              <option key={m} value={m}>
                Every {m} minutes
              </option>
            ))}
          </select>
        </Field>
        <Field label="Advance fee type">
          <select
            className={inputCls}
            value={settings.advanceType}
            onChange={(e) => patch({ advanceType: e.target.value === "fixed" ? "fixed" : "percent" })}
          >
            <option value="percent">Percentage of total</option>
            <option value="fixed">Fixed amount (₹)</option>
          </select>
        </Field>
        <Field label={settings.advanceType === "percent" ? "Advance (%)" : "Advance (₹)"}>
          <input
            type="number"
            min={0}
            max={settings.advanceType === "percent" ? 100 : undefined}
            className={inputCls}
            value={settings.advanceValue}
            onChange={(e) => {
              const raw = Math.max(0, Number(e.target.value) || 0);
              patch({ advanceValue: settings.advanceType === "percent" ? Math.min(100, raw) : raw });
            }}
          />
        </Field>
      </div>

      <h2 className="mt-10 text-2xl">Blocked dates &amp; times</h2>
      <div className="mt-4 grid gap-4 border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_1fr_2fr_auto] lg:items-end">
        <Field label="Date">
          <input
            type="date"
            className={inputCls}
            min={toISODate(new Date())}
            value={block.date}
            onChange={(e) => setBlock({ ...block, date: e.target.value })}
          />
        </Field>
        <label className="flex h-10 items-center gap-2 text-sm">
          <Switch checked={block.whole} onCheckedChange={(whole) => setBlock({ ...block, whole })} />
          Whole day
        </label>
        <Field label="From">
          <input
            type="time"
            className={inputCls}
            disabled={block.whole}
            value={block.from}
            onChange={(e) => setBlock({ ...block, from: e.target.value })}
          />
        </Field>
        <Field label="To">
          <input
            type="time"
            className={inputCls}
            disabled={block.whole}
            value={block.to}
            onChange={(e) => setBlock({ ...block, to: e.target.value })}
          />
        </Field>
        <Field label="Reason (optional)">
          <input
            className={inputCls}
            maxLength={80}
            value={block.reason}
            onChange={(e) => setBlock({ ...block, reason: e.target.value })}
          />
        </Field>
        <button type="button" className="btn-luxe min-h-10 px-5" onClick={addBlock}>
          Block
        </button>
      </div>
      <div className="mt-3 space-y-2">
        {settings.blocks.length === 0 ? <Empty>Nothing is blocked.</Empty> : null}
        {settings.blocks
          .slice()
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((b) => (
            <div
              key={b.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border border-border bg-card px-5 py-3"
            >
              <p className="min-w-0 text-sm">
                <span className="font-display text-lg">{formatDate(b.date)}</span> ·{" "}
                {b.from && b.to ? `${formatTime(b.from)} – ${formatTime(b.to)}` : "Whole day"}
                {b.reason ? <span className="text-muted-foreground"> · {b.reason}</span> : null}
              </p>
              <DeleteButton
                label="Remove"
                onDelete={() => patch({ blocks: settings.blocks.filter((x) => x.id !== b.id) })}
              />
            </div>
          ))}
      </div>
    </Panel>
  );
}
