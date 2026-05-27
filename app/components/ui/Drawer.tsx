"use client";

import type { ReactNode } from "react";

type DrawerProps = {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function Drawer({ title, open, onClose, children }: DrawerProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/30">
      <aside className="ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-dairy-line px-5 py-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button className="text-sm font-bold text-dairy-muted" onClick={onClose} type="button">
            Close
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>
  );
}
