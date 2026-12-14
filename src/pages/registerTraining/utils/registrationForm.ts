import { IBatch } from "../../../types";
import type { DocKey } from "../hooks/useDocumentUploads";
import { getBatchStatus } from "../../../utils/batchStatus";
import { PackageRequirements } from "./packageRequirements";

export interface RegistrationForm {
  fullName: string;
  nik: string;
  email: string;
  birthPlaceDate: string;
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
  email: "",
  birthPlaceDate: "",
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
    email,
    birthPlaceDate,
    address,
    province,
    city,
    waNumber,
    institution,
  } = form;

  if (
    !fullName ||
    !nik ||
    !email ||
    !birthPlaceDate ||
    !address ||
    !province ||
    !city ||
    !waNumber ||
    !institution
  ) {
    return "Mohon lengkapi seluruh isian biodata diri Anda.";
  }
  if (nik.trim().length !== 16 || !/^\d+$/.test(nik.trim())) {
    return "NIK (Nomor Induk Kependudukan) harus berupa 16 digit angka.";
  }

  if (batch) {
    const status = getBatchStatus(batch);
    if (status === "full")
      return "Mohon maaf, batas maksimal peserta untuk kelas ini telah tercapai. Sila hubungi admin atau pilih jadwal lain yang tersedia.";
    if (status === "not_started")
      return "Mohon maaf, pendaftaran untuk kelas ini belum dibuka.";
    if (status === "closed")
      return "Mohon maaf, pendaftaran untuk kelas ini sudah ditutup.";
  }

  if (!/^\d+$/.test(cleanPhone(waNumber)))
    return "Nomor WhatsApp harus berupa angka valid.";

  if (!urls.ktp) return "Mohon unggah scan/foto KTP Anda (Wajib).";
  if (!urls.bayar)
    return "Mohon unggah Bukti Pembayaran pendaftaran Anda (Wajib).";
  if (req.trainingCertificate && !urls.sertifikat)
    return "Mohon unggah Sertifikat Pelatihan sebelumnya untuk skema Uji Kompetensi (UKOM).";
  if (req.diploma && !urls.ijazah)
    return "Mohon unggah Bukti Foto/Scan Ijazah Terakhir Anda.";
  if (req.instagram && !urls.instagram)
    return "Mohon unggah Bukti Follow Instagram @sentrahalal_ump Anda.";

  return null;
};
