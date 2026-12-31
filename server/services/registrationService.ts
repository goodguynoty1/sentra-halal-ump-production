import { dbService } from "../database";
import { sendRegistrationNotification } from "../lib/email";
import {
  INVALID_PHONE_MESSAGE,
  normalizeIndonesianMobile,
  validateBirthDate,
  validateNik,
} from "../../shared/identityValidation";
import {
  fetchStoredDocument,
  isOwnCloudinaryUrl,
  isPrivateDocumentUrl,
} from "../lib/cloudinary";
import { IBatch } from "../models/Training";
import { releaseSlot, reserveSlot } from "../repositories/batchSlots";
import { HttpError } from "../utils/http";
import { generateRegistrationCode } from "../lib/registrationCode";

const STATUSES = ["pending", "approved", "rejected", "revision"] as const;
const NOTE_MAX = 500; // panjang maksimal catatan admin/petugas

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

// Kode dibuat SERVER (tidak pernah dari kiriman browser) dan dijamin belum dipakai.
const generateUniqueRegistrationCode = async (): Promise<string> => {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRegistrationCode();
    if (!(await dbService.findRegistrationByCode(code))) return code;
  }
  throw new HttpError(
    500,
    "Gagal membuat kode pendaftaran. Silakan coba kirim ulang.",
  );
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
      phone,
      birthPlace,
      birthDate,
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
      !phone ||
      !birthPlace ||
      !birthDate ||
      !address ||
      !province ||
      !city ||
      !nik ||
      !trainingId ||
      !batchId ||
      !selectedPackage
    ) {
      throw new HttpError(
        400,
        "Mohon lengkapi seluruh kolom isian formulir pendaftaran.",
      );
    }

    // Isian teks: harus berupa teks dengan panjang wajar; NIK harus berformat benar.
    const textFields: Record<string, number> = {
      fullName: 150,
      phone: 25,
      birthPlace: 100,
      birthDate: 10,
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
    // Tempat & tanggal lahir dipisah agar datanya rapi; tanggal disimpan sebagai YYYY-MM-DD
    const birthPlaceValue = String(birthPlace).trim();
    if (!/^[\p{L}\s.,'-]{2,100}$/u.test(birthPlaceValue)) {
      throw new HttpError(
        400,
        "Tempat lahir tidak valid. Tulis nama kota/kabupaten dengan huruf.",
      );
    }
    const birthDateError = validateBirthDate(String(birthDate));
    if (birthDateError) throw new HttpError(400, birthDateError);

    // NIK wajib berupa teks (bukan angka, agar 16 digit tidak terpotong), memiliki kode wilayah
    // yang wajar, dan cocok dengan tanggal lahir. Ini membuat NIK asal-asalan tertolak.
    if (typeof nik !== "string") {
      throw new HttpError(400, "NIK harus 16 digit angka.");
    }
    const nikValue = nik.trim();
    const nikError = validateNik(nikValue, String(birthDate));
    if (nikError) throw new HttpError(400, nikError);

    // Nomor WhatsApp: hanya nomor seluler Indonesia; disimpan sebagai angka saja
    const phoneDigits = String(phone).replace(/[\s()+-]/g, "");
    if (!normalizeIndonesianMobile(phoneDigits)) {
      throw new HttpError(400, INVALID_PHONE_MESSAGE);
    }
    for (const v of [trainingId, batchId, selectedPackage]) {
      if (typeof v !== "string" || v.length > 200) {
        throw new HttpError(
          400,
          "Isian formulir tidak valid. Periksa kembali data Anda.",
        );
      }
    }

    // Tautan berkas hanya boleh berupa berkas PRIVAT hasil unggahan peserta di penyimpanan kita.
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
    if (allDocUrls.length > 20 || !allDocUrls.every(isPrivateDocumentUrl)) {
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

    // Berkas wajib mengikuti paket yang dipilih (aturannya sama dengan formulir). Pemeriksaan di
    // browser bisa dilewati dengan mengirim data langsung ke API, jadi server memeriksanya lagi.
    if (!ktpUrl) {
      throw new HttpError(400, "Mohon unggah Scan / Foto KTP Anda (Wajib).");
    }
    // Pelatihan berbayar (Juleha, Auditor, Penyelia): pembayaran dilakukan SEBELUM formulir dikirim,
    // jadi bukti pembayaran wajib dilampirkan. Pelatihan gratis (Pendamping) tidak memerlukannya.
    if (pricePaid > 0 && !buktiBayarUrl) {
      throw new HttpError(
        400,
        "Pembayaran dilakukan sebelum mendaftar. Mohon unggah Bukti Pembayaran Anda (Wajib).",
      );
    }
    const pkg = (batch.packages || []).find((p) => p.name === selectedPackage);
    if (pkg) {
      if (
        pkg.requirements?.trainingCertificate &&
        !buktiSertifikatPelatihanUrl
      ) {
        throw new HttpError(
          400,
          "Mohon unggah Sertifikat Pelatihan sebelumnya (Wajib untuk skema ini).",
        );
      }
      if (pkg.requirements?.diploma !== false && !buktiIjazahUrl) {
        throw new HttpError(
          400,
          "Mohon unggah Bukti Scan Ijazah Terakhir (Wajib untuk skema ini).",
        );
      }
    }

    // Satu NIK hanya boleh punya satu pendaftaran aktif per angkatan (mencegah kuota habis oleh data ganda)
    if (await dbService.findActiveRegistration(nikValue, batchId)) {
      throw new HttpError(
        409,
        "Pendaftaran dengan NIK ini sudah tercatat pada angkatan tersebut. Jika Anda merasa belum pernah mendaftar, silakan hubungi admin.",
      );
    }

    // Dibuat sebelum slot diambil, supaya kalau gagal tidak ada slot yang perlu dikembalikan
    const registrationCode = await generateUniqueRegistrationCode();

    // Ambil slot secara atomik; gagal berarti kuota baru saja penuh / batch ditutup
    if (!(await reserveSlot(trainingId, batchId, Number(batch.quota || 0))))
      throw FULL_ERROR();

    let registration;
    try {
      registration = await dbService.createRegistration({
        registrationCode,
        fullName,
        phone: phoneDigits,
        birthPlace: birthPlaceValue,
        birthDate,
        address,
        province,
        city,
        nik: nikValue,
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

    // Notifikasi email ke admin tidak menghalangi respons
    sendRegistrationNotification({
      fullName,
      phone: phoneDigits,
      trainingTitle: training.title,
      batchName: batch.name,
      selectedPackage,
      pricePaid,
    }).catch((err) =>
      console.error("[Email] Registration notification error:", err),
    );

    // Respons publik hanya berisi yang dibutuhkan peserta, bukan seluruh data pribadi
    return {
      registrationCode: registration.registrationCode,
      status: registration.status,
      createdAt: registration.createdAt,
    };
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

  async updateStatus(
    id: string,
    status: string,
    note?: unknown,
    actor?: string,
  ) {
    if (!STATUSES.includes(status as (typeof STATUSES)[number])) {
      throw new HttpError(400, "Status tidak valid.");
    }
    const cleanNote = typeof note === "string" ? note.trim() : "";
    if (cleanNote.length > NOTE_MAX) {
      throw new HttpError(400, `Catatan maksimal ${NOTE_MAX} karakter.`);
    }
    // "Menunggu perbaikan" wajib punya catatan agar petugas lain tahu apa yang harus diperbaiki.
    if (status === "revision" && !cleanNote) {
      throw new HttpError(
        400,
        "Catatan wajib diisi agar admin/petugas tahu data apa yang perlu diperbaiki.",
      );
    }
    // Catatan hanya berlaku untuk ditolak / menunggu perbaikan; status lain menghapusnya.
    const keepNote =
      (status === "rejected" || status === "revision") && cleanNote !== "";
    const current = await dbService.getRegistrationById(id);
    if (!current) throw new HttpError(404, "Data registrasi tidak ditemukan.");

    // Pendaftaran yang ditolak tidak lagi memakai kursi batch. Perpindahan status yang
    // melewati batas "ditolak" mengubah jumlah kursi terpakai.
    const holdsSlotNow = current.status !== "rejected";
    const willHoldSlot = status !== "rejected";
    const reactivating = !holdsSlotNow && willHoldSlot;

    // Mengaktifkan kembali yang sempat ditolak: kursi diambil lagi dan bisa gagal bila sudah penuh.
    // Batas "open/closed" diabaikan agar admin tetap bisa memperbaiki salah tolak setelah batch ditutup.
    if (reactivating) {
      const training = await dbService.getTrainingById(current.trainingId);
      const batch = training?.batches?.find((b) => b.id === current.batchId);
      const reserved =
        !!batch &&
        (await reserveSlot(
          current.trainingId,
          current.batchId,
          Number(batch.quota || 0),
          { requireOpen: false },
        ));
      if (!reserved) {
        throw new HttpError(
          409,
          "Kuota batch ini sudah penuh, sehingga pendaftaran yang ditolak belum bisa diaktifkan kembali. Tambah kuota batch atau kosongkan kursi lebih dulu.",
        );
      }
    }

    const updated = await dbService.updateRegistration(id, {
      status,
      statusNote: keepNote ? cleanNote : "",
      statusNoteBy: keepNote ? (actor ?? "") : "",
      statusNoteAt: keepNote ? new Date().toISOString() : "",
    } as any);
    if (!updated) {
      if (reactivating) await releaseSlot(current.trainingId, current.batchId); // batalkan kursi yang tadi diambil
      throw new HttpError(404, "Data registrasi tidak ditemukan.");
    }

    // Baru ditolak: kursi dikembalikan ke batch
    if (holdsSlotNow && !willHoldSlot) {
      await releaseSlot(current.trainingId, current.batchId);
    }
    return updated;
  },

  async remove(id: string) {
    const registration = await dbService.getRegistrationById(id);
    if (!registration)
      throw new HttpError(404, "Data registrasi tidak ditemukan.");

    if (!(await dbService.deleteRegistration(id))) {
      throw new HttpError(404, "Data registrasi tidak ditemukan.");
    }
    // Yang berstatus ditolak sudah mengembalikan kursinya saat ditolak, jangan dikembalikan dua kali
    if (registration.status !== "rejected") {
      await releaseSlot(registration.trainingId, registration.batchId); // kuota kembali
    }
    return { message: "Data registrasi berhasil dihapus." };
  },
};
