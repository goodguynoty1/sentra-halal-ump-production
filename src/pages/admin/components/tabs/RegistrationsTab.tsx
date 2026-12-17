import React, { useState, useMemo } from "react";
import {
  Eye,
  CheckCircle,
  XCircle,
  Trash,
  FileDown,
  Search,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  IRegistration,
  ITraining,
  RegistrationStatus,
} from "../../../../types";
import { StatusBadge } from "../common/StatusBadge";
import { EmptyState } from "../common/EmptyState";
import { exportRegistrationsCsv } from "../../utils/exportRegistrationsCsv";
import { getTrainingTitle, getBatchName } from "../../utils/registrationLookup";
import { openRegistrationDocument } from "../../utils/openDocument";
import { getParticipantWhatsAppUrl } from "../../utils/registrationWhatsApp";

interface Props {
  registrations: IRegistration[];
  trainings: ITraining[];
  onViewDetail: (reg: IRegistration) => void;
  onStatusUpdate: (id: string, status: RegistrationStatus) => void;
  onDelete: (id: string) => void;
}

const selectClass =
  "border border-slate-300 rounded px-2 py-1.5 bg-slate-50 outline-none max-w-[200px]";

export const RegistrationsTab: React.FC<Props> = ({
  registrations,
  trainings,
  onViewDetail,
  onStatusUpdate,
  onDelete,
}) => {
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterTraining, setFilterTraining] = useState("all");
  const [filterBatch, setFilterBatch] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter(
      (r) =>
        (filterStatus === "all" || r.status === filterStatus) &&
        (filterTraining === "all" || r.trainingId === filterTraining) &&
        (filterBatch === "all" || r.batchId === filterBatch) &&
        // Cari berdasarkan kode pendaftaran, nama, email, atau nomor telepon
        (q === "" ||
          [r.registrationCode, r.fullName, r.email, r.phone].some((v) =>
            (v ?? "").toLowerCase().includes(q),
          )),
    );
  }, [registrations, filterStatus, filterTraining, filterBatch, search]);

  // Opsi dropdown angkatan mengikuti program yang dipilih
  const batchOptions = useMemo(
    () =>
      trainings
        .filter((t) => filterTraining === "all" || t._id === filterTraining)
        .flatMap((t) =>
          (t.batches || []).map((b) => ({
            id: b.id,
            label:
              filterTraining === "all"
                ? `[${t.title
                    .replace("Pelatihan ", "")
                    .replace("Bimbingan Teknis ", "Bimtek ")}] ${b.name}`
                : b.name,
          })),
        ),
    [trainings, filterTraining],
  );

  // Satu berkas berisi persis baris yang sedang tampil di tabel (sesuai semua filter & pencarian)
  const handleExport = () => {
    const count = exportRegistrationsCsv(trainings, filtered, {
      status: filterStatus,
      trainingId: filterTraining,
      batchId: filterBatch,
    });
    if (count === 0) {
      toast.error("Tidak ada data peserta yang cocok dengan filter saat ini.");
    } else {
      toast.success(
        `Berhasil mengunduh ${count} data peserta dalam 1 berkas CSV.`,
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter & ekspor */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold">
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-1.5">
            <span>Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className={selectClass}
            >
              <option value="all">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="revision">Menunggu Perbaikan</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span>Program:</span>
            <select
              value={filterTraining}
              onChange={(e) => {
                setFilterTraining(e.target.value);
                setFilterBatch("all"); // reset angkatan saat program berganti
              }}
              className={selectClass}
            >
              <option value="all">Semua Pelatihan</option>
              {trainings.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span>Angkatan:</span>
            <select
              value={filterBatch}
              onChange={(e) => setFilterBatch(e.target.value)}
              className={selectClass}
            >
              <option value="all">Semua Angkatan</option>
              {batchOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Cari pendaftar"
            className="w-full border border-slate-300 rounded pl-8 pr-2 py-1.5 bg-slate-50 outline-none"
          />
        </div>

        <button
          onClick={handleExport}
          className="w-full sm:w-auto flex items-center justify-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2.5 rounded-lg text-xs tracking-wider uppercase shadow-xs cursor-pointer"
        >
          <FileDown className="h-4 w-4" />
          <span>Ekspor Berkas CSV</span>
        </button>
      </div>

      {/* Tabel */}
      {filtered.length === 0 ? (
        <EmptyState message="Data registrasi peserta tidak ditemukan." />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[#003da5] font-bold">
                  <th className="p-3">Nama Peserta</th>
                  <th className="p-3">Pekerjaan / Instansi</th>
                  <th className="p-3">Program / Angkatan</th>
                  <th className="p-3">Lampiran File</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Aksi Verifikasi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr
                    key={r._id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="p-3 font-bold text-slate-900">
                      {r.registrationCode && (
                        <div className="font-mono text-[10px] font-bold text-[#003da5] tracking-wider select-all">
                          {r.registrationCode}
                        </div>
                      )}
                      <div>{r.fullName}</div>
                      <div className="text-slate-400 font-mono text-[10px] font-normal mt-0.5">
                        {r.phone}
                      </div>
                    </td>
                    <td className="p-3 text-slate-500 font-semibold">
                      {r.institution}
                    </td>
                    <td className="p-3 text-slate-500 space-y-0.5">
                      <div className="font-bold text-slate-700 truncate max-w-[150px]">
                        {getTrainingTitle(trainings, r.trainingId)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {getBatchName(trainings, r.trainingId, r.batchId)}
                      </div>
                    </td>
                    <td className="p-3 font-mono text-[10px]">
                      <div className="space-y-1">
                        {r.uploadedDocuments?.map((_doc, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              openRegistrationDocument(r._id, `u${idx}`)
                            }
                            className="flex items-center gap-1 hover:text-blue-800 text-blue-600 underline cursor-pointer text-left"
                            title="Klik untuk meninjau berkas asli"
                          >
                            <Eye className="h-3.5 w-3.5 text-slate-400" />
                            <span className="truncate max-w-[120px]">
                              Dokumen_{idx + 1}
                            </span>
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      <StatusBadge status={r.status} />
                      {/* Catatan internal: alasan ditolak / data yang perlu diperbaiki */}
                      {r.statusNote &&
                        (r.status === "rejected" ||
                          r.status === "revision") && (
                          <div
                            className="mt-1 max-w-[180px] text-[10px] leading-snug text-slate-500 line-clamp-2"
                            title={`Catatan${r.statusNoteBy ? ` (${r.statusNoteBy})` : ""}: ${r.statusNote}`}
                          >
                            {r.statusNote}
                          </div>
                        )}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-1.5 items-center font-bold">
                        <button
                          onClick={() => onViewDetail(r)}
                          className="p-1 px-2 text-[#003da5] hover:bg-slate-100 border border-slate-200 rounded flex items-center gap-1 cursor-pointer"
                          title="Tinjau biodata lengkap & pembayaran"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span className="text-[10px]">Detail</span>
                        </button>
                        <button
                          onClick={() =>
                            window.open(
                              getParticipantWhatsAppUrl(r, trainings),
                              "_blank",
                              "noopener,noreferrer",
                            )
                          }
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded cursor-pointer"
                          title="Chat peserta lewat WhatsApp"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onStatusUpdate(r._id, "approved")}
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded cursor-pointer"
                          title="Setujui pendaftaran"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onStatusUpdate(r._id, "revision")}
                          className="p-1.5 text-orange-500 hover:bg-orange-50 rounded cursor-pointer"
                          title="Minta perbaikan data (menunggu perbaikan)"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onStatusUpdate(r._id, "rejected")}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                          title="Tolak pendaftaran"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onDelete(r._id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                          title="Hapus data"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
