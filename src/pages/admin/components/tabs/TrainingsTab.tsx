import React from "react";
import { BookOpen, Edit, Trash } from "lucide-react";
import { IBatch, ITraining } from "../../../../types";
import { EmptyState } from "../common/EmptyState";
import { formatRupiah } from "../../../../utils/formatRupiah";

interface Props {
  trainings: ITraining[];
  onEditTraining: (training: ITraining) => void;
  onAddBatch: (training: ITraining) => void;
  onEditBatch: (training: ITraining, batch: IBatch) => void;
  onDeleteBatch: (trainingId: string, batchId: string) => void;
}

const BatchCard: React.FC<{
  batch: IBatch;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ batch: b, onEdit, onDelete }) => (
  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
    <div className="flex flex-col sm:flex-row justify-between gap-3">
      <div>
        <h4 className="text-sm font-bold text-slate-800">{b.name}</h4>
        <div className="text-[10px] text-slate-500 mt-1">
          Pendaftaran: {b.startDate} - {b.endDate}
        </div>
        <div className="text-[10px] text-slate-500">
          Pelaksanaan: {b.trainingStartDate} - {b.trainingEndDate}
        </div>
        <div className="text-[10px] text-slate-500 mt-1">
          Kuota: {b.registered || 0} / {b.quota}
        </div>
      </div>

      <div className="flex justify-end items-center gap-1.5">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 border border-blue-200 rounded cursor-pointer"
          title="Edit Batch & Atur Skema"
        >
          <Edit className="h-3 w-3" />
          <span>Atur Jadwal & Skema</span>
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex p-1 text-red-600 hover:bg-rose-50 border border-transparent hover:border-red-200 rounded cursor-pointer"
          title="Hapus Batch"
        >
          <Trash className="h-3 w-3" />
        </button>
      </div>
    </div>

    <div className="pt-2 mt-2 border-t border-slate-100">
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
        Skema Pendaftaran Batch Ini ({b.packages?.length || 0}):
      </span>
      {b.packages && b.packages.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {b.packages.map((bp, i) => (
            <span
              key={i}
              className="text-[9.5px] bg-white text-slate-700 font-medium px-2 py-0.5 rounded border border-slate-200 flex items-center gap-1"
            >
              <span className="text-emerald-600 font-bold">✓</span>
              <span>{bp.name}</span>
              <span className="text-slate-400 text-[8.5px] font-mono">
                ({formatRupiah(bp.price)})
              </span>
            </span>
          ))}
        </div>
      ) : (
        <span className="text-[10px] text-slate-400">
          Belum ada skema pendaftaran.
        </span>
      )}
    </div>
  </div>
);

export const TrainingsTab: React.FC<Props> = ({
  trainings,
  onEditTraining,
  onAddBatch,
  onEditBatch,
  onDeleteBatch,
}) => (
  <div className="space-y-8">
    {/* Banner */}
    <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest block font-mono">
          Pusat Manajemen Pelatihan Sentra Halal UMP
        </span>
        <h3 className="font-heading text-lg font-bold mt-1">
          4 Program Pelatihan Utama
        </h3>
        <p className="text-xs text-blue-100/90 mt-1 max-w-xl">
          Sentra Halal UMP menyelenggarakan 4 program sertifikasi resmi (Juleha,
          Auditor, Penyelia, Pendamping). Anda dapat memperbarui kurikulum,
          skema penawaran & biaya dinamis, serta mengelola angkatan (batch)
          pendaftaran peserta.
        </p>
      </div>
      <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2 rounded-xl border border-white/20 text-xs font-semibold">
        <BookOpen className="w-4 h-4 text-amber-300" />
        <span>4 Program Permanen</span>
      </div>
    </div>

    {trainings.length === 0 ? (
      <EmptyState message="Belum ada program pelatihan dibuat." />
    ) : (
      <div className="space-y-6">
        {trainings.map((tr) => (
          <div
            key={tr._id}
            className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs space-y-4 p-5"
          >
            {/* Header program */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] text-[#003da5] font-mono uppercase bg-blue-50 px-2.5 py-1 rounded font-bold border border-blue-200/60">
                  Kategori: {tr.category}
                </span>
                <h3 className="font-heading text-base font-bold text-slate-900 mt-1">
                  {tr.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onEditTraining(tr)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
              >
                <Edit className="h-3.5 w-3.5" />
                <span>Edit Program</span>
              </button>
            </div>

            {/* Batch */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  Angkatan / Batch
                </span>
                <button
                  type="button"
                  onClick={() => onAddBatch(tr)}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-xs font-bold cursor-pointer"
                >
                  + Tambah Batch
                </button>
              </div>

              {tr.batches && tr.batches.length > 0 ? (
                tr.batches.map((b) => (
                  <BatchCard
                    key={b.id}
                    batch={b}
                    onEdit={() => onEditBatch(tr, b)}
                    onDelete={() => onDeleteBatch(tr._id, b.id)}
                  />
                ))
              ) : (
                <div className="text-xs text-slate-400 bg-slate-50 border border-slate-200 rounded-lg p-3">
                  Belum ada batch yang dibuat.
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
