import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

export const InvalidBatchNotice: React.FC = () => (
  <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4 shadow-xs">
    <AlertTriangle className="h-12 w-12 text-gold-deep mx-auto" />
    <h3 className="font-heading text-lg font-bold text-slate-800">
      Paket Angkatan Pelatihan Tidak Valid
    </h3>
    <p className="text-xs sm:text-sm text-slate-500">
      Silakan kembali ke daftar pelatihan dan pilih angkatan kelas / batch yang
      aktif mendaftar.
    </p>
    <Link
      to="/pelatihan"
      className="mt-4 inline-block bg-[#003da5] text-white font-bold text-xs px-6 py-2.5 rounded-full text-center"
    >
      Cari Pelatihan Aktif
    </Link>
  </div>
);
