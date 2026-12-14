import React, { useId } from "react";
import { UploadCloud, FileText, Loader2 } from "lucide-react";
import { getCleanFileName } from "../utils/fileName";

interface Props {
  title: string;
  required: boolean;
  badgeText?: string; // teks badge saat wajib
  badgeClass?: string; // warna badge saat wajib
  buttonText: string;
  url: string;
  loading: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
  highlight?: boolean; // kartu kuning saat wajib (sertifikat UKOM)
  wide?: boolean;
}

export const DocumentUploadCard: React.FC<Props> = ({
  title,
  required,
  badgeText = "Wajib",
  badgeClass = "bg-blue-50 text-[#003da5]",
  buttonText,
  url,
  loading,
  onFile,
  onRemove,
  highlight,
  wide,
}) => {
  const inputId = useId();
  const warm = highlight && required;

  return (
    <div
      className={`p-5 rounded-2xl border space-y-3 shadow-xs ${wide ? "md:col-span-2" : ""} ${
        warm
          ? "bg-amber-50/40 border-amber-300"
          : "bg-white border-slate-200/80"
      }`}
    >
      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
        <span className="text-xs font-bold text-slate-800">
          {title}{" "}
          {required ? (
            <span className="text-red-500">*</span>
          ) : (
            <span className="text-slate-400">(Opsional)</span>
          )}
        </span>
        <span
          className={`text-[9px] uppercase font-mono font-bold px-2 py-0.5 rounded ${
            required ? badgeClass : "bg-slate-100 text-slate-400"
          }`}
        >
          {required ? badgeText : "Opsional"}
        </span>
      </div>

      {!url ? (
        <div className="border border-dashed border-slate-200 hover:border-[#003da5] rounded-xl p-5 text-center bg-slate-50/50 transition-all">
          <input
            id={inputId}
            type="file"
            className="hidden"
            accept="image/*,application/pdf"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFile(file);
              e.target.value = ""; // supaya berkas yang sama bisa dipilih ulang
            }}
          />
          <label htmlFor={inputId} className="cursor-pointer block space-y-2">
            {loading ? (
              <Loader2 className="h-6 w-6 text-[#003da5] animate-spin mx-auto" />
            ) : (
              <UploadCloud className="h-6 w-6 text-slate-400 mx-auto animate-pulse" />
            )}
            <span className="text-[11px] font-bold text-[#003da5] block underline">
              {buttonText}
            </span>
            <span className="text-[9px] text-slate-400 block font-normal">
              Format: PDF/JPG/PNG (Maks 5MB)
            </span>
          </label>
        </div>
      ) : (
        <div className="bg-emerald-50/40 p-3.5 rounded-xl border border-emerald-100 flex justify-between items-center text-xs">
          <div className="flex items-center gap-2 truncate pr-2">
            <FileText className="h-4 w-4 text-emerald-600 shrink-0" />
            {/* Berkas bersifat privat, jadi hanya nama berkas yang ditampilkan (bukan tautan). */}
            <span className="font-bold text-emerald-800 truncate">
              {getCleanFileName(url)}
            </span>
          </div>
          <button
            type="button"
            onClick={onRemove}
            className="text-red-600 hover:text-red-800 font-mono text-[9px] font-bold cursor-pointer shrink-0 uppercase tracking-widest"
          >
            Hapus
          </button>
        </div>
      )}
    </div>
  );
};
