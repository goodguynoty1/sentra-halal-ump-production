import React from "react";
import { IContact } from "../../../../types";
import { EmptyState } from "../common/EmptyState";

interface Props {
  items: IContact[];
  onStatusChange: (id: string, status: "read" | "unread") => void;
  onDelete: (id: string) => void;
}

export const ContactsTab: React.FC<Props> = ({
  items,
  onStatusChange,
  onDelete,
}) => {
  if (items.length === 0)
    return <EmptyState message="Tidak ada pesan masuk." />;

  return (
    <div className="grid grid-cols-1 gap-6">
      {items.map((c) => {
        const isUnread = c.status === "unread";
        return (
          <div
            key={c._id}
            className={`bg-white border rounded-xl p-5 shadow-xs space-y-3 transition-colors ${
              isUnread ? "border-amber-300 bg-amber-50/20" : "border-slate-200"
            }`}
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-2">
              <div>
                <span className="font-bold text-slate-900 text-xs sm:text-sm">
                  {c.name}
                </span>
                <span className="text-[10px] text-slate-400 ml-2 font-mono">
                  {c.email}
                </span>
              </div>

              <div className="flex gap-2 items-center text-[10px] font-mono">
                <span className="text-slate-400">
                  {new Date(c.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                    isUnread
                      ? "bg-amber-100 text-amber-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {c.status}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 italic whitespace-pre-line leading-relaxed">
              "{c.message}"
            </p>

            <div className="flex justify-end items-center gap-2 pt-2 border-t border-slate-100/60 text-[10px] font-semibold">
              {isUnread ? (
                <button
                  onClick={() => onStatusChange(c._id, "read")}
                  className="text-emerald-700 hover:underline cursor-pointer"
                >
                  Tandai Dibaca
                </button>
              ) : (
                <button
                  onClick={() => onStatusChange(c._id, "unread")}
                  className="text-amber-700 hover:underline cursor-pointer"
                >
                  Tandai Belum Dibaca
                </button>
              )}
              <span className="text-slate-300">|</span>
              <button
                onClick={() => onDelete(c._id)}
                className="text-red-600 hover:underline font-bold cursor-pointer"
              >
                Hapus
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
