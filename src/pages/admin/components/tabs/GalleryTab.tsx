import React from "react";
import { Plus, Edit, Trash } from "lucide-react";
import { IGalleryItem } from "../../../../types";
import { EmptyState } from "../common/EmptyState";

interface Props {
  items: IGalleryItem[];
  onCreate: () => void;
  onEdit: (item: IGalleryItem) => void;
  onDelete: (id: string, label: string) => void;
}

export const GalleryTab: React.FC<Props> = ({
  items,
  onCreate,
  onEdit,
  onDelete,
}) => (
  <div className="space-y-6">
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-fadeIn">
      <div>
        <h2 className="text-sm sm:text-base font-black text-slate-900 uppercase">
          Koleksi Galeri Kegiatan
        </h2>
        <p className="text-[10px] text-slate-500 mt-1">
          Suntikkan foto-foto dokumentasi terbaru guna memperindah portofolio
          Sentra Halal UMP.
        </p>
      </div>
      <button
        onClick={onCreate}
        className="flex items-center gap-2 bg-[#003da5] text-white hover:bg-[#002d7a] font-bold px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider shadow-xs cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Foto Galeri Baru</span>
      </button>
    </div>

    {items.length === 0 ? (
      <EmptyState message="Belum ada foto galeri yang diunggah. Defaults fallback di profil akan tampil." />
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((ga) => (
          <div
            key={ga._id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow duration-200 text-xs"
          >
            <div className="h-40 bg-slate-100 relative group overflow-hidden">
              <img
                src={ga.url}
                alt={ga.label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-200"
              />
              <div className="absolute inset-x-0 bottom-0 bg-slate-900/70 p-3 flex items-end">
                <p className="font-bold text-white text-[11px] leading-tight truncate">
                  {ga.label}
                </p>
              </div>
            </div>
            <div className="p-3 border-t border-slate-100 flex justify-end gap-1.5 font-bold">
              <button
                onClick={() => onEdit(ga)}
                className="p-1.5 bg-slate-50 hover:bg-slate-100 border text-slate-700 rounded-lg inline-flex items-center gap-1 cursor-pointer"
              >
                <Edit className="h-3 w-3" />
                <span>Ubah</span>
              </button>
              <button
                onClick={() => onDelete(ga._id!, ga.label)}
                className="p-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 rounded-lg inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash className="h-3 w-3" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
