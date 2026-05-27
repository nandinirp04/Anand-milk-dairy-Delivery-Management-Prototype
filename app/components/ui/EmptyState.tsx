import type { LucideIcon } from "lucide-react";

export function EmptyState({
  title,
  text,
  icon: Icon,
}: {
  title: string;
  text: string;
  icon: LucideIcon;
}) {
  return (
    <div className="panel flex flex-col items-center justify-center p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-dairy-wash text-dairy-green">
        <Icon aria-hidden="true" size={24} />
      </div>
      <p className="mt-4 font-bold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-dairy-muted">{text}</p>
    </div>
  );
}
