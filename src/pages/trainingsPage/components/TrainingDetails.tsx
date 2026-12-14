import React from "react";
import { Award, CheckCircle, Clock, FileCheck } from "lucide-react";
import { ITraining } from "../../../types";
import { BatchItem } from "./BatchItem";

export const TrainingDetails: React.FC<{ training: ITraining }> = ({
  training: tr,
}) => (
  <div className="bg-slate-50/50 p-6 sm:p-8 space-y-8">
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4 text-gold-deep" />
        <h3 className="font-heading text-sm font-bold text-slate-900">
          Jadwal Angkatan & Pembukaan Kelas (Batch)
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tr.batches && tr.batches.length > 0 ? (
          tr.batches.map((b) => (
            <BatchItem key={b.id} batch={b} trainingSlug={tr.slug} />
          ))
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-xs text-slate-500">
            Belum ada angkatan pendaftaran terjadwal saat ini untuk program ini.
          </div>
        )}
      </div>
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="font-heading text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
          <FileCheck className="h-4 w-4 text-gold-deep" />
          <span>Persyaratan Peserta</span>
        </h3>
        <ul className="space-y-2 text-xs text-slate-600">
          {(tr.requirements ?? []).map((req, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="bg-blue-50 text-[#003da5] rounded-full h-4.5 w-4.5 flex items-center justify-center font-bold text-[9px] mt-0.5 shrink-0">
                {i + 1}
              </span>
              <span>{req}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="font-heading text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
          <Award className="h-4 w-4 text-emerald-600" />
          <span>Fasilitas & Keuntungan</span>
        </h3>
        <ul className="space-y-2 text-xs text-slate-600">
          {(tr.benefits ?? []).map((ben, i) => (
            <li key={i} className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{ben}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>

  </div>
);
