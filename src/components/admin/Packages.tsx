import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Switch } from "@/components/ui/switch";
import { packageTypeLabels } from "@/data/seed";
import { formatINR, packageSavings } from "@/lib/booking";
import { newId, updateDb } from "@/lib/store";
import type { Db, Package, PackageType } from "@/lib/types";

import { CheckList, DeleteButton, Empty, Field, Modal, Panel, Pill, inputCls, smallBtn } from "./ui";

interface Draft {
  id: string | null;
  name: string;
  type: PackageType;
  description: string;
  serviceIds: string[];
  price: string;
  featured: boolean;
}

const types = Object.keys(packageTypeLabels) as PackageType[];

export function Packages({ db }: { db: Db }) {
  const [draft, setDraft] = useState<Draft | null>(null);

  const sumOf = (ids: string[]) =>
    ids.reduce((sum, id) => sum + (db.services.find((s) => s.id === id)?.price ?? 0), 0);

  const edit = (p: Package): Draft => ({
    id: p.id,
    name: p.name,
    type: p.type,
    description: p.description,
    serviceIds: p.serviceIds,
    price: String(p.price),
    featured: Boolean(p.featured),
  });

  function save() {
    if (!draft) return;
    const price = Number(draft.price);
    if (draft.name.trim().length < 2) return void toast.error("Please enter a package name.");
    if (draft.serviceIds.length === 0) return void toast.error("Choose at least one service.");
    if (!Number.isFinite(price) || price < 0 || draft.price === "")
      return void toast.error("Please enter a valid package price.");
    const fields = {
      name: draft.name.trim(),
      type: draft.type,
      description: draft.description.trim(),
      serviceIds: draft.serviceIds,
      originalPrice: Math.max(sumOf(draft.serviceIds), Math.round(price)),
      price: Math.round(price),
      featured: draft.featured,
    };
    updateDb((d) => ({
      ...d,
      packages: draft.id
        ? d.packages.map((p) => (p.id === draft.id ? { ...p, ...fields } : p))
        : [...d.packages, { id: newId("pkg"), ...fields }],
    }));
    toast.success(draft.id ? "Package updated." : "Package added.");
    setDraft(null);
  }

  return (
    <Panel
      title="Packages"
      hint="Bundle services at a combined price. The saving is worked out from the services' menu prices."
      action={
        <button
          type="button"
          className="btn-luxe min-h-10 px-5"
          onClick={() =>
            setDraft({ id: null, name: "", type: "combo", description: "", serviceIds: [], price: "", featured: false })
          }
        >
          <Plus className="size-4" /> Add package
        </button>
      }
    >
      <div className="space-y-2">
        {db.packages.length === 0 ? <Empty>No packages yet.</Empty> : null}
        {db.packages.map((p) => (
          <div
            key={p.id}
            className="grid gap-4 border border-border bg-card px-5 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-xl">{p.name}</p>
                <Pill tone="muted">{packageTypeLabels[p.type]}</Pill>
                {p.featured ? <Pill tone="gold">Featured</Pill> : null}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {p.serviceIds.length} services · <span className="text-foreground">{formatINR(p.price)}</span>
                {packageSavings(p) > 0 ? ` · saves ${formatINR(packageSavings(p))}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={smallBtn} onClick={() => setDraft(edit(p))}>
                Edit
              </button>
              <DeleteButton
                onDelete={() => {
                  updateDb((d) => ({ ...d, packages: d.packages.filter((x) => x.id !== p.id) }));
                  toast.success("Package removed.");
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={draft !== null}
        onClose={() => setDraft(null)}
        title={draft?.id ? "Edit package" : "Add package"}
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
            <Field label="Type">
              <select
                className={inputCls}
                value={draft.type}
                onChange={(e) => setDraft({ ...draft, type: e.target.value as PackageType })}
              >
                {types.map((t) => (
                  <option key={t} value={t}>
                    {packageTypeLabels[t]}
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
            <div>
              <p className="mb-1.5 text-[0.68rem] uppercase tracking-[0.18em] text-muted-foreground">
                Included services
              </p>
              <CheckList
                options={db.services.map((s) => ({ id: s.id, label: `${s.name} — ${formatINR(s.price)}` }))}
                value={draft.serviceIds}
                onChange={(serviceIds) => setDraft({ ...draft, serviceIds })}
              />
              <p className="mt-2 text-sm text-muted-foreground">
                Menu price of the selection: {formatINR(sumOf(draft.serviceIds))}
              </p>
            </div>
            <Field label="Package price (₹)">
              <input
                className={inputCls}
                type="number"
                min={0}
                value={draft.price}
                onChange={(e) => setDraft({ ...draft, price: e.target.value })}
              />
            </Field>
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
