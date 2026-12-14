import React from "react";
import { Calendar } from "lucide-react";
import { ITraining, IBatch } from "../../../types";
import { getBatchStatus } from "../../../utils/batchStatus";
import { formatDateRange } from "../../../utils/formatDateRange";
import { formatRupiah } from "../../../utils/formatRupiah";

interface Props {
  training: ITraining;
  onOpen: () => void;
}

/** Jika skema harga lebih dari ini, kartu hanya menampilkan "Mulai dari ...". */
const MAX_PRICE_LINES = 3;

const byStart = (a: IBatch, b: IBatch) =>
  new Date(a.trainingStartDate).getTime() -
  new Date(b.trainingStartDate).getTime();

/** Angkatan yang ditampilkan di kartu: yang sedang buka terdekat, lalu yang akan dibuka, lalu yang terakhir. */
const pickFeaturedBatch = (batches: IBatch[]): IBatch | undefined => {
  const sorted = [...batches].sort(byStart);
  return (
    sorted.find((b) => getBatchStatus(b) === "open") ??
    sorted.find((b) => getBatchStatus(b) === "not_started") ??
    sorted[sorted.length - 1]
  );
};

export const TrainingCard: React.FC<Props> = ({ training: tr, onOpen }) => {
  const batches = tr.batches ?? [];
  const featured = pickFeaturedBatch(batches);
  const openCount = batches.filter((b) => getBatchStatus(b) === "open").length;
  const hasOpen = openCount > 0;

  const packages = featured?.packages ?? [];
  const showAllPrices = packages.length > 0 && packages.length <= MAX_PRICE_LINES;
  const lowest =
    packages.length > 0 ? Math.min(...packages.map((p) => p.price)) : null;

  return (
    <article
      onClick={onOpen}
      className="group h-full bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden flex flex-col cursor-pointer hover:shadow-xl hover:border-[#003da5]/30 hover:-translate-y-1 transition-all duration-300"
    >
      {/* Poster */}
      <div className="overflow-hidden bg-slate-100 aspect-[16/10]">
        <img
          src={tr.image}
          alt={tr.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      {/* Konten */}
      <div className="flex-1 p-5 sm:p-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="bg-blue-50 text-[#003da5] text-[10px] font-bold font-mono px-2.5 py-1 rounded-full uppercase tracking-wider">
            {tr.category}
          </span>
          {hasOpen ? (
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold font-mono px-2.5 py-1 rounded-full uppercase tracking-wider">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60 animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              {openCount} angkatan dibuka
            </span>
          ) : (
            <span className="bg-slate-100 text-slate-500 text-[10px] font-bold font-mono px-2.5 py-1 rounded-full uppercase tracking-wider">
              Segera dibuka
            </span>
          )}
        </div>

        <h2 className="font-heading text-lg sm:text-xl font-bold text-[#003da5] leading-snug line-clamp-3">
          {tr.title}
        </h2>

        <div className="space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2 font-semibold text-slate-800">
            <Calendar className="h-4 w-4 text-gold-deep shrink-0" />
            {featured
              ? formatDateRange(
                  featured.trainingStartDate,
                  featured.trainingEndDate,
                )
              : "Jadwal segera diumumkan"}
          </p>

          {showAllPrices ? (
            packages.map((p) => (
              <p key={p.name}>
                {p.name}:{" "}
                <span className="font-bold text-slate-900">
                  {formatRupiah(p.price)}
                </span>
              </p>
            ))
          ) : lowest !== null ? (
            <p>
              Mulai dari{" "}
              <span className="font-bold text-slate-900">
                {formatRupiah(lowest)}
              </span>
            </p>
          ) : featured ? (
            <p className="text-slate-400">Biaya: hubungi admin</p>
          ) : null}
        </div>

        <button
          type="button"
          className={`mt-auto self-center w-full sm:w-auto font-black px-8 py-3.5 rounded-xl text-sm uppercase tracking-wider transition-all cursor-pointer ${
            hasOpen
              ? "bg-gold hover:bg-gold-light hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gold/40 text-slate-900"
              : "border border-[#003da5]/25 text-[#003da5] hover:bg-[#003da5] hover:text-white"
          }`}
        >
          {hasOpen ? "Daftar Sekarang" : "Lihat Detail"}
        </button>
      </div>
    </article>
  );
};
