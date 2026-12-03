"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AdminLoginSignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(result?.error ?? "Sign in failed.");
        return;
      }
      const requestedPath = new URLSearchParams(window.location.search).get("next");
      let destination = "/Dashboard";
      if (requestedPath) {
        const safeUrl = new URL(requestedPath, window.location.origin);
        if (safeUrl.origin === window.location.origin) {
          destination = `${safeUrl.pathname}${safeUrl.search}${safeUrl.hash}`;
        }
      }
      router.replace(destination);
    } catch {
      setError("Unable to sign in. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-lg border border-dairy-line bg-white p-6 shadow-sm">
        <Image alt="Anand Milk Dairy" className="mx-auto mb-4 h-20 w-32 object-contain" height={1024} priority src="/images/anand-milk-dairy-logo.jpeg" width={1536} />
        <h1 className="text-2xl font-bold text-dairy-ink">Admin Sign In</h1>
        <label className="mt-6 block">
          <span className="text-sm font-semibold text-dairy-ink">Email or Username</span>
          <input autoComplete="username" className="mt-2 h-11 w-full rounded-md border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setEmail(event.target.value)} placeholder="Admin email or username" required type="text" value={email} />
        </label>
        <label className="mt-4 block">
          <span className="text-sm font-semibold text-dairy-ink">Password</span>
          <input autoComplete="current-password" className="mt-2 h-11 w-full rounded-md border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setPassword(event.target.value)} placeholder="Password" required type="password" value={password} />
        </label>
        {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}
        <button disabled={submitting} type="submit" className="mt-6 h-11 w-full rounded-md bg-dairy-green px-4 text-sm font-bold text-white hover:bg-dairy-green/90 disabled:opacity-60">{submitting ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}

