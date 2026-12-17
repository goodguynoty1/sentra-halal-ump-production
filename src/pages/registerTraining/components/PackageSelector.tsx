import React from "react";
import { ITrainingPackage } from "../../../types";
import { formatRupiah } from "../../../utils/formatRupiah";

interface Props {
  packages: ITrainingPackage[];
  selectedName: string;
  onSelect: (name: string) => void;
}

export const PackageSelector: React.FC<Props> = ({
  packages,
  selectedName,
  onSelect,
}) => (
  <div className="space-y-4">
    <div className="border-b border-slate-200 pb-2">
      <h3 className="font-heading text-[12px] font-bold text-[#003da5] tracking-widest uppercase font-mono">
        💼 Pilih Paket Pelatihan & Biaya Pendaftaran
      </h3>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {packages.map((pkg) => (
        <div
          key={pkg.name}
          onClick={() => onSelect(pkg.name)}
          className={`p-4 rounded-2xl border-2 transition-all cursor-pointer text-xs flex justify-between items-center ${
            selectedName === pkg.name
              ? "border-[#003da5] bg-[#003da5]/5 shadow-sm"
              : "border-slate-200 hover:border-slate-300 bg-white"
          }`}
        >
          <div className="space-y-1.5 pr-3">
            <span className="font-bold text-slate-800 block text-[11px]">
              {pkg.name}
            </span>
            <div className="flex flex-wrap gap-1">
              {pkg.requirements?.trainingCertificate && (
                <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded font-bold">
                  Wajib Sertifikat (UKOM)
                </span>
              )}
              {pkg.requirements?.diploma && (
                <span className="text-[9px] bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded font-medium">
                  Scan Ijazah
                </span>
              )}
              <span className="text-[9px] bg-purple-50 text-purple-700 border border-purple-200 px-1.5 py-0.5 rounded font-medium">
                Follow IG
              </span>
            </div>
          </div>
          <span
            className={`font-black text-xs shrink-0 px-2.5 py-1.5 rounded-lg font-mono border ${
              pkg.price === 0
                ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                : "text-[#003da5] bg-white border-slate-200"
            }`}
          >
            {formatRupiah(pkg.price)}
          </span>
        </div>
      ))}
    </div>
  </div>
);
