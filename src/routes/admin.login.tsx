import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { Emblem, Strapline } from "@/components/site/SiteLayout";
import { DEMO_ADMIN, adminSignIn, isAdminSignedIn } from "@/lib/admin-auth";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Admin Login | DivaÉ" },
      { name: "description", content: "Sign in to manage the DivaÉ studio." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLogin,
});

const inputCls =
  "mt-1.5 h-12 w-full border border-input bg-background px-4 text-sm outline-hidden transition-colors focus:border-bronze";

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAdminSignedIn()) void navigate({ to: "/admin/dashboard", replace: true });
  }, [navigate]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (adminSignIn(email, password)) {
      void navigate({ to: "/admin/dashboard" });
    } else {
      setError("That email and password do not match. Please try again.");
    }
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="hidden flex-col items-center justify-center bg-espresso p-12 text-center text-background lg:flex">
        <Emblem className="h-32" />
        <p className="mt-8 font-display text-6xl font-medium tracking-[0.04em] text-gold">DivaÉ</p>
        <Strapline className="mt-5 text-background/70" />
      </div>
      <div className="flex flex-col justify-center px-5 py-12 md:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Emblem className="h-14 lg:hidden" />
          <p className="eyebrow mt-6 lg:mt-0">Studio Management</p>
          <h1 className="mt-4 text-5xl">Admin sign in</h1>
          <div className="gold-rule mt-6" />
          <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
            <label className="block text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Email
              <input
                type="email"
                autoComplete="username"
                required
                className={inputCls}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="block text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Password
              <input
                type="password"
                autoComplete="current-password"
                required
                className={inputCls}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <button type="submit" className="btn-luxe w-full">
              Sign in
            </button>
          </form>
          <div className="mt-8 border border-dashed border-gold/60 bg-card p-4 text-sm text-muted-foreground">
            <p className="text-foreground">Demo access</p>
            <p className="mt-1">Email: {DEMO_ADMIN.email}</p>
            <p>Password: {DEMO_ADMIN.password}</p>
            <button
              type="button"
              className="mt-2 text-xs uppercase tracking-[0.18em] underline underline-offset-4 hover:text-bronze"
              onClick={() => {
                setEmail(DEMO_ADMIN.email);
                setPassword(DEMO_ADMIN.password);
                setError("");
              }}
            >
              Fill these in
            </button>
          </div>
          <Link
            to="/"
            className="mt-8 inline-block text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-bronze"
          >
            ← Back to the website
          </Link>
        </div>
      </div>
    </div>
  );
}
