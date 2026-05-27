"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/src/infrastructure/store/zustand-adapters";

export default function DriverLoginSignInPage() {
  const router = useRouter();
  const loginDriver = useAuthStore((state) => state.loginDriver);
  const [username, setUsername] = useState("rajesh");
  const [password, setPassword] = useState("rajesh123");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!loginDriver(username, password)) {
      setError("Invalid driver username or password.");
      return;
    }
    router.push("/driver/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-lg border border-dairy-line bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-dairy-ink">Driver Sign In</h1>
        <label className="mt-6 block">
          <span className="text-sm font-semibold text-dairy-ink">Username</span>
          <input autoComplete="username" className="mt-2 h-11 w-full rounded-md border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setUsername(event.target.value)} placeholder="rajesh" value={username} />
        </label>
        <label className="mt-4 block">
          <span className="text-sm font-semibold text-dairy-ink">Password</span>
          <input autoComplete="current-password" className="mt-2 h-11 w-full rounded-md border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setPassword(event.target.value)} placeholder="rajesh123" type="password" value={password} />
        </label>
        {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}
        <button type="submit" className="mt-6 h-11 w-full rounded-md bg-dairy-green px-4 text-sm font-bold text-white hover:bg-dairy-green/90">Sign in</button>
      </form>
    </main>
  );
}

