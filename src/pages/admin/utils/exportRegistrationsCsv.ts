import { IRegistration, ITraining } from "../../../types";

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

/** @returns jumlah file CSV yang berhasil diunduh */
export const exportRegistrationsCsv = (
  trainings: ITraining[],
  registrations: IRegistration[],
  filters: ExportFilters,
): number => {
  const targets =
    filters.trainingId === "all"
      ? trainings
      : trainings.filter((t) => t._id === filters.trainingId);

  let count = 0;

  targets.forEach((training) => {
    const rows = registrations.filter(
      (r) =>
        r.trainingId === training._id &&
        (filters.status === "all" || r.status === filters.status) &&
        (filters.batchId === "all" || r.batchId === filters.batchId),
    );
    if (rows.length === 0) return;

    // "sep=;" supaya Excel otomatis memisahkan kolom
    let csv = "sep=;\n\ufeffNama Lengkap;NIK;No Telepon;Alamat\n";
    rows.forEach((r) => {
      csv +=
        [
          escapeCell(r.fullName),
          escapeCell(r.nik || "-"),
          escapeCell(r.phone),
          escapeCell(r.address || "-"),
        ].join(";") + "\n";
    });

    const safeTitle = training.title.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    downloadCsv(csv, `tabel_peserta_${safeTitle}_${Date.now()}.csv`);
    count++;
  });

  return count;
};
