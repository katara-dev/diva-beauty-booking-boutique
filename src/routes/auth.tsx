import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";

import { GoogleButton } from "@/components/site/GoogleButton";
import { SiteLayout } from "@/components/site/SiteLayout";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/seo";
import { afterSignInPages, rememberAfterSignIn, takeAfterSignIn, useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ redirect: z.string().optional() }),
  head: () => ({
    meta: [
      ...pageHead("Sign In", "Sign in or create your DivaÉ account to see and manage your bookings.").meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

const inputCls =
  "mt-1.5 h-12 w-full border border-input bg-background px-4 text-sm outline-hidden transition-colors focus:border-bronze";
const labelCls = "block text-xs uppercase tracking-[0.18em] text-muted-foreground";

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{7,17}$/, "Please enter a valid phone number."),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  password: z.string().min(8, "Use at least 8 characters.").max(72),
});

type Mode = "signin" | "signup" | "forgot";

function AuthPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const { ready, session } = useSession();
  const [mode, setMode] = useState<Mode>("signin");
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<"confirm" | "reset" | null>(null);

  // Remember where the visitor was heading, so Google's round trip can return them there.
  useEffect(() => {
    const target = afterSignInPages.find((p) => p === search.redirect);
    if (target) rememberAfterSignIn(target);
  }, [search.redirect]);

  useEffect(() => {
    if (ready && session) void navigate({ to: takeAfterSignIn(), replace: true });
  }, [ready, session, navigate]);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setSent(null);
  }

  async function google() {
    setError("");
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.redirected) return;
    setBusy(false);
    if (result.error) setError("Google sign-in did not complete. Please try again.");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const email = form.email.trim();

    if (mode === "forgot") {
      if (!z.string().email().safeParse(email).success) return setError("Please enter a valid email address.");
      setBusy(true);
      const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      if (err) return setError("We could not send the reset email. Please try again in a moment.");
      return setSent("reset");
    }

    if (mode === "signin") {
      if (!email || !form.password) return setError("Please enter your email and password.");
      setBusy(true);
      const { error: err } = await supabase.auth.signInWithPassword({ email, password: form.password });
      setBusy(false);
      if (err) {
        setError(
          /confirm/i.test(err.message)
            ? "Please confirm your email first — check your inbox for our link."
            : "That email and password do not match. Please try again.",
        );
      }
      return;
    }

    const parsed = signUpSchema.safeParse(form);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Please check your details.");
    setBusy(true);
    const { data, error: err } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
        data: { full_name: parsed.data.name, phone: parsed.data.phone },
      },
    });
    setBusy(false);
    if (err) {
      return setError(
        /registered|exists/i.test(err.message)
          ? "An account with this email already exists. Please sign in instead."
          : err.message,
      );
    }
    // An address that is already registered comes back with no identities.
    if (data.user && data.user.identities?.length === 0) {
      return setError("An account with this email already exists. Please sign in instead.");
    }
    if (!data.session) setSent("confirm");
  }

  const heading = mode === "signin" ? "Welcome back" : mode === "signup" ? "Create your account" : "Reset your password";

  return (
    <SiteLayout>
      <div className="mx-auto max-w-md px-5 py-14 md:py-20">
        <p className="eyebrow">Your DivaÉ account</p>
        <h1 className="mt-4 text-4xl md:text-5xl">{heading}</h1>
        <div className="gold-rule mt-6" />

        {sent ? (
          <div className="mt-8 border border-gold bg-card p-6 text-center">
            <MailCheck className="mx-auto size-10 text-bronze" strokeWidth={1} />
            <p className="mt-4 font-display text-2xl">Check your email</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {sent === "confirm"
                ? `We have sent a confirmation link to ${form.email.trim()}. Open it to finish creating your account.`
                : `If ${form.email.trim()} has an account, a link to set a new password is on its way.`}
            </p>
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className="mt-5 text-xs uppercase tracking-[0.18em] underline underline-offset-4 hover:text-bronze"
            >
              Back to sign in
            </button>
          </div>
        ) : (
          <>
            {mode !== "forgot" ? (
              <>
                <div className="mt-8 grid grid-cols-2 border border-border" role="tablist">
                  {(["signin", "signup"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="tab"
                      aria-selected={mode === m}
                      onClick={() => switchMode(m)}
                      className={cn(
                        "py-3 text-[0.72rem] uppercase tracking-[0.22em] transition-colors",
                        mode === m ? "bg-espresso text-background" : "bg-card hover:bg-accent/50",
                      )}
                    >
                      {m === "signin" ? "Sign in" : "Create account"}
                    </button>
                  ))}
                </div>
                <div className="mt-6">
                  <GoogleButton label="Continue with Google" onClick={() => void google()} disabled={busy} />
                </div>
                <div className="mt-6 flex items-center gap-4 text-[0.65rem] uppercase tracking-[0.24em] text-muted-foreground">
                  <span className="h-px flex-1 bg-border" /> or with email <span className="h-px flex-1 bg-border" />
                </div>
              </>
            ) : (
              <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                Enter the email you signed up with and we will send you a link to choose a new password.
              </p>
            )}

            <form onSubmit={(e) => void submit(e)} className="mt-6 space-y-5" noValidate>
              {mode === "signup" ? (
                <>
                  <label className={labelCls}>
                    Full name
                    <input className={inputCls} autoComplete="name" maxLength={120} value={form.name} onChange={set("name")} />
                  </label>
                  <label className={labelCls}>
                    Phone number
                    <input className={inputCls} type="tel" autoComplete="tel" maxLength={18} value={form.phone} onChange={set("phone")} />
                  </label>
                </>
              ) : null}
              <label className={labelCls}>
                Email
                <input className={inputCls} type="email" autoComplete="email" maxLength={160} value={form.email} onChange={set("email")} />
              </label>
              {mode !== "forgot" ? (
                <label className={labelCls}>
                  Password
                  <input
                    className={inputCls}
                    type="password"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    maxLength={72}
                    value={form.password}
                    onChange={set("password")}
                  />
                </label>
              ) : null}
              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              <button type="submit" className="btn-luxe w-full" disabled={busy}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : null}
                {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
              </button>
            </form>

            <div className="mt-6 text-center text-xs uppercase tracking-[0.18em] text-muted-foreground">
              {mode === "signin" ? (
                <button type="button" onClick={() => switchMode("forgot")} className="underline underline-offset-4 hover:text-bronze">
                  Forgot your password?
                </button>
              ) : mode === "forgot" ? (
                <button type="button" onClick={() => switchMode("signin")} className="underline underline-offset-4 hover:text-bronze">
                  Back to sign in
                </button>
              ) : null}
            </div>
          </>
        )}

        <p className="mt-10 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          Prefer not to sign in?{" "}
          <Link to="/booking" className="text-bronze underline underline-offset-4">
            Book as a guest
          </Link>
        </p>
      </div>
    </SiteLayout>
  );
}
