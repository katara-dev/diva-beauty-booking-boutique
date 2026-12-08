import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Switch } from "@/components/ui/switch";
import { formatDuration, formatINR } from "@/lib/booking";
import { newId, updateDb } from "@/lib/store";
import type { Db, Service } from "@/lib/types";

import { DeleteButton, Empty, Field, Modal, Panel, Pill, inputCls, smallBtn } from "./ui";

interface Draft {
  id: string | null;
  name: string;
  categoryId: string;
  description: string;
  price: string;
  duration: string;
  featured: boolean;
}

export function Services({ db }: { db: Db }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [filter, setFilter] = useState("all");

  const blank = (): Draft => ({
    id: null,
    name: "",
    categoryId: filter !== "all" ? filter : (db.categories[0]?.id ?? ""),
    description: "",
    price: "",
    duration: "60",
    featured: false,
  });
  const edit = (s: Service): Draft => ({
    id: s.id,
    name: s.name,
    categoryId: s.categoryId,
    description: s.description,
    price: String(s.price),
    duration: String(s.duration),
    featured: Boolean(s.featured),
  });

  function save() {
    if (!draft) return;
    const price = Number(draft.price);
    const duration = Number(draft.duration);
    if (draft.name.trim().length < 2) return void toast.error("Please enter a service name.");
    if (!Number.isFinite(price) || price < 0 || draft.price === "")
      return void toast.error("Please enter a valid price.");
    if (!Number.isFinite(duration) || duration < 5)
      return void toast.error("Duration must be at least 5 minutes.");
    const fields = {
      name: draft.name.trim(),
      categoryId: draft.categoryId,
      description: draft.description.trim(),
      price: Math.round(price),
      duration: Math.round(duration),
      featured: draft.featured,
    };
    updateDb((d) => ({
      ...d,
      services: draft.id
        ? d.services.map((s) => (s.id === draft.id ? { ...s, ...fields } : s))
        : [...d.services, { id: newId("svc"), enabled: true, ...fields }],
    }));
    toast.success(draft.id ? "Service updated." : "Service added.");
    setDraft(null);
  }

  function remove(id: string) {
    updateDb((d) => ({
      ...d,
      services: d.services.filter((s) => s.id !== id),
      packages: d.packages.map((p) => ({ ...p, serviceIds: p.serviceIds.filter((x) => x !== id) })),
    }));
    toast.success("Service removed.");
  }

  const shown = db.services.filter((s) => filter === "all" || s.categoryId === filter);

  return (
    <Panel
      title="Services"
      hint="Add, edit, price and switch services on or off. Changes show on the site straight away."
      action={
        <button type="button" className="btn-luxe min-h-10 px-5" onClick={() => setDraft(blank())}>
          <Plus className="size-4" /> Add service
        </button>
      }
    >
      <select
        aria-label="Filter by category"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className={`${inputCls} max-w-xs`}
      >
        <option value="all">All categories</option>
        {db.categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <div className="mt-5 space-y-2">
        {shown.length === 0 ? <Empty>No services here yet.</Empty> : null}
        {shown.map((s) => (
          <div
            key={s.id}
            data-testid="admin-service-row"
            className="grid gap-4 border border-border bg-card px-5 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-xl">{s.name}</p>
                {s.featured ? <Pill tone="gold">Featured</Pill> : null}
                {!s.enabled ? <Pill tone="muted">Hidden</Pill> : null}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {db.categories.find((c) => c.id === s.categoryId)?.name ?? "Uncategorised"} ·{" "}
                {formatDuration(s.duration)} · <span className="text-foreground">{formatINR(s.price)}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="mr-2 flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                <Switch
                  checked={s.enabled}
                  aria-label={`${s.name} available`}
                  onCheckedChange={(enabled) =>
                    updateDb((d) => ({
                      ...d,
                      services: d.services.map((x) => (x.id === s.id ? { ...x, enabled } : x)),
                    }))
                  }
                />
                On
              </label>
              <button type="button" className={smallBtn} onClick={() => setDraft(edit(s))}>
                Edit
              </button>
              <DeleteButton onDelete={() => remove(s.id)} />
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={draft !== null}
        onClose={() => setDraft(null)}
        title={draft?.id ? "Edit service" : "Add service"}
        onSubmit={save}
      >
        {draft ? (
          <>
            <Field label="Name">
              <input
                className={inputCls}
                value={draft.name}
                maxLength={80}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </Field>
            <Field label="Category">
              <select
                className={inputCls}
                value={draft.categoryId}
                onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
              >
                {db.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Description">
              <textarea
                className={`${inputCls} h-20 py-2`}
                value={draft.description}
                maxLength={240}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price (₹)">
                <input
                  className={inputCls}
                  type="number"
                  min={0}
                  value={draft.price}
                  onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                />
              </Field>
              <Field label="Duration (minutes)">
                <input
                  className={inputCls}
                  type="number"
                  min={5}
                  step={5}
                  value={draft.duration}
                  onChange={(e) => setDraft({ ...draft, duration: e.target.value })}
                />
              </Field>
            </div>
            <label className="flex items-center gap-3 text-sm">
              <Switch
                checked={draft.featured}
                onCheckedChange={(featured) => setDraft({ ...draft, featured })}
              />
              Feature on the home page
            </label>
          </>
        ) : null}
      </Modal>
    </Panel>
  );
}
