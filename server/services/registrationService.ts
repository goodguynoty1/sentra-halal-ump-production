import { dbService } from "../database";
import { sendRegistrationNotification } from "../lib/email";
import {
  fetchStoredDocument,
  isAllowedDocumentUrl,
  isOwnCloudinaryUrl,
} from "../lib/cloudinary";
import { IBatch } from "../models/Training";
import { releaseSlot, reserveSlot } from "../repositories/batchSlots";
import { HttpError } from "../utils/http";

const STATUSES = ["pending", "approved", "rejected"] as const;

// Kunci dokumen -> nama field di data pendaftaran. "u0", "u1", ... = isi uploadedDocuments.
const DOC_FIELDS = {
  ktp: "ktpUrl",
  bayar: "buktiBayarUrl",
  sertifikat: "buktiSertifikatPelatihanUrl",
  instagram: "buktiInstagramUrl",
  ijazah: "buktiIjazahUrl",
} as const;

// Urutan pengecekan dan pesan sama seperti sebelumnya
const assertBatchOpen = (b: IBatch) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(b.startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(b.endDate);
  end.setHours(23, 59, 59, 999);

  if (today < start)
    throw new HttpError(
      400,
      "Mohon maaf, pendaftaran untuk kelas ini belum dibuka.",
    );
  if (today > end)
    throw new HttpError(
      400,
      "Mohon maaf, pendaftaran untuk kelas ini sudah ditutup.",
    );
  if (Number(b.registered || 0) >= Number(b.quota || 0)) throw FULL_ERROR();
  if (b.status === "closed") {
    throw new HttpError(
      400,
      "Mohon maaf, pendaftaran untuk batch ini sudah ditutup.",
    );
  }
};

const FULL_ERROR = () =>
  new HttpError(
    400,
    "Mohon maaf, batas maksimal peserta untuk kelas ini telah tercapai. Sila hubungi admin atau pilih jadwal lain yang tersedia.",
  );

// Harga ditentukan SERVER dari paket batch, bukan dari kiriman browser
const resolvePrice = (
  batch: IBatch,
  packageName: string,
  clientPrice: unknown,
): number => {
  if (batch.packages && batch.packages.length > 0) {
    const pkg = batch.packages.find((p) => p.name === packageName);
    if (!pkg)
      throw new HttpError(
        400,
        "Paket pendaftaran tidak valid untuk angkatan ini.",
      );
    return pkg.price;
  }
  // Batch lama tanpa paket tersimpan: pakai nilai klien
  const price = Number(clientPrice);
  if (!Number.isFinite(price) || price < 0)
    throw new HttpError(400, "Biaya pendaftaran tidak valid.");
  return price;
};

