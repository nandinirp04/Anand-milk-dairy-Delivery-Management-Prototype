"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuthStore } from "@/app/store/useAuthStore";

export default function DriverLoginSignInPage() {
  const router = useRouter();
  const setDriverSession = useAuthStore((state) => state.setDriverSession);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/driver/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setError(result?.error ?? "Sign in failed.");
        return;
      }
      setDriverSession(result.driver.driverId);
      const requestedPath = new URLSearchParams(window.location.search).get("next") ?? "";
      const destination = requestedPath.startsWith("/driver/") && !requestedPath.startsWith("/driver/login/") ? requestedPath : "/driver/dashboard";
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
        <h1 className="text-2xl font-bold text-dairy-ink">Driver Sign In</h1>
        <p className="mt-2 text-sm font-semibold text-dairy-muted">Sign in with your registered driver account.</p>
        <label className="mt-6 block">
              <span className="text-sm font-semibold text-dairy-ink">Username</span>
          <input
            autoComplete="username"
            className="mt-2 h-11 w-full rounded-md border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green"
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Enter username"
            required
            value={username}
          />
        </label>
        <label className="mt-4 block">
          <span className="text-sm font-semibold text-dairy-ink">Password</span>
          <input
            autoComplete="current-password"
            className="mt-2 h-11 w-full rounded-md border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter password"
            type="password"
            required
            value={password}
          />
        </label>
        {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}
        <button disabled={submitting} type="submit" className="mt-6 h-11 w-full rounded-md bg-dairy-green px-4 text-sm font-bold text-white hover:bg-dairy-green/90 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}

