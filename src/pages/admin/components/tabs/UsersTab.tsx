import React from "react";
import { Plus, Edit, Trash } from "lucide-react";
import { IUser } from "../../../../types";

interface Props {
  items: IUser[];
  currentUsername?: string;
  canManage?: boolean; // false = petugas: hanya melihat dan mengubah sandi akunnya sendiri
  onCreate: () => void;
  onEdit: (item: IUser) => void;
  onDelete: (id: string, name: string) => void;
}

const ROLE_STYLE: Record<string, string> = {
  admin: "bg-blue-50 text-blue-800 border border-blue-200",
  petugas: "bg-amber-50 text-amber-800 border border-amber-200",
};

export const UsersTab: React.FC<Props> = ({
  items,
  currentUsername,
  canManage = true,
  onCreate,
  onEdit,
  onDelete,
}) => (
  <div className="space-y-6">
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-fadeIn">
      <div>
        <h2 className="text-sm sm:text-base font-black text-slate-900 uppercase">
          {canManage ? "Daftar Akun Pengurus" : "Akun Saya"}
        </h2>
        <p className="text-[10px] text-slate-500 mt-1">
          {canManage
            ? "Kelola hak akses administrator dan petugas (operator lapangan) Sentra Halal UMP."
            : "Klik Ubah untuk mengganti kata sandi akun Anda."}
        </p>
      </div>
      {canManage && (
        <button
          onClick={onCreate}
          className="flex items-center gap-2 bg-[#003da5] text-white hover:bg-[#002d7a] font-bold px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>User Baru</span>
        </button>
      )}
    </div>

    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[#003da5] font-bold">
              <th className="p-4">Nama Pengguna (Username)</th>
              <th className="p-4">Peran / Hak Akses</th>
              <th className="p-4">Tanggal Ditambahkan</th>
              <th className="p-4 text-right">Aksi Kelola</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="p-8 text-center text-slate-400 italic"
                >
                  Tidak ada data pengguna terdaftar di sistem.
                </td>
              </tr>
            ) : (
              items.map((usr) => {
                const usrId = usr._id || usr.id || "";
                const isSelf = currentUsername === usr.username;
                return (
                  <tr
                    key={usrId}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="p-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span>{usr.username}</span>
                        {isSelf && (
                          <span className="text-[8px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 rounded font-extrabold uppercase">
                            Anda
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded text-[10px] font-bold uppercase ${ROLE_STYLE[usr.role] ?? "bg-slate-50 text-slate-700 border border-slate-200"}`}
                      >
                        {usr.role}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 font-mono text-[11px]">
                      {usr.createdAt
                        ? new Date(usr.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "-"}
                    </td>
                    <td className="p-4 text-right space-x-1.5">
                      <button
                        onClick={() => onEdit(usr)}
                        className="p-1 px-2.5 bg-slate-50 hover:bg-slate-100 rounded-md border text-slate-700 transition-colors cursor-pointer inline-flex items-center gap-1.5 font-bold"
                      >
                        <Edit className="h-3 w-3" />
                        <span>{isSelf ? "Ganti Sandi" : "Ubah"}</span>
                      </button>
                      {canManage && (
                        <button
                          onClick={() => onDelete(usrId, usr.username)}
                          disabled={isSelf}
                          title={
                            isSelf
                              ? "Anda tidak dapat menghapus diri sendiri"
                              : "Hapus pengguna"
                          }
                          className={`p-1 px-2.5 rounded-md border transition-all inline-flex items-center gap-1.5 font-bold ${
                            isSelf
                              ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-50"
                              : "bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200 cursor-pointer"
                          }`}
                        >
                          <Trash className="h-3 w-3" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
