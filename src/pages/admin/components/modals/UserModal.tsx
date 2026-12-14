import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { api } from "../../../../services/api";
import { IUser } from "../../../../types";
import { ModalShell } from "../common/ModalShell";

interface Props {
  isOpen: boolean;
  item: IUser | null;
  currentUsername?: string; // akun yang sedang login
  onClose: () => void;
  onSaved: () => void;
}

const inputClass =
  "w-full border rounded p-2.5 focus:ring-1 focus:ring-blue-700 outline-none font-mono";

export const UserModal: React.FC<Props> = ({
  isOpen,
  item,
  currentUsername,
  onClose,
  onSaved,
}) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Mengubah akun sendiri = ganti kata sandi (wajib sandi saat ini). Berlaku juga untuk admin utama.
  const isSelf =
    !!item && !!currentUsername && item.username === currentUsername;
  const [currentPassword, setCurrentPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const role: "admin" | "petugas" =
    item?.role === "admin" ? "admin" : "petugas";
  const editId = item ? item._id || item.id || null : null;

  useEffect(() => {
    if (isOpen) {
      setUsername(item?.username ?? "");
      setPassword("");
      setCurrentPassword("");
      setRepeatPassword("");
    }
  }, [isOpen, item]);

  const handleSelfSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 10) {
      toast.error("Kata sandi baru minimal 10 karakter.");
      return;
    }
    if (password !== repeatPassword) {
      toast.error("Pengulangan kata sandi baru tidak sama.");
      return;
    }
    setSaving(true);
    try {
      await api.changePassword(currentPassword, password);
      toast.success("Kata sandi Anda berhasil diganti.");
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Gagal mengganti kata sandi.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) {
      toast.error("Nama pengguna wajib diisi.");
      return;
    }
    if (!editId && !password) {
      toast.error("Kata sandi wajib diisi untuk pengguna baru.");
      return;
    }

    try {
      if (editId) {
        await api.updateUser(editId, {
          username,
          ...(password.trim() && { password }),
          role,
        });
        toast.success(`Pengguna "${username}" berhasil diperbarui.`);
      } else {
        await api.createUser({ username, password, role });
        toast.success(`Pengguna baru "${username}" berhasil dibuat.`);
      }
      onClose();
      onSaved();
    } catch (err: any) {
      toast.error(`Gagal menyimpan pengguna: ${err.message || "Error"}`);
    }
  };

  if (isSelf) {
    return (
      <ModalShell
        isOpen={isOpen}
        onClose={onClose}
        title="Ganti Kata Sandi Saya"
      >
        <form
          onSubmit={handleSelfSubmit}
          className="p-6 space-y-4 overflow-y-auto flex-grow"
        >
          <p className="text-[11px] text-slate-500">
            Akun:{" "}
            <span className="font-bold text-slate-800">{item?.username}</span>
          </p>
          <div className="space-y-1">
            <label className="block font-bold text-slate-700">
              Kata Sandi Saat Ini
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              className={inputClass}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="block font-bold text-slate-700">
              Kata Sandi Baru
            </label>
            <input
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
              className={inputClass}
              placeholder="Minimal 10 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="block font-bold text-slate-700">
              Ulangi Kata Sandi Baru
            </label>
            <input
              type="password"
              required
              autoComplete="new-password"
              className={inputClass}
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
            />
          </div>
          <p className="text-[10px] text-slate-400">
            Setelah diganti, perangkat lain yang sedang masuk dengan akun ini
            akan keluar otomatis.
          </p>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#003da5] text-white hover:bg-[#002d7a] disabled:opacity-60 font-bold p-3 rounded-lg uppercase tracking-widest transition-all font-mono shadow-md cursor-pointer"
          >
            {saving ? "Menyimpan..." : "Simpan Kata Sandi"}
          </button>
        </form>
      </ModalShell>
    );
  }

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={editId ? "Ubah Rincian Pengguna" : "Tambah Pengguna Baru"}
    >
      <form
        onSubmit={handleSubmit}
        className="p-6 space-y-4 overflow-y-auto flex-grow"
      >
        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Nama Pengguna (Username)
          </label>
          <input
            type="text"
            required
            className="w-full border rounded p-2.5 focus:ring-1 focus:ring-blue-700 outline-none font-medium"
            placeholder="Contoh: agus_syariah"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            {editId ? "Kata Sandi Baru (Kosongkan jika tetap)" : "Kata Sandi"}
          </label>
          <input
            type="password"
            required={!editId}
            className="w-full border rounded p-2.5 focus:ring-1 focus:ring-blue-700 outline-none font-mono"
            placeholder={
              editId
                ? "Masukkan sandi baru jika ingin diubah"
                : "Kata sandi akun"
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Peran / Hak Otoritas
          </label>
          <select
            disabled
            value={role}
            className="w-full border rounded p-2.5 bg-slate-100 text-slate-400 cursor-not-allowed outline-none"
          >
            <option value="petugas">
              Petugas (Kelola Pelatihan & Registrasi)
            </option>
            <option value="admin">
              Administrator (Akses Penuh & Kelola User)
            </option>
          </select>
          <p className="text-[10px] text-slate-400 mt-1">
            {editId
              ? "Role tidak dapat diubah saat mengedit akun."
              : "Pengguna baru otomatis dibuat sebagai Petugas."}
          </p>
        </div>

        <button
          type="submit"
          className="w-full bg-[#003da5] text-white hover:bg-[#002d7a] font-bold p-3 rounded-lg uppercase tracking-widest transition-all font-mono shadow-md cursor-pointer"
        >
          {editId ? "Simpan Pembaruan" : "Simpan User Baru"}
        </button>
      </form>
    </ModalShell>
  );
};
