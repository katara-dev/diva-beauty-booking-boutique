// DEMO authentication only. The check runs in the browser and the credentials are public:
// this is not secure and must be replaced by real sign-in before the site goes live.
const KEY = "divae-demo-admin-session";

export const DEMO_ADMIN = { email: "admin@divae.demo", password: "divae-demo" } as const;

export function isAdminSignedIn(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(KEY) === "1";
}

export function adminSignIn(email: string, password: string): boolean {
  const ok =
    email.trim().toLowerCase() === DEMO_ADMIN.email && password === DEMO_ADMIN.password;
  if (ok) window.localStorage.setItem(KEY, "1");
  return ok;
}

export function adminSignOut() {
  window.localStorage.removeItem(KEY);
}
