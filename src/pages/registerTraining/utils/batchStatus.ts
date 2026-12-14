import { IBatch } from "../../../types";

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
