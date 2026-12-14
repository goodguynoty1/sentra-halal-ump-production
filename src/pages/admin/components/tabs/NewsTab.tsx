import React from "react";
import { Plus, Edit, Trash } from "lucide-react";
import { INews } from "../../../../types";
import { EmptyState } from "../common/EmptyState";

interface Props {
  items: INews[];
  onCreate: () => void;
  onEdit: (item: INews) => void;
  onDelete: (id: string) => void;
}

export const NewsTab: React.FC<Props> = ({
  items,
  onCreate,
  onEdit,
  onDelete,
}) => (
  <div className="space-y-6">
    <div className="flex justify-end">
      <button
        onClick={onCreate}
        className="flex items-center gap-1 bg-[#003da5] hover:bg-blue-800 text-white font-bold px-4 py-2.5 rounded-lg text-xs tracking-wider uppercase shadow-xs cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Tulis Berita Baru</span>
      </button>
    </div>

    {items.length === 0 ? (
      <EmptyState message="Belum ada berita yang diterbitkan." />
    ) : (
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[#003da5] font-bold">
                <th className="p-3">Cover</th>
                <th className="p-3">Kategori</th>
                <th className="p-3">Judul Berita</th>
                <th className="p-3">Tanggal Dibuat</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((ns) => (
                <tr
                  key={ns._id}
                  className="border-b border-slate-100 hover:bg-slate-50/50"
                >
                  <td className="p-3">
                    <img
                      src={ns.thumbnail}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-10 w-16 object-cover rounded-md border border-slate-200"
                    />
                  </td>
                  <td className="p-3 font-semibold text-slate-500">
                    {ns.category}
                  </td>
                  <td className="p-3 font-bold text-slate-900 max-w-sm truncate">
                    {ns.title}
                  </td>
                  <td className="p-3 text-slate-400">
                    {new Date(ns.createdAt).toLocaleDateString("id-ID")}
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onEdit(ns)}
                        title="Edit berita"
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded cursor-pointer"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(ns._id)}
                        title="Hapus berita"
                        className="p-1.5 text-red-600 hover:bg-rose-50 rounded cursor-pointer"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}
  </div>
);
