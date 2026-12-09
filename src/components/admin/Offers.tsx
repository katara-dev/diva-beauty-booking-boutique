import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Switch } from "@/components/ui/switch";
import { formatDate, formatINR, isOfferValid, toISODate } from "@/lib/booking";
import { newId, updateDb } from "@/lib/store";
import type { Db, Offer } from "@/lib/types";

import { DeleteButton, Empty, Field, Modal, Panel, Pill, inputCls, smallBtn } from "./ui";

type Draft = Omit<Offer, "id" | "value"> & { id: string | null; value: string };

export function Offers({ db }: { db: Db }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const today = toISODate(new Date());

  function save() {
    if (!draft) return;
    const value = Number(draft.value);
    const code = draft.code.trim().toUpperCase();
    if (draft.title.trim().length < 2) return void toast.error("Please enter an offer title.");
    if (!/^[A-Z0-9]{3,20}$/.test(code))
      return void toast.error("The code needs 3–20 letters or numbers, with no spaces.");
    if (db.offers.some((o) => o.code.toUpperCase() === code && o.id !== draft.id))
      return void toast.error("Another offer already uses this code.");
    if (!Number.isFinite(value) || value <= 0) return void toast.error("Please enter a discount value.");
    if (draft.type === "percent" && value > 100)
      return void toast.error("A percentage discount cannot be more than 100.");
    if (!draft.validFrom || !draft.validTo || draft.validFrom > draft.validTo)
      return void toast.error("Please choose valid start and end dates.");
    const { id, ...rest } = draft;
    const fields = { ...rest, title: rest.title.trim(), code, value: Math.round(value) };
    updateDb((d) => ({
      ...d,
      offers: id
        ? d.offers.map((o) => (o.id === id ? { ...o, ...fields } : o))
        : [...d.offers, { id: newId("offer"), ...fields }],
    }));
    toast.success(id ? "Offer updated." : "Offer added.");
    setDraft(null);
  }

  return (
    <Panel
      title="Offers"
      hint="Discount codes guests can enter while booking."
      action={
        <button
          type="button"
          className="btn-luxe min-h-10 px-5"
          onClick={() =>
            setDraft({ id: null, title: "", code: "", type: "percent", value: "10", validFrom: today, validTo: today, active: true })
          }
        >
          <Plus className="size-4" /> Add offer
        </button>
      }
    >
      <div className="space-y-2">
        {db.offers.length === 0 ? <Empty>No offers yet.</Empty> : null}
        {db.offers.map((o) => (
          <div
            key={o.id}
            className="grid gap-4 border border-border bg-card px-5 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-xl">{o.title}</p>
                <Pill tone="blush">{o.code}</Pill>
                {isOfferValid(o, today) ? (
                  <Pill tone="gold">Live</Pill>
                ) : (
                  <Pill tone="muted">{o.active ? "Outside dates" : "Off"}</Pill>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {o.type === "percent" ? `${o.value}% off` : `${formatINR(o.value)} off`} ·{" "}
                {formatDate(o.validFrom)} to {formatDate(o.validTo)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="mr-2 flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                <Switch
                  checked={o.active}
                  aria-label={`${o.title} active`}
                  onCheckedChange={(active) =>
                    updateDb((d) => ({
                      ...d,
                      offers: d.offers.map((x) => (x.id === o.id ? { ...x, active } : x)),
                    }))
                  }
                />
                On
              </label>
              <button
                type="button"
                className={smallBtn}
                onClick={() => setDraft({ ...o, value: String(o.value) })}
              >
                Edit
              </button>
              <DeleteButton
                onDelete={() => {
                  updateDb((d) => ({ ...d, offers: d.offers.filter((x) => x.id !== o.id) }));
                  toast.success("Offer removed.");
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={draft !== null}
        onClose={() => setDraft(null)}
        title={draft?.id ? "Edit offer" : "Add offer"}
        onSubmit={save}
      >
        {draft ? (
          <>
            <Field label="Title">
              <input
                className={inputCls}
                value={draft.title}
                maxLength={60}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Code">
                <input
                  className={`${inputCls} uppercase`}
                  value={draft.code}
                  maxLength={20}
                  onChange={(e) => setDraft({ ...draft, code: e.target.value })}
                />
              </Field>
              <Field label="Discount type">
                <select
                  className={inputCls}
                  value={draft.type}
                  onChange={(e) =>
                    setDraft({ ...draft, type: e.target.value === "fixed" ? "fixed" : "percent" })
                  }
                >
                  <option value="percent">Percentage</option>
                  <option value="fixed">Fixed amount (₹)</option>
                </select>
              </Field>
              <Field label={draft.type === "percent" ? "Value (%)" : "Value (₹)"}>
                <input
                  type="number"
                  min={1}
                  className={inputCls}
                  value={draft.value}
                  onChange={(e) => setDraft({ ...draft, value: e.target.value })}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Valid from">
                <input
                  type="date"
                  className={inputCls}
                  value={draft.validFrom}
                  onChange={(e) => setDraft({ ...draft, validFrom: e.target.value })}
                />
              </Field>
              <Field label="Valid to">
                <input
                  type="date"
                  className={inputCls}
                  value={draft.validTo}
                  onChange={(e) => setDraft({ ...draft, validTo: e.target.value })}
                />
              </Field>
            </div>
            <label className="flex items-center gap-3 text-sm">
              <Switch checked={draft.active} onCheckedChange={(active) => setDraft({ ...draft, active })} />
              Offer is switched on
            </label>
          </>
        ) : null}
      </Modal>
    </Panel>
  );
}
