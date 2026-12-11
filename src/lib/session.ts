// The one place that listens to customer sign-in changes. Components read it with useSession().
import type { Session } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";

import { supabase } from "@/integrations/supabase/client";

interface SessionState {
  ready: boolean;
  session: Session | null;
}

const serverState: SessionState = { ready: false, session: null };
let state: SessionState = serverState;
let started = false;
const listeners = new Set<() => void>();
const identityListeners = new Set<(signedIn: boolean) => void>();

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  supabase.auth.onAuthStateChange((event, session) => {
    state = { ready: true, session };
    listeners.forEach((l) => l());
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
      identityListeners.forEach((l) => l(event !== "SIGNED_OUT"));
    }
  });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSession(): SessionState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => serverState,
  );
}

/** Called by the root layout to refresh pages when someone signs in or out. */
export function onIdentityChange(listener: (signedIn: boolean) => void) {
  start();
  identityListeners.add(listener);
  return () => {
    identityListeners.delete(listener);
  };
}

/** Where to go after signing in. Only these in-site pages are allowed. */
export const afterSignInPages = ["/account", "/booking"] as const;
export type AfterSignInPage = (typeof afterSignInPages)[number];
const REDIRECT_KEY = "divae-after-sign-in";

export function rememberAfterSignIn(page: AfterSignInPage) {
  window.sessionStorage.setItem(REDIRECT_KEY, page);
}

export function takeAfterSignIn(): AfterSignInPage {
  const saved = window.sessionStorage.getItem(REDIRECT_KEY);
  window.sessionStorage.removeItem(REDIRECT_KEY);
  return afterSignInPages.find((p) => p === saved) ?? "/account";
}
