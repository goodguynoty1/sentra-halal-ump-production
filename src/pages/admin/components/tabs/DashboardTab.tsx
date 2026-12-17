import React from "react";
import {
  ClipboardList,
  Users,
  Newspaper,
  MessageSquare,
  Image as ImageIcon,
  FileCheck,
  Layers,
  RotateCcw,
} from "lucide-react";
import {
  IContact,
  IGalleryItem,
  INews,
  IRegistration,
  IStaff,
  ITraining,
} from "../../../../types";
import { SHOW_ADMIN_CONTACTS } from "../../../../constants/features";
import { StatusBadge } from "../common/StatusBadge";
import { getTrainingTitle } from "../../utils/registrationLookup";

interface Props {
  registrations: IRegistration[];
  trainings: ITraining[];
  news: INews[];
  contacts: IContact[];
  staff: IStaff[];
  gallery: IGalleryItem[];
}

export const DashboardTab: React.FC<Props> = ({
  registrations,
  trainings,
  news,
  contacts,
  staff,
  gallery,
}) => {
  const stats = [
    {
      label: "Registran",
      value: registrations.length,
      icon: ClipboardList,
      color: "bg-blue-50 text-[#003da5]",
    },
    {
      label: "Verifikasi",
      value: registrations.filter((r) => r.status === "pending").length,
      icon: Users,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Menunggu Perbaikan",
      value: registrations.filter((r) => r.status === "revision").length,
      icon: RotateCcw,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Berita Kabar",
      value: news.length,
      icon: Newspaper,
      color: "bg-emerald-50 text-emerald-600",
    },
    ...(SHOW_ADMIN_CONTACTS
      ? [
          {
            label: "Pesan Masuk",
            value: contacts.filter((c) => c.status === "unread").length,
            icon: MessageSquare,
            color: "bg-rose-50 text-rose-600",
          },
        ]
      : []),
    {
      label: "Struktur",
      value: staff.length,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Foto Galeri",
      value: gallery.length,
      icon: ImageIcon,
      color: "bg-fuchsia-50 text-fuchsia-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Kartu statistik */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${
          SHOW_ADMIN_CONTACTS ? "xl:grid-cols-4" : "xl:grid-cols-6"
        } gap-6 text-slate-800`}
      >
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3"
          >
            <div className={`p-2.5 rounded-xl shrink-0 ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] text-slate-400 font-bold uppercase font-mono truncate">
                {label}
              </span>
              <span className="text-lg font-black text-slate-900">{value}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pendaftar terbaru */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <h3 className="font-heading text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <FileCheck className="h-4 w-4 text-[#003da5]" />
            <span>Pendaftar Masuk Terbaru</span>
          </h3>

          <div className="overflow-x-auto text-xs">
            {registrations.length === 0 ? (
              <p className="text-slate-500 py-4 text-center">
                Belum ada peserta yang mendaftar saat ini.
              </p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[#003da5] font-bold">
                    <th className="p-2.5">Nama Peserta</th>
                    <th className="p-2.5">Pekerjaan / Instansi</th>
                    <th className="p-2.5">Program</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.slice(0, 5).map((r) => (
                    <tr
                      key={r._id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="p-2.5 font-bold text-slate-900">
                        {r.fullName}
                      </td>
                      <td className="p-2.5 text-slate-500">{r.institution}</td>
                      <td className="p-2.5 text-slate-500 truncate max-w-[150px]">
                        {getTrainingTitle(trainings, r.trainingId)}
                      </td>
                      <td className="p-2.5">
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Ringkasan program */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <h3 className="font-heading text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <Layers className="h-4 w-4 text-gold-deep" />
            <span>Program Terdaftar</span>
          </h3>

          <div className="space-y-3.5">
            {trainings.map((tr) => (
              <div
                key={tr._id}
                className="flex justify-between items-center text-xs"
              >
                <span className="font-bold text-slate-700 truncate max-w-[150px]">
                  {tr.title}
                </span>
                <span className="font-mono bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {tr.batches?.length || 0} Batches
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