export const registrationService = {
  async list(filters: { trainingId?: string; status?: string }) {
    let regs = await dbService.getRegistrations();
    if (filters.trainingId)
      regs = regs.filter((r) => r.trainingId === filters.trainingId);
    if (filters.status) regs = regs.filter((r) => r.status === filters.status);
    return regs;
  },

  async create(body: any) {
    const {
      fullName,
      email,
      phone,
      birthPlaceDate,
      address,
      province,
      city,
      nik,
      education,
      institution,
      trainingId,
      batchId,
      selectedPackage,
      uploadedDocuments,
      ktpUrl,
      buktiBayarUrl,
      buktiInstagramUrl,
      buktiIjazahUrl,
      buktiSertifikatPelatihanUrl,
    } = body;
    if (!buktiInstagramUrl) {
      throw new HttpError(
        400,
        "Mohon unggah Bukti Follow Instagram @sentrahalal_ump.",
      );
    }
    if (
      !fullName ||
      !email ||
      !phone ||
      !birthPlaceDate ||
      !address ||
      !province ||
      !city ||
      !trainingId ||
      !batchId ||
      !selectedPackage
    ) {
      throw new HttpError(
        400,
        "Mohon lengkapi seluruh kolom isian formulir pendaftaran.",
      );
    }

    // Isian teks: harus berupa teks dengan panjang wajar; email dan NIK harus berformat benar.
    const textFields: Record<string, number> = {
      fullName: 150,
      email: 150,
      phone: 25,
      birthPlaceDate: 150,
      address: 500,
      province: 100,
      city: 100,
      education: 100,
      institution: 200,
    };
    for (const [field, max] of Object.entries(textFields)) {
      const v = body[field];
      if (
        v !== undefined &&
        v !== null &&
        (typeof v !== "string" || v.length > max)
      ) {
        throw new HttpError(
          400,
          "Isian formulir tidak valid. Periksa kembali data Anda.",
        );
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      throw new HttpError(400, "Format email tidak valid.");
    }
    if (
      nik !== undefined &&
      nik !== null &&
      nik !== "" &&
      !/^\d{16}$/.test(String(nik).trim())
    ) {
      throw new HttpError(400, "NIK harus 16 digit angka.");
    }
    if (!/^[0-9+\-\s()]{6,25}$/.test(String(phone))) {
      throw new HttpError(400, "Nomor telepon tidak valid.");
    }
    for (const v of [trainingId, batchId, selectedPackage]) {
      if (typeof v !== "string" || v.length > 200) {
        throw new HttpError(
          400,
          "Isian formulir tidak valid. Periksa kembali data Anda.",
        );
      }
    }

    // Tautan berkas hanya boleh berasal dari penyimpanan kita sendiri (bukan alamat sembarang).
    if (uploadedDocuments !== undefined && !Array.isArray(uploadedDocuments)) {
      throw new HttpError(400, "Data berkas tidak valid.");
    }
    const allDocUrls = [
      ktpUrl,
      buktiBayarUrl,
      buktiInstagramUrl,
      buktiIjazahUrl,
      buktiSertifikatPelatihanUrl,
      ...(uploadedDocuments || []),
    ].filter((u) => u !== undefined && u !== null && u !== "");
    if (allDocUrls.length > 20 || !allDocUrls.every(isAllowedDocumentUrl)) {
      throw new HttpError(
        400,
        "Tautan berkas tidak valid. Silakan unggah ulang berkas Anda.",
      );
    }

    const training = await dbService.getTrainingById(trainingId);
    if (!training)
      throw new HttpError(404, "Program Pelatihan tidak ditemukan.");

    const batch = (training.batches || []).find((b) => b.id === batchId);
    if (!batch)
      throw new HttpError(404, "Angkatan / Batch Pelatihan tidak ditemukan.");

    assertBatchOpen(batch);
    const pricePaid = resolvePrice(batch, selectedPackage, body.pricePaid);

    // Ambil slot secara atomik; gagal berarti kuota baru saja penuh / batch ditutup
    if (!(await reserveSlot(trainingId, batchId, Number(batch.quota || 0))))
      throw FULL_ERROR();

    let registration;
    try {
      registration = await dbService.createRegistration({
        fullName,
        email,
        phone,
        birthPlaceDate,
        address,
        province,
        city,
        nik: nik || "",
        education,
        institution: institution || "Tidak Ada",
        trainingId,
        batchId,
        selectedPackage,
        pricePaid,
        uploadedDocuments: uploadedDocuments || [],
        ktpUrl,
        buktiBayarUrl,
        buktiInstagramUrl,
        buktiIjazahUrl,
        buktiSertifikatPelatihanUrl,
      });
    } catch (err) {
      await releaseSlot(trainingId, batchId); // jangan kehilangan slot kalau penyimpanan gagal
      throw err;
    }

    // Notifikasi email tidak menghalangi respons
    sendRegistrationNotification({
      fullName,
      email,
      phone,
      trainingTitle: training.title,
      batchName: batch.name,
      selectedPackage,
      pricePaid,
    }).catch((err) =>
      console.error("[Email] Registration notification error:", err),
    );

    return registration;
  },

  /** Mengambil isi satu dokumen pendaftar (hanya dipanggil dari route khusus petugas/admin). */
  async getDocument(id: string, key: string) {
    const reg = await dbService.getRegistrationById(id);
    if (!reg) throw new HttpError(404, "Data registrasi tidak ditemukan.");

    let url: string | undefined;
    if (Object.prototype.hasOwnProperty.call(DOC_FIELDS, key)) {
      url = reg[DOC_FIELDS[key as keyof typeof DOC_FIELDS]];
    } else {
      const m = key.match(/^u(\d{1,2})$/);
      if (m) url = reg.uploadedDocuments?.[Number(m[1])];
    }
    if (!url) throw new HttpError(404, "Berkas tidak ditemukan.");

    // Alamat dari data pendaftar tidak pernah diambil server kecuali milik akun Cloudinary sendiri.
    if (!isOwnCloudinaryUrl(url)) {
      throw new HttpError(404, "Berkas tidak tersedia di penyimpanan.");
    }

    try {
      return await fetchStoredDocument(url);
    } catch (err) {
      console.error("[Documents] Gagal mengambil berkas:", err);
      throw new HttpError(502, "Gagal mengambil berkas dari penyimpanan.");
    }
  },

  async updateStatus(id: string, status: string) {
    if (!STATUSES.includes(status as (typeof STATUSES)[number])) {
      throw new HttpError(400, "Status tidak valid.");
    }
    const updated = await dbService.updateRegistration(id, { status } as any);
    if (!updated) throw new HttpError(404, "Data registrasi tidak ditemukan.");
    return updated;
  },

  async remove(id: string) {
    const registration = await dbService.getRegistrationById(id);
    if (!registration)
      throw new HttpError(404, "Data registrasi tidak ditemukan.");

    if (!(await dbService.deleteRegistration(id))) {
      throw new HttpError(404, "Data registrasi tidak ditemukan.");
    }
    await releaseSlot(registration.trainingId, registration.batchId); // kuota kembali
    return { message: "Data registrasi berhasil dihapus." };
  },
};
