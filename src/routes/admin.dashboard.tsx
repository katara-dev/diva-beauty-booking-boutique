import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  Clock,
  ExternalLink,
  Gift,
  LayoutDashboard,
  LogOut,
  Package,
  RotateCcw,
  Scissors,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Appointments } from "@/components/admin/Appointments";
import { Offers } from "@/components/admin/Offers";
import { Overview } from "@/components/admin/Overview";
import { Packages } from "@/components/admin/Packages";
import { Schedule } from "@/components/admin/Schedule";
import { Services } from "@/components/admin/Services";
import { Team } from "@/components/admin/Team";
import { Emblem } from "@/components/site/SiteLayout";
import { adminSignOut, isAdminSignedIn } from "@/lib/admin-auth";
import { resetDb, useDb } from "@/lib/store";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "appointments", label: "Appointments", Icon: CalendarDays },
  { id: "services", label: "Services", Icon: Scissors },
  { id: "packages", label: "Packages", Icon: Package },
  { id: "team", label: "Team", Icon: Users },
  { id: "schedule", label: "Schedule", Icon: Clock },
  { id: "offers", label: "Offers", Icon: Gift },
] as const;
type TabId = (typeof tabs)[number]["id"];

export const Route = createFileRoute("/admin/dashboard")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Admin Dashboard | DivaÉ" },
      { name: "description", content: "Manage DivaÉ services, packages, appointments, team and offers." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const db = useDb();
  const [ready, setReady] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Demo sign-in lives in the browser, so the check runs after the page loads.
  useEffect(() => {
    if (isAdminSignedIn()) setReady(true);
    else void navigate({ to: "/admin/login", replace: true });
  }, [navigate]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Emblem className="h-16 animate-pulse" />
      </div>
    );
  }

  const tab: TabId = tabs.find((t) => t.id === search.tab)?.id ?? "overview";
  const open = (id: TabId) => void navigate({ to: "/admin/dashboard", search: { tab: id } });

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="bg-espresso text-background lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:block lg:px-6 lg:py-8">
          <div className="flex items-center gap-3">
            <Emblem className="h-10" />
            <div>
              <p className="font-display text-2xl leading-none font-medium tracking-[0.04em] text-gold">
                DivaÉ
              </p>
              <p className="mt-1 text-[0.6rem] uppercase tracking-[0.3em] text-background/60">Admin</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              adminSignOut();
              void navigate({ to: "/admin/login" });
            }}
            className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-background/75 hover:text-gold lg:hidden"
          >
            <LogOut className="size-4" strokeWidth={1.25} /> Sign out
          </button>
        </div>
        <nav
          aria-label="Admin sections"
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0"
        >
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => open(id)}
              aria-current={tab === id ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors",
                tab === id ? "bg-gold text-espresso" : "text-background/75 hover:bg-background/10",
              )}
            >
              <Icon className="size-4" strokeWidth={1.25} />
              {label}
            </button>
          ))}
        </nav>
        <div className="hidden space-y-1 border-t border-background/15 p-3 text-sm lg:block">
          <Link to="/" className="flex items-center gap-3 px-4 py-2.5 text-background/75 hover:text-gold">
            <ExternalLink className="size-4" strokeWidth={1.25} /> View website
          </Link>
          <button
            type="button"
            onBlur={() => setConfirmReset(false)}
            onClick={() => {
              if (!confirmReset) return setConfirmReset(true);
              resetDb();
              setConfirmReset(false);
              toast.success("Demo data restored.");
            }}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-background/75 hover:text-gold"
          >
            <RotateCcw className="size-4" strokeWidth={1.25} />
            {confirmReset ? "Click again to confirm" : "Restore demo data"}
          </button>
          <button
            type="button"
            onClick={() => {
              adminSignOut();
              void navigate({ to: "/admin/login" });
            }}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-background/75 hover:text-gold"
          >
            <LogOut className="size-4" strokeWidth={1.25} /> Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 px-5 py-8 md:px-10 md:py-12">
        <div className="mx-auto max-w-5xl">
          <p className="mb-6 border border-dashed border-gold/60 bg-card px-4 py-2.5 text-xs text-muted-foreground">
            Demo mode: changes are kept in this browser only and are not shared with other devices.
          </p>
          {tab === "overview" ? <Overview db={db} onOpen={open} /> : null}
          {tab === "appointments" ? <Appointments db={db} /> : null}
          {tab === "services" ? <Services db={db} /> : null}
          {tab === "packages" ? <Packages db={db} /> : null}
          {tab === "team" ? <Team db={db} /> : null}
          {tab === "schedule" ? <Schedule db={db} /> : null}
          {tab === "offers" ? <Offers db={db} /> : null}
          <div className="mt-10 flex flex-wrap gap-6 border-t border-border pt-6 text-xs uppercase tracking-[0.18em] lg:hidden">
            <Link to="/" className="hover:text-bronze">
              View website
            </Link>
            <button
              type="button"
              className="uppercase tracking-[0.18em] hover:text-bronze"
              onClick={() => {
                resetDb();
                toast.success("Demo data restored.");
              }}
            >
              Restore demo data
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
