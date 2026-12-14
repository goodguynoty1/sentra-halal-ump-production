import React from "react";
import { AdminTab } from "./AdminSidebar";

interface Props {
  activeTab: AdminTab;
  isAdmin?: boolean;
  onRefresh: () => void;
}

const TITLES: Record<AdminTab, string> = {
  dashboard: "Riwayat Singkat",
  news: "Kelola Berita",
  trainings: "Kelola Pelatihan",
  registrations: "Kelola Registrasi",
  contacts: "Pesan Masuk",
  users: "Kelola Pengguna",
  staff: "Struktur Kepengurusan",
  gallery: "Galeri Dokumentasi",
};

export const AdminHeader: React.FC<Props> = ({
  activeTab,
  isAdmin = true,
  onRefresh,
}) => (
  <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
    <div>
      <span className="text-[10px] text-[#003da5] font-bold tracking-widest uppercase font-mono block">
        Operator Panel
      </span>
      <h1 className="font-heading text-lg sm:text-2xl font-black text-slate-900">
        {activeTab === "users" && !isAdmin ? "Akun Saya" : TITLES[activeTab]}
      </h1>
    </div>
    <button
      onClick={onRefresh}
      title="Muat Ulang Data Server"
      className="flex items-center gap-1.5 text-[10px] tracking-wider uppercase bg-slate-50 hover:bg-slate-100 border border-slate-200 font-black px-4 py-2.5 rounded-full text-slate-600 transition-colors cursor-pointer"
    >
      <span>Segarkan</span>
    </button>
  </div>
);
