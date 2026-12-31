import { IBatch } from "../../../types";
import type { DocKey } from "../hooks/useDocumentUploads";
import { getBatchStatus } from "../../../utils/batchStatus";
import { PackageRequirements } from "./packageRequirements";
import {
  INVALID_PHONE_MESSAGE,
  normalizeIndonesianMobile,
  validateBirthDate,
  validateNik,
} from "../../../../shared/identityValidation";

export interface RegistrationForm {
  fullName: string;
  nik: string;
  birthPlace: string;
  birthDate: string; // YYYY-MM-DD dari kolom tanggal
  waNumber: string;
  institution: string;
  province: string;
  city: string;
  address: string;
  education: string;
}

export const INITIAL_FORM: RegistrationForm = {
  fullName: "",
  nik: "",
  birthPlace: "",
  birthDate: "",
  waNumber: "",
  institution: "",
  province: "",
  city: "",
  address: "",
  education: "SMA/SMK/Sederajat",
};

export const cleanPhone = (value: string) => value.replace(/[\s+\-()]/g, "");

/** @returns pesan error pertama, atau null jika semua valid */
export const validateRegistration = (
  form: RegistrationForm,
  batch: IBatch | null,
  urls: Record<DocKey, string>,
  req: PackageRequirements,
): string | null => {
  const {
    fullName,
    nik,
    birthPlace,
    birthDate,
    address,
    province,
    city,
    waNumber,
    institution,
  } = form;

  if (
    !fullName ||
    !nik ||
    !birthPlace.trim() ||
    !birthDate ||
    !address ||
    !province ||
    !city ||
    !waNumber ||
    !institution
  ) {
    return "Mohon lengkapi seluruh isian biodata diri Anda.";
  }
  // Aturan yang sama dengan server (shared/identityValidation.ts)
  const birthDateError = validateBirthDate(birthDate);
  if (birthDateError) return birthDateError;
  const nikError = validateNik(nik.trim(), birthDate);
  if (nikError) return nikError;

  if (batch) {
    const status = getBatchStatus(batch);
    if (status === "full")
      return "Mohon maaf, batas maksimal peserta untuk kelas ini telah tercapai. Sila hubungi admin atau pilih jadwal lain yang tersedia.";
    if (status === "not_started")
      return "Mohon maaf, pendaftaran untuk kelas ini belum dibuka.";
    if (status === "closed")
      return "Mohon maaf, pendaftaran untuk kelas ini sudah ditutup.";
  }

  if (!normalizeIndonesianMobile(cleanPhone(waNumber)))
    return INVALID_PHONE_MESSAGE;

  if (!urls.ktp) return "Mohon unggah scan/foto KTP Anda (Wajib).";
  if (req.payment && !urls.bayar)
    return "Pembayaran dilakukan sebelum mendaftar. Mohon unggah Bukti Pembayaran Anda (Wajib).";
  if (req.trainingCertificate && !urls.sertifikat)
    return "Mohon unggah Sertifikat Pelatihan sebelumnya untuk skema Uji Kompetensi (UKOM).";
  if (req.diploma && !urls.ijazah)
    return "Mohon unggah Bukti Foto/Scan Ijazah Terakhir Anda.";
  if (req.instagram && !urls.instagram)
    return "Mohon unggah Bukti Follow Instagram @sentrahalal_ump Anda.";

  return null;
};
