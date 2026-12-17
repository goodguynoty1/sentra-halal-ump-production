import { IRegistration, ITraining } from "../../../types";
import { getTrainingTitle, getBatchName } from "./registrationLookup";

// Hanya dipakai untuk menamai berkas; baris yang diekspor sudah disaring oleh pemanggil.
interface ExportFilters {
  status: string;
  trainingId: string;
  batchId: string;
}

// Sel yang diawali = @ (atau + - diikuti bukan angka) bisa dibaca Excel sebagai rumus.
// Awalan ' membuatnya menjadi teks biasa. Nomor telepon (+62...) dan angka tidak diubah.
const neutralizeFormula = (value: string) =>
  /^[=@\t\r]/.test(value) ||
  (/^[+-]/.test(value) && !/^[+-]?[\d\s().-]+$/.test(value))
    ? `'${value}`
    : value;

const escapeCell = (value: string) =>
  `"${neutralizeFormula(value).replace(/"/g, '""')}"`;

// Label status untuk kolom "Status" di CSV
const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  approved: "Disetujui",
  rejected: "Ditolak",
  revision: "Menunggu Perbaikan",
};

// Catatan admin/petugas hanya berlaku untuk ditolak / menunggu perbaikan.
// Baris baru diratakan jadi spasi supaya satu pendaftar tetap satu baris di Excel.
const noteOf = (r: IRegistration) =>
  (r.status === "rejected" || r.status === "revision") && r.statusNote
    ? r.statusNote.replace(/\s*\n\s*/g, " ")
    : "-";

const downloadCsv = (content: string, filename: string) => {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url); // bebaskan memori
};

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

/**
 * Nama berkas mengikuti filter yang aktif, contoh:
 *  - tanpa filter                  -> peserta_semua_2026-12-17.csv
 *  - status pending                -> peserta_pending_2026-12-17.csv
 *  - program Juleha                -> peserta_pelatihan_juleha_2026-12-17.csv
 *  - program Juleha + angkatan XI  -> peserta_pelatihan_juleha_batch_xi_2026-12-17.csv
 */
const buildFilename = (trainings: ITraining[], filters: ExportFilters) => {
  const parts = ["peserta"];

  const batchOwner =
    filters.batchId === "all"
      ? undefined
      : trainings.find((t) =>
          (t.batches ?? []).some((b) => b.id === filters.batchId),
        );

  // Nama angkatan bisa sama di beberapa program, jadi program ikut dicantumkan bila angkatan dipilih
  if (filters.trainingId !== "all") {
    parts.push(slug(getTrainingTitle(trainings, filters.trainingId)));
  } else if (batchOwner) {
    parts.push(slug(batchOwner.title));
  }
  if (batchOwner) {
    const batch = (batchOwner.batches ?? []).find(
      (b) => b.id === filters.batchId,
    );
    if (batch) parts.push(slug(batch.name));
  }
  if (filters.status !== "all") {
    parts.push(slug(STATUS_LABEL[filters.status] ?? filters.status));
  }
  if (parts.length === 1) parts.push("semua");

  parts.push(new Date().toISOString().slice(0, 10));
  return `${parts.join("_")}.csv`;
};

/**
 * Mengekspor SEMUA baris yang diberikan ke SATU berkas CSV.
 * Penyaringan (status, program, angkatan) dilakukan pemanggil, sehingga isi berkas
 * persis sama dengan yang tampil di tabel.
 * @returns jumlah peserta yang diunduh (0 jika tidak ada data, tidak ada berkas dibuat)
 */
export const exportRegistrationsCsv = (
  trainings: ITraining[],
  rows: IRegistration[],
  filters: ExportFilters,
): number => {
  if (rows.length === 0) return 0;

  // "sep=;" supaya Excel otomatis memisahkan kolom
  let csv =
    "sep=;\n\ufeffNama Lengkap;NIK;No Telepon;Alamat;Kode Pendaftaran;Program;Angkatan;Status;Catatan Admin/Petugas\n";

  rows.forEach((r) => {
    csv +=
      [
        escapeCell(r.fullName),
        escapeCell(r.nik || "-"),
        escapeCell(r.phone),
        escapeCell(r.address || "-"),
        escapeCell(r.registrationCode || "-"),
        escapeCell(getTrainingTitle(trainings, r.trainingId)),
        escapeCell(getBatchName(trainings, r.trainingId, r.batchId)),
        escapeCell(STATUS_LABEL[r.status] ?? r.status),
        escapeCell(noteOf(r)),
      ].join(";") + "\n";
  });

  downloadCsv(csv, buildFilename(trainings, filters));
  return rows.length;
};
