import type { ReactNode } from "react";

type DataTableProps = {
  columns: string[];
  children: ReactNode;
  minWidth?: string;
};

export function DataTable({ columns, children, minWidth = "680px" }: DataTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm" style={{ minWidth }}>
        <thead className="bg-dairy-wash text-xs uppercase tracking-[0.08em] text-dairy-muted">
          <tr>
            {columns.map((column) => (
              <th className="px-5 py-3" key={column}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-dairy-line">{children}</tbody>
      </table>
    </div>
  );
}
