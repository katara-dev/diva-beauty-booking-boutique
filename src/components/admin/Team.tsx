import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Switch } from "@/components/ui/switch";
import { newId, updateDb } from "@/lib/store";
import type { Db, Staff } from "@/lib/types";

import { CheckList, DeleteButton, Empty, Field, Modal, Panel, Pill, dayNames, inputCls, smallBtn } from "./ui";

type Draft = Omit<Staff, "id"> & { id: string | null };

export function Team({ db }: { db: Db }) {
  const [draft, setDraft] = useState<Draft | null>(null);

  function save() {
    if (!draft) return;
    if (draft.name.trim().length < 2) return void toast.error("Please enter a name.");
    if (draft.workingDays.length === 0) return void toast.error("Choose at least one working day.");
    if (draft.categoryIds.length === 0) return void toast.error("Choose at least one speciality.");
    const { id, ...rest } = draft;
    const fields = { ...rest, name: rest.name.trim(), role: rest.role.trim(), bio: rest.bio.trim() };
    updateDb((d) => ({
      ...d,
      staff: id
        ? d.staff.map((p) => (p.id === id ? { ...p, ...fields } : p))
        : [...d.staff, { id: newId("staff"), ...fields }],
    }));
    toast.success(id ? "Team member updated." : "Team member added.");
    setDraft(null);
  }

  return (
    <Panel
      title="Team"
      hint="Who works at the studio, what they do and on which days. Guests can only book active team members."
      action={
        <button
          type="button"
          className="btn-luxe min-h-10 px-5"
          onClick={() =>
            setDraft({
              id: null,
              name: "",
              role: "",
              bio: "",
              categoryIds: db.categories.map((c) => c.id),
              workingDays: [0, 2, 3, 4, 5, 6],
              active: true,
            })
          }
        >
          <Plus className="size-4" /> Add team member
        </button>
      }
    >
      <div className="space-y-2">
        {db.staff.length === 0 ? <Empty>No team members yet.</Empty> : null}
        {db.staff.map((p) => (
          <div
            key={p.id}
            className="grid gap-4 border border-border bg-card px-5 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-xl">{p.name}</p>
                {!p.active ? <Pill tone="muted">Inactive</Pill> : null}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{p.role}</p>
              <p className="mt-1 text-sm">
                {p.workingDays
                  .slice()
                  .sort()
                  .map((d) => (dayNames[d] ?? "").slice(0, 3))
                  .join(" · ")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="mr-2 flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                <Switch
                  checked={p.active}
                  aria-label={`${p.name} active`}
                  onCheckedChange={(active) =>
                    updateDb((d) => ({
                      ...d,
                      staff: d.staff.map((x) => (x.id === p.id ? { ...x, active } : x)),
                    }))
                  }
                />
                Active
              </label>
              <button type="button" className={smallBtn} onClick={() => setDraft({ ...p })}>
                Edit
              </button>
              <DeleteButton
                onDelete={() => {
                  updateDb((d) => ({ ...d, staff: d.staff.filter((x) => x.id !== p.id) }));
                  toast.success("Team member removed.");
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={draft !== null}
        onClose={() => setDraft(null)}
        title={draft?.id ? "Edit team member" : "Add team member"}
        onSubmit={save}
      >
        {draft ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <input
                  className={inputCls}
                  value={draft.name}
                  maxLength={60}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </Field>
              <Field label="Role">
                <input
                  className={inputCls}
                  value={draft.role}
                  maxLength={60}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Short bio">
              <textarea
                className={`${inputCls} h-20 py-2`}
                value={draft.bio}
                maxLength={200}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
              />
            </Field>
            <div>
              <p className="mb-1.5 text-[0.68rem] uppercase tracking-[0.18em] text-muted-foreground">
                Working days
              </p>
              <CheckList
                options={dayNames.map((d, i) => ({ id: String(i), label: d }))}
                value={draft.workingDays.map(String)}
                onChange={(days) => setDraft({ ...draft, workingDays: days.map(Number) })}
              />
            </div>
            <div>
              <p className="mb-1.5 text-[0.68rem] uppercase tracking-[0.18em] text-muted-foreground">
                Specialities
              </p>
              <CheckList
                options={db.categories.map((c) => ({ id: c.id, label: c.name }))}
                value={draft.categoryIds}
                onChange={(categoryIds) => setDraft({ ...draft, categoryIds })}
              />
            </div>
          </>
        ) : null}
      </Modal>
    </Panel>
  );
}
