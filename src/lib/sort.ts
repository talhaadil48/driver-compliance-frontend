export type SortDirection = "asc" | "desc";

export interface SortConfig<K extends string = string> {
  key: K;
  direction: SortDirection;
}

/**
 * Cycles sort state for a column: none -> asc -> desc -> none.
 */
export function getNextSortConfig<K extends string>(
  current: SortConfig<K> | null,
  key: K
): SortConfig<K> | null {
  if (!current || current.key !== key) {
    return { key, direction: "asc" };
  }
  if (current.direction === "asc") {
    return { key, direction: "desc" };
  }
  return null;
}

/**
 * Sorts an array using natural alphanumeric ordering for strings/IDs,
 * numeric ordering for numbers/booleans, and pushes null/empty values to the end.
 */
export function sortRows<T, K extends string>(
  rows: T[],
  sortConfig: SortConfig<K> | null,
  accessor: (row: T, key: K) => string | number | boolean | null | undefined
): T[] {
  if (!sortConfig) return rows;

  const { key, direction } = sortConfig;
  const multiplier = direction === "asc" ? 1 : -1;

  return [...rows].sort((a, b) => {
    const valA = accessor(a, key);
    const valB = accessor(b, key);

    const emptyA = valA === null || valA === undefined || valA === "";
    const emptyB = valB === null || valB === undefined || valB === "";

    if (emptyA && emptyB) return 0;
    if (emptyA) return 1;
    if (emptyB) return -1;

    if (typeof valA === "number" && typeof valB === "number") {
      return (valA - valB) * multiplier;
    }

    if (typeof valA === "boolean" && typeof valB === "boolean") {
      return ((valA ? 1 : 0) - (valB ? 1 : 0)) * multiplier;
    }

    return (
      String(valA).localeCompare(String(valB), undefined, {
        numeric: true,
        sensitivity: "base",
      }) * multiplier
    );
  });
}
