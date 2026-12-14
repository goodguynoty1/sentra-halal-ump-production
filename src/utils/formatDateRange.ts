import { formatDate } from "./formatDate";

/**
 * Rentang tanggal ringkas dalam bahasa Indonesia:
 *  - hari sama          -> "22 September 2026"
 *  - bulan sama         -> "22 – 24 September 2026"
 *  - bulan berbeda      -> "30 September – 2 Oktober 2026"
 *  - tahun berbeda      -> "30 Desember 2026 – 2 Januari 2027"
 */
export const formatDateRange = (start: string, end: string): string => {
  const a = new Date(start);
  const b = new Date(end);
  const full = { day: "numeric", month: "long", year: "numeric" } as const;

  if (a.toDateString() === b.toDateString()) return formatDate(start, full);

  const sameYear = a.getFullYear() === b.getFullYear();
  const sameMonth = sameYear && a.getMonth() === b.getMonth();

  if (sameMonth) return `${a.getDate()} – ${formatDate(end, full)}`;
  if (sameYear) {
    return `${formatDate(start, { day: "numeric", month: "long" })} – ${formatDate(end, full)}`;
  }
  return `${formatDate(start, full)} – ${formatDate(end, full)}`;
};
