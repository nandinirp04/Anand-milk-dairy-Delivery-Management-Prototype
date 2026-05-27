"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export function BackButton({ label = "Back" }: { label?: string }) {
  const router = useRouter();

  return (
    <button
      className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-lg border border-dairy-line bg-white px-3 text-sm font-black text-dairy-ink shadow-sm hover:border-blue-300 hover:text-blue-700"
      onClick={() => router.back()}
      type="button"
    >
      <ArrowLeft aria-hidden="true" size={16} />
      {label}
    </button>
  );
}
