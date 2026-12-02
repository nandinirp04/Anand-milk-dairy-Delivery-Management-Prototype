"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuthStore } from "@/src/infrastructure/store/zustand-adapters";
import { useDriverStore } from "@/app/store/useDriverStore";

export default function DriverLoginSignInPage() {
  const router = useRouter();
  const loginDriver = useAuthStore((state) => state.loginDriver);
  const drivers = useDriverStore((state) => state.drivers);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!loginDriver(username, password)) {
      setError("Invalid driver name or password.");
      return;
    }
    router.push("/driver/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-lg border border-dairy-line bg-white p-6 shadow-sm">
        <Image alt="Anand Milk Dairy" className="mx-auto mb-4 h-20 w-32 object-contain" height={1024} priority src="/images/anand-milk-dairy-logo.jpeg" width={1536} />
        <h1 className="text-2xl font-bold text-dairy-ink">Driver Sign In</h1>
        <p className="mt-2 text-sm font-semibold text-dairy-muted">Driver account sign-in is not connected to database credentials yet.</p>
        <label className="mt-6 block">
              <span className="text-sm font-semibold text-dairy-ink">Username</span>
          <input
            autoComplete="username"
            className="mt-2 h-11 w-full rounded-md border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green"
            disabled={!drivers.length}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Enter driver name"
            value={username}
          />
        </label>
        <label className="mt-4 block">
          <span className="text-sm font-semibold text-dairy-ink">Password</span>
          <input
            autoComplete="current-password"
            className="mt-2 h-11 w-full rounded-md border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green"
            disabled={!drivers.length}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter password"
            type="password"
            value={password}
          />
        </label>
        {!drivers.length ? <p className="mt-3 text-sm font-bold text-dairy-muted">Database driver accounts are not available to the sign-in page yet.</p> : null}
        {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}
        <button disabled={!drivers.length} type="submit" className="mt-6 h-11 w-full rounded-md bg-dairy-green px-4 text-sm font-bold text-white hover:bg-dairy-green/90 disabled:cursor-not-allowed disabled:opacity-50">Sign in</button>
      </form>
    </main>
  );
}

