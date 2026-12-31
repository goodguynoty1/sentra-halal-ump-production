import { IRegistration } from "../../../types";

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/** "2000-12-17" -> "17 Desember 2000" (tanpa Date, supaya tidak bergeser oleh zona waktu) */
export const formatBirthDate = (iso: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? m[2]} ${m[1]}`;
};

/** Tempat & tanggal lahir untuk tampilan admin; data lama masih satu teks (birthPlaceDate). */
export const formatBirth = (reg: IRegistration): string => {
  if (reg.birthPlace && reg.birthDate) {
    return `${reg.birthPlace}, ${formatBirthDate(reg.birthDate)}`;
  }
  return reg.birthPlaceDate || "-";
};
