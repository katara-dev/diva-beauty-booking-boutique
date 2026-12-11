import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a New Password | DivaÉ" },
      { name: "description", content: "Choose a new password for your DivaÉ account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

const inputCls =
  "mt-1.5 h-12 w-full border border-input bg-background px-4 text-sm outline-hidden transition-colors focus:border-bronze";

function ResetPassword() {
  const navigate = useNavigate();
  const { ready, session } = useSession();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== again) return setError("The two passwords do not match.");
    setError("");
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) return setError(err.message);
    toast.success("Your password has been changed.");
    void navigate({ to: "/account", replace: true });
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-md px-5 py-14 md:py-20">
        <p className="eyebrow">Your DivaÉ account</p>
        <h1 className="mt-4 text-4xl md:text-5xl">Choose a new password</h1>
        <div className="gold-rule mt-6" />
        {!ready ? (
          <Loader2 className="mt-10 size-6 animate-spin text-bronze" />
        ) : !session ? (
          <div className="mt-8 border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            <p>This reset link is no longer valid. Please request a new one from the sign-in page.</p>
            <Link to="/auth" className="btn-luxe mt-5">
              Go to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={(e) => void submit(e)} className="mt-8 space-y-5" noValidate>
            <label className="block text-xs uppercase tracking-[0.18em] text-muted-foreground">
              New password
              <input className={inputCls} type="password" autoComplete="new-password" maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label className="block text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Repeat new password
              <input className={inputCls} type="password" autoComplete="new-password" maxLength={72} value={again} onChange={(e) => setAgain(e.target.value)} />
            </label>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <button type="submit" className="btn-luxe w-full" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null} Save new password
            </button>
          </form>
        )}
      </div>
    </SiteLayout>
  );
}
