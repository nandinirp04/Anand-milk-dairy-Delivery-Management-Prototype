"use client";

type FilterDropdownProps = {
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

export function FilterDropdown({ value, options, onChange }: FilterDropdownProps) {
  return (
    <select
      className="h-11 w-full rounded-lg border border-dairy-line bg-white px-3 text-sm font-semibold outline-none focus:border-dairy-green"
      onChange={(event) => onChange(event.target.value)}
      value={value}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}
