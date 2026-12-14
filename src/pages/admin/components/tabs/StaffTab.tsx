import React from "react";
import { Plus, Edit, Trash } from "lucide-react";
import { IStaff } from "../../../../types";

interface Props {
  items: IStaff[];
  onCreate: () => void;
  onEdit: (item: IStaff) => void;
  onDelete: (id: string, name: string) => void;
}

export const StaffTab: React.FC<Props> = ({
  items,
  onCreate,
  onEdit,
  onDelete,
}) => (
  <div className="space-y-6">
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-fadeIn">
      <div>
        <h2 className="text-sm sm:text-base font-black text-slate-900 uppercase">
          Daftar Struktur Organisasi
        </h2>
        <p className="text-[10px] text-slate-500 mt-1">
          Kelola pengurus inti dan pimpinan dari halaman profil secara dinamis.
        </p>
      </div>
      <button
        onClick={onCreate}
        className="flex items-center gap-2 bg-[#003da5] text-white hover:bg-[#002d7a] font-bold px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider shadow-xs cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Tambah Pengurus</span>
      </button>
    </div>

    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[#003da5] font-bold">
              <th className="p-4">Foto</th>
              <th className="p-4">Nama Lengkap & Gelar</th>
              <th className="p-4">Jabatan</th>
              <th className="p-4">Bidang / Divisi</th>
              <th className="p-4 text-right">Aksi Kelola</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-slate-400 italic"
                >
                  Tidak ada data pengurus yang tersimpan. Defaults fallback akan
                  ditampilkan di profil.
                </td>
              </tr>
            ) : (
              items.map((st) => (
                <tr
                  key={st._id}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <td className="p-4">
                    <div className="h-10 w-10 rounded-full overflow-hidden border border-slate-200">
                      <img
                        src={st.image}
                        alt={st.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </td>
                  <td className="p-4 font-bold text-slate-900">{st.name}</td>
                  <td className="p-4 text-slate-600 font-medium">{st.role}</td>
                  <td className="p-4">
                    <span className="text-[10px] bg-blue-50 text-[#003da5] px-2.5 py-0.5 rounded-full font-bold">
                      {st.dept}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-1.5">
                    <button
                      onClick={() => onEdit(st)}
                      className="p-1 px-2.5 bg-slate-50 hover:bg-slate-100 rounded-md border text-slate-700 transition-colors cursor-pointer inline-flex items-center gap-1.5 font-bold"
                    >
                      <Edit className="h-3 w-3" />
                      <span>Ubah</span>
                    </button>
                    <button
                      onClick={() => onDelete(st._id || "", st.name)}
                      className="p-1 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200 rounded-md border transition-all inline-flex items-center gap-1.5 font-bold cursor-pointer"
                    >
                      <Trash className="h-3 w-3" />
                      <span>Hapus</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
