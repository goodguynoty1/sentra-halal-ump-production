import React from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

interface Props {
  fullName: string;
  trainingTitle: string;
  batchName: string;
  whatsappLink?: string;
}

export const RegistrationSuccess: React.FC<Props> = ({
  fullName,
  trainingTitle,
  batchName,
  whatsappLink,
}) => (
  <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-xs animate-fadeIn">
    <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full h-16 w-16 flex items-center justify-center mx-auto shadow-inner">
      <Check className="h-10 w-10 stroke-[3]" />
    </div>

    <div className="space-y-2">
      <h2 className="font-heading text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
        Pendaftaran Berhasil Dikirim!
      </h2>
      <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
        Yth. <span className="font-bold text-slate-800">{fullName}</span>,
        terima kasih telah mendaftar pada program{" "}
        <span className="font-bold text-[#003da5]">{trainingTitle}</span> -
        Angkatan <span className="font-bold text-slate-800">{batchName}</span>.
      </p>
    </div>

    <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 max-w-lg mx-auto text-left text-xs text-slate-600 space-y-3.5">
      <span className="font-bold text-slate-800 block text-[11px] tracking-widest uppercase border-b border-slate-200 pb-1.5 font-mono">
        Langkah Validasi Selanjutnya:
      </span>
      <ul className="space-y-3">
        {[
          "Pengurus Sentra Halal UMP akan memverifikasi berkas KTP / berkas komitmen yang Anda unggah (estimasi 1x24 jam).",
          "Setelah berkas disetujui, Anda akan menerima email & pesan WhatsApp berisi instruksi pembayaran serta tautan grup koordinasi.",
        ].map((text, i) => (
          <li key={i} className="flex gap-2.5 items-start">
            <span className="bg-emerald-500 text-white font-bold rounded-full h-5 w-5 flex items-center justify-center text-[9px] shrink-0 mt-0.5">
              {i + 1}
            </span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </div>

    {whatsappLink && (
      <div className="max-w-lg mx-auto w-full">
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-3 rounded-full text-xs tracking-wider uppercase transition-colors"
        >
          <span>💬</span>
          Gabung Grup WhatsApp
        </a>
        <p className="text-[10px] text-slate-400 text-center mt-2">
          Bergabung ke grup WhatsApp untuk mendapatkan informasi dan koordinasi
          selanjutnya.
        </p>
      </div>
    )}

    <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
      <Link
        to="/"
        className="bg-[#003da5] hover:bg-blue-800 text-white font-bold px-7 py-3 rounded-full text-xs tracking-wider uppercase transition-colors"
      >
        Kembali Ke Beranda
      </Link>
      <Link
        to="/pelatihan"
        className="border border-slate-200 text-slate-600 font-bold px-7 py-3 rounded-full text-xs tracking-wider uppercase hover:bg-slate-50 transition-colors"
      >
        Lihat Pelatihan Lain
      </Link>
    </div>
  </div>
);
