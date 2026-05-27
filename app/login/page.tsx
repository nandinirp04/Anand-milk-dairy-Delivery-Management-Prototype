"use client";

import Link from "next/link";
import { ShieldCheck, Truck } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-dairy-wash px-4 py-10">
      <section className="w-full max-w-lg rounded-lg border border-dairy-line bg-white p-6 shadow-sm">
        <p className="small-label">Anand Milk Dairy</p>
        <h1 className="mt-2 text-2xl font-bold text-dairy-ink">Sign in</h1>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link className="flex min-h-28 flex-col justify-between rounded-lg border border-dairy-line p-4 text-dairy-ink hover:border-dairy-green hover:bg-dairy-mint" href="/admin/login/sign-in">
            <ShieldCheck aria-hidden="true" className="text-dairy-green" size={24} />
            <span className="text-sm font-bold">Admin Login</span>
          </Link>
          <Link className="flex min-h-28 flex-col justify-between rounded-lg border border-dairy-line p-4 text-dairy-ink hover:border-dairy-green hover:bg-dairy-mint" href="/driver/login/sign-in">
            <Truck aria-hidden="true" className="text-dairy-green" size={24} />
            <span className="text-sm font-bold">Driver Login</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
