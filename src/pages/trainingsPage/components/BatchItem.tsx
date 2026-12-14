import React from "react";
import { Link } from "react-router-dom";
import { Calendar, Users } from "lucide-react";
import toast from "react-hot-toast";
import { IBatch } from "../../../types";
import {
  BatchStatus,
  BATCH_STATUS_UI,
  getBatchStatus,
} from "../../../utils/batchStatus";
import { formatDate } from "../../../utils/formatDate";
import { formatDateRange } from "../../../utils/formatDateRange";
import { formatRupiah } from "../../../utils/formatRupiah";

const actionClass =
  "w-full text-center font-bold px-6 py-2.5 rounded-full text-xs uppercase tracking-wide";

const BatchAction: React.FC<{
  batch: IBatch;
  slug: string;
  status: BatchStatus;
}> = ({ batch, slug, status }) => {
  if (status === "open") {
    return (
      <Link
        to={`/daftar/${slug}/${batch.id}`}
        className="block text-center bg-gold hover:bg-gold-light hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gold/40 text-slate-900 font-bold px-6 py-2.5 rounded-full text-xs uppercase tracking-wide transition-all shadow-xs cursor-pointer"
      >
        Daftar Sekarang
      </Link>
    );
  }

  if (status === "full") {
    return (
      <button
        type="button"
        onClick={() =>
          toast.error(
            "Mohon maaf, batas maksimal peserta untuk kelas ini telah tercapai. Sila hubungi admin atau pilih jadwal lain yang tersedia.",
          )
        }
        className={`${actionClass} bg-amber-50 hover:bg-amber-100/80 text-amber-700 border border-amber-200 transition-all cursor-pointer`}
      >
        Kuota Penuh
      </button>
    );
  }

  if (status === "not_started") {
    return (
      <button
        type="button"
        onClick={() =>
          toast.error(
            `Pendaftaran belum dibuka. Pendaftaran akan dibuka pada tanggal ${formatDate(
              batch.startDate,
              {
                day: "numeric",
                month: "long",
                year: "numeric",
              },
            )}.`,
          )
        }
        className={`${actionClass} bg-slate-50 text-slate-400 border border-slate-200 cursor-pointer`}
      >
        Belum Dibuka
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled
      className={`${actionClass} bg-slate-100 text-slate-400 cursor-not-allowed`}
    >
      Pendaftaran Ditutup
    </button>
  );
};

export const BatchItem: React.FC<{ batch: IBatch; trainingSlug: string }> = ({
  batch: b,
  trainingSlug,
}) => {
  const status = getBatchStatus(b);
  const ui = BATCH_STATUS_UI[status];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-900 text-sm sm:text-base">
            {b.name}
          </span>
          <span
            className={`text-[9.5px] font-bold font-mono tracking-widest px-2 py-0.5 rounded-full uppercase ${ui.badgeClass}`}
          >
            {ui.label}
          </span>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 font-medium">
          <span className="flex items-center gap-1 text-slate-700 font-semibold">
            <Calendar className="h-3.5 w-3.5 text-gold-deep" />
            Pelaksanaan:{" "}
            {formatDateRange(b.trainingStartDate, b.trainingEndDate)}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            Pendaftaran: {formatDate(b.startDate, { day: "numeric", month: "short" })} -{" "}
            {formatDate(b.endDate, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            Terisi {b.registered} dari kuota {b.quota} peserta
          </span>
        </div>

        {b.packages && b.packages.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pt-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Biaya:
            </span>
            {b.packages.map((p) => (
              <span
                key={p.name}
                className="text-[11px] bg-[#003da5]/5 text-[#003da5] font-semibold px-2.5 py-1 rounded-lg border border-[#003da5]/15"
              >
                {p.name}: {formatRupiah(p.price)}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="shrink-0">
        <BatchAction batch={b} slug={trainingSlug} status={status} />
      </div>
    </div>
  );
};
