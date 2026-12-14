import React from "react";
import {
  LayoutDashboard,
  Newspaper,
  BookOpen,
  ClipboardList,
  MessageSquare,
  Users,
  Image as ImageIcon,
  LogOut,
} from "lucide-react";
import { SHOW_ADMIN_CONTACTS } from "../../../../constants/features";

export type AdminTab =
  | "dashboard"
  | "news"
  | "trainings"
  | "registrations"
  | "contacts"
  | "users"
  | "staff"
  | "gallery";

interface NavItem {
  id: AdminTab;
  label: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Riwayat Singkat", icon: LayoutDashboard },
  { id: "news", label: "Kelola Berita", icon: Newspaper, adminOnly: true },
  { id: "trainings", label: "Kelola Pelatihan", icon: BookOpen },
  { id: "registrations", label: "Kelola Registrasi", icon: ClipboardList },
  ...(SHOW_ADMIN_CONTACTS
    ? [
        {
          id: "contacts" as const,
          label: "Pesan Masuk",
          icon: MessageSquare,
          adminOnly: true,
        },
      ]
    : []),
  // Admin: kelola semua akun. Petugas: hanya akun sendiri (ganti kata sandi).
  { id: "users", label: "Kelola Pengguna", icon: Users },
  { id: "staff", label: "Kelola Pengurus", icon: Users },
  { id: "gallery", label: "Kelola Galeri", icon: ImageIcon },
];

interface Props {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  onLogout: () => void;
  username?: string;
  role?: string;
}

export const AdminSidebar: React.FC<Props> = ({
  activeTab,
  onTabChange,
  onLogout,
  username,
  role,
}) => {
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || role === "admin",
  ).map((item) =>
    item.id === "users" && role !== "admin"
      ? { ...item, label: "Akun Saya" }
      : item,
  );

  return (
    <aside className="w-full md:w-64 bg-white text-slate-800 shrink-0 flex flex-col border-r border-slate-100">
      <div className="p-6 border-b border-slate-100 bg-white text-center">
        <span className="block text-[10px] text-gold-deep tracking-widest uppercase font-mono font-bold leading-none mb-1.5">
          Konsol Pengurus
        </span>
        <span className="font-heading text-base font-black text-slate-900 uppercase">
          Sentra Halal UMP
        </span>
        <div className="mt-1 flex flex-col gap-0.5">
          <p className="text-[10px] text-slate-500 font-bold font-mono">
            ID: {username}
          </p>
          <span className="inline-block mx-auto text-[8px] bg-slate-100 text-[#003da5] rounded px-1.5 py-0.5 font-bold uppercase tracking-wider">
            Peran: {role || "pengawas"}
          </span>
        </div>
      </div>

      <nav className="p-4 flex-grow space-y-1 font-sans text-xs font-bold">
        {visibleItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`w-full flex items-center gap-3 px-4 py-3.5 transition-all text-left cursor-pointer border-l-2 ${
              activeTab === id
                ? "bg-slate-50 text-[#003da5] font-extrabold border-[#003da5]"
                : "text-slate-500 hover:bg-slate-50/50 hover:text-slate-900 border-transparent"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{label}</span>
          </button>
        ))}

        <div className="border-t border-slate-100 my-4 pt-4">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-rose-600 hover:bg-rose-50/50 rounded-full transition-colors font-bold text-left cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </nav>
    </aside>
  );
};
