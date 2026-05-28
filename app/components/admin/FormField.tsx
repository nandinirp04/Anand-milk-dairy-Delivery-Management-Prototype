export function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-black text-dairy-ink">{label}</span>
      {children}
      {error ? <span className="text-xs font-bold text-red-600">{error}</span> : null}
    </label>
  );
}

export const inputClassName =
  "min-h-12 w-full rounded-xl border border-dairy-line bg-white px-4 text-sm font-bold text-dairy-ink outline-none transition placeholder:text-dairy-muted focus:border-dairy-green focus:ring-4 focus:ring-dairy-green/10";
