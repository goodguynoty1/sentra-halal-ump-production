import { IBatch } from "../types";

export type BatchStatus = "not_started" | "open" | "closed" | "full";

export const getBatchStatus = (b: IBatch): BatchStatus => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(b.startDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(b.endDate);
  end.setHours(23, 59, 59, 999);

  if (today < start) return "not_started";
  if (today > end) return "closed";
  if (Number(b.registered || 0) >= Number(b.quota || 0)) return "full";
  return b.status === "open" ? "open" : "closed";
};

export const BATCH_STATUS_UI: Record<
  BatchStatus,
  { label: string; badgeClass: string }
> = {
  not_started: {
    label: "Belum Dibuka",
    badgeClass: "bg-blue-50 text-blue-700 border border-blue-200/50",
  },
  open: {
    label: "Buka",
    badgeClass: "bg-emerald-50 text-emerald-700 border border-emerald-200/50",
  },
  full: {
    label: "Kuota Penuh",
    badgeClass: "bg-amber-50 text-amber-700 border border-amber-200/50",
  },
  closed: {
    label: "Tutup",
    badgeClass: "bg-red-50 text-red-700 border border-red-200/50",
  },
};
