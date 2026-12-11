import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CalendarDays, Loader2, LogOut } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, formatDuration, formatINR, formatTime } from "@/lib/booking";
import { cancelBooking, myBookingsQuery, profileQuery, saveProfile, type CustomerBooking } from "@/lib/customer";
import { updateDb } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "My Account | DivaÉ" },
      { name: "description", content: "Your DivaÉ bookings and saved details." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

const inputCls =
  "mt-1.5 h-12 w-full border border-input bg-background px-4 text-sm outline-hidden transition-colors focus:border-bronze";
const labelCls = "block text-xs uppercase tracking-[0.18em] text-muted-foreground";

const statusLabel = { upcoming: "Upcoming", completed: "Completed", cancelled: "Cancelled" } as const;

function AccountPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profile = useQuery(profileQuery(user.id));
  const bookings = useQuery(myBookingsQuery(user.id));
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (profile.data) {
      setName(profile.data.fullName);
      setPhone(profile.data.phone);
    }
  }, [profile.data]);

  const save = useMutation({
    mutationFn: () => saveProfile(user.id, name.trim(), phone.trim()),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
      toast.success("Your details are saved.");
    },
    onError: () => toast.error("We could not save your details. Please try again."),
  });

  const cancel = useMutation({
    mutationFn: (b: CustomerBooking) => cancelBooking(b.rowId),
    onSuccess: (_d, b) => {
      // Keep the studio's list on this device in step with the customer's cancellation.
      updateDb((d) => ({
        ...d,
        appointments: d.appointments.map((a) =>
          a.id === b.appointment.id ? { ...a, status: "cancelled" as const } : a,
        ),
      }));
      setConfirmId(null);
      void queryClient.invalidateQueries({ queryKey: ["my-bookings", user.id] });
      toast.success("Your booking has been cancelled.");
    },
    onError: () => toast.error("We could not cancel this booking. Please try again."),
  });

  function submitProfile(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return void toast.error("Please enter your full name.");
    if (phone.trim() && !/^[+\d][\d\s-]{7,17}$/.test(phone.trim())) {
      return void toast.error("Please enter a valid phone number.");
    }
    save.mutate();
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl px-5 py-12 md:px-10 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">My account</p>
            <h1 className="mt-3 text-4xl md:text-5xl">
              {profile.data?.fullName ? `Hello, ${profile.data.fullName.split(" ")[0]}` : "Welcome"}
            </h1>
            <p className="mt-2 truncate text-sm text-muted-foreground">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] hover:text-bronze"
          >
            <LogOut className="size-4" strokeWidth={1.25} /> Sign out
          </button>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section aria-label="My bookings" className="min-w-0">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-3xl">My bookings</h2>
              <Link to="/booking" className="btn-luxe min-h-10 px-5">
                Book appointment
              </Link>
            </div>
            {bookings.isPending ? (
              <Loader2 className="mt-8 size-6 animate-spin text-bronze" />
            ) : bookings.isError ? (
              <p role="alert" className="mt-6 text-sm text-destructive">
                We could not load your bookings. Please refresh the page.
              </p>
            ) : bookings.data.length === 0 ? (
              <div className="mt-6 border border-dashed border-border bg-card p-8 text-center">
                <CalendarDays className="mx-auto size-8 text-bronze" strokeWidth={1} />
                <p className="mt-4 font-display text-2xl">No bookings yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Bookings you make while signed in will appear here.
                </p>
              </div>
            ) : (
              <ul className="mt-6 space-y-4">
                {bookings.data.map((b) => {
                  const a = b.appointment;
                  return (
                    <li key={b.rowId} className="border border-border bg-card p-5 md:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-display text-2xl">
                            {formatDate(a.date)} · {formatTime(a.time)}
                          </p>
                          <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                            {a.id} · {formatDuration(a.duration)}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "shrink-0 border px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em]",
                            b.status === "upcoming" && "border-gold text-bronze",
                            b.status === "completed" && "border-border text-foreground",
                            b.status === "cancelled" && "border-border text-muted-foreground line-through",
                          )}
                        >
                          {statusLabel[b.status]}
                        </span>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed">{a.items.map((i) => i.name).join(", ")}</p>
                      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4 text-sm">
                        {[
                          ["Total", formatINR(a.total)],
                          ["Advance (demo)", formatINR(a.advance)],
                          ["Balance", formatINR(a.balance)],
                        ].map(([k, v]) => (
                          <div key={k}>
                            <dt className="text-xs text-muted-foreground">{k}</dt>
                            <dd className="mt-0.5">{v}</dd>
                          </div>
                        ))}
                      </dl>
                      {b.status === "upcoming" ? (
                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.18em]">
                          {confirmId === b.rowId ? (
                            <>
                              <span className="normal-case tracking-normal text-muted-foreground">
                                Cancel this booking?
                              </span>
                              <button
                                type="button"
                                disabled={cancel.isPending}
                                onClick={() => cancel.mutate(b)}
                                className="uppercase tracking-[0.18em] text-destructive underline underline-offset-4"
                              >
                                Yes, cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmId(null)}
                                className="uppercase tracking-[0.18em] underline underline-offset-4"
                              >
                                Keep it
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmId(b.rowId)}
                              className="uppercase tracking-[0.18em] underline underline-offset-4 hover:text-bronze"
                            >
                              Cancel booking
                            </button>
                          )}
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-label="My details">
            <h2 className="text-3xl">My details</h2>
            <p className="mt-2 text-sm text-muted-foreground">Used to fill in your next booking for you.</p>
            <form onSubmit={submitProfile} className="mt-6 space-y-5 border border-border bg-card p-5" noValidate>
              <label className={labelCls}>
                Full name
                <input className={inputCls} autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label className={labelCls}>
                Phone number
                <input className={inputCls} type="tel" autoComplete="tel" maxLength={18} value={phone} onChange={(e) => setPhone(e.target.value)} />
              </label>
              <button type="submit" className="btn-luxe-outline w-full" disabled={save.isPending || profile.isPending}>
                {save.isPending ? <Loader2 className="size-4 animate-spin" /> : null} Save details
              </button>
            </form>
          </section>
        </div>
      </div>
    </SiteLayout>
  );
}
