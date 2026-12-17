"use client";

import React from "react";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { SortConfig } from "@/lib/sort";

interface SortableHeaderProps<K extends string> {
  label: string;
  sortKey: K;
  sortConfig: SortConfig<K> | null;
  onSort: (key: K) => void;
  className?: string;
  align?: "left" | "center" | "right";
}

/**
 * Clickable table column header (<th>) with sort direction indicator.
 */
export default function SortableHeader<K extends string>({
  label,
  sortKey,
  sortConfig,
  onSort,
  className = "py-3.5 px-6",
  align = "left",
}: SortableHeaderProps<K>) {
  const isActive = sortConfig?.key === sortKey;
  const direction = isActive ? sortConfig.direction : null;

  const justifyClass =
    align === "right"
      ? "justify-end"
      : align === "center"
      ? "justify-center"
      : "justify-start";

  return (
    <th className={className}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider cursor-pointer select-none transition hover:text-indigo-600 ${justifyClass} ${
          isActive ? "text-indigo-600" : ""
        }`}
        title={`Sort by ${label}`}
      >
        <span>{label}</span>
        {direction === "asc" ? (
          <ArrowUp className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
        ) : direction === "desc" ? (
          <ArrowDown className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
        ) : (
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 opacity-70 shrink-0" />
        )}
      </button>
    </th>
  );
}
