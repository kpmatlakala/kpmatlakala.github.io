import { useState, type FormEvent } from "react";
import Head from "next/head";
import { signIn } from "next-auth/react";
import { useRouter } from "next/router";
import { ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  const submitPasscode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSigningIn(true);

    try {
      const callbackUrl =
        typeof router.query.callbackUrl === "string"
          ? router.query.callbackUrl
          : "/";
      const result = await signIn("credentials", {
        passcode,
        callbackUrl,
        redirect: false,
      });

      if (!result?.ok || !result.url) {
        setError("Incorrect passcode. Please try again.");
        return;
      }

      await router.replace(result.url);
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <>
      <Head>
        <title>Admin sign in | Kabelo P. Matlakala</title>
      </Head>
      <main className="grid min-h-screen bg-muted/40 text-foreground lg:grid-cols-[minmax(0,1.15fr)_minmax(420px,0.85fr)]">
        <section className="relative hidden overflow-hidden border-r border-border bg-card p-12 lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(to_right,hsl(var(--border)/0.45)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.45)_1px,transparent_1px)] [background-size:32px_32px]" />
          <div className="relative flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground text-background">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="font-semibold">Portfolio Studio</p>
              <p className="text-xs text-muted-foreground">Kabelo P. Matlakala</p>
            </div>
          </div>
          <div className="relative max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Admin workspace
            </p>
            <h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              Shape the portfolio without touching code.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
              Manage public content, section visibility and ordering, and published writing from one secure workspace.
            </p>
          </div>
          <p className="relative text-xs text-muted-foreground">
            Local portfolio administration
          </p>
        </section>

        <section className="flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground text-background">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold">Portfolio Studio</p>
                  <p className="text-xs text-muted-foreground">Secure sign in</p>
                </div>
              </div>
            </div>

            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-card">
              <LockKeyhole className="h-5 w-5" />
            </span>
            <p className="mt-6 text-sm font-medium text-muted-foreground">
              Portfolio admin
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              Enter your passcode
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Enter the workspace passcode to continue.
            </p>

            <form onSubmit={submitPasscode} className="mt-8 space-y-5">
              <label htmlFor="admin-passcode" className="block text-sm font-medium">
                Passcode
                <input
                  autoComplete="current-password"
                  autoFocus
                  id="admin-passcode"
                  onChange={(event) => setPasscode(event.target.value)}
                  required
                  type="password"
                  value={passcode}
                  className="mt-2 h-12 w-full rounded-lg border border-border bg-card px-4 text-foreground outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/10"
                />
              </label>
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                >
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={isSigningIn}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSigningIn ? "Signing in…" : "Open workspace"}
                {!isSigningIn && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          </div>
        </section>
      </main>
    </>
  );
}
