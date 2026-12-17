import React from "react";

const STYLES: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700",
  pending: "bg-amber-50 text-amber-700",
  revision: "bg-orange-50 text-orange-700",
};

const LABELS: Record<string, string> = {
  revision: "Menunggu Perbaikan",
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => (
  <span
    className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${STYLES[status] ?? STYLES.pending}`}
  >
    {LABELS[status] ?? status}
  </span>
);
