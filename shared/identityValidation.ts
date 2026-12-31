/**
 * Aturan identitas peserta, dipakai di DUA tempat dengan kode yang sama:
 *  - browser: memberi pesan kesalahan seketika saat peserta mengisi formulir
 *  - server : penjaga yang sebenarnya (pemeriksaan di browser bisa dilewati lewat API)
 *
 * Ini memeriksa KEWAJARAN data (struktur NIK, kecocokan NIK dengan tanggal lahir, format nomor
 * seluler). Memastikan NIK benar-benar terdaftar di Dukcapil atau nomor WhatsApp benar-benar milik
 * peserta butuh layanan eksternal (API Dukcapil / kode OTP WhatsApp) dan tidak dicakup di sini.
 */

// Kode provinsi (2 digit pertama NIK) menurut Kemendagri, termasuk provinsi baru di Papua.
const PROVINCE_CODES = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 31, 32, 33, 34, 35, 36, 51, 52, 53,
  61, 62, 63, 64, 65, 71, 72, 73, 74, 75, 76, 81, 82, 91, 92, 93, 94, 95, 96,
]);

/** Peserta wajib memiliki KTP, yang baru diterbitkan pada usia 17 tahun. */
export const MIN_AGE_YEARS = 17;
const MAX_AGE_YEARS = 100;

export const INVALID_PHONE_MESSAGE =
  "Nomor WhatsApp harus nomor seluler Indonesia yang diawali 08 atau 62 (contoh: 081234567890).";

interface DateParts {
  year: number;
  month: number;
  day: number;
}

/** Membaca "YYYY-MM-DD"; null jika bukan tanggal yang nyata di kalender (mis. 2000-02-31). */
export function parseIsoDate(value: string): DateParts | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const d = new Date(Date.UTC(year, month - 1, day));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

/** @returns pesan kesalahan, atau null jika tanggal lahir wajar */
export function validateBirthDate(
  value: string,
  today: Date = new Date(),
): string | null {
  const b = parseIsoDate(value);
  if (!b) return "Tanggal lahir tidak valid.";

  let age = today.getUTCFullYear() - b.year;
  const beforeBirthday =
    today.getUTCMonth() + 1 < b.month ||
    (today.getUTCMonth() + 1 === b.month && today.getUTCDate() < b.day);
  if (beforeBirthday) age -= 1;

  if (age < 0 || age > MAX_AGE_YEARS) return "Tanggal lahir tidak valid.";
  if (age < MIN_AGE_YEARS) {
    return `Peserta harus berusia minimal ${MIN_AGE_YEARS} tahun (sesuai usia pemilik KTP).`;
  }
  return null;
}

/**
 * Struktur NIK: PPKKCC DDMMYY SSSS
 *   PP KK CC = provinsi, kabupaten/kota, kecamatan
 *   DDMMYY   = tanggal lahir (untuk perempuan, tanggal ditambah 40)
 *   SSSS     = nomor urut
 * @returns pesan kesalahan, atau null jika NIK wajar dan cocok dengan tanggal lahir
 */
export function validateNik(nik: string, birthDateIso: string): string | null {
  if (!/^\d{16}$/.test(nik)) return "NIK harus 16 digit angka.";

  if (!PROVINCE_CODES.has(Number(nik.slice(0, 2)))) {
    return "NIK tidak valid: kode provinsi pada 2 digit pertama tidak dikenali. Periksa kembali NIK di KTP Anda.";
  }
  if (nik.slice(2, 4) === "00" || nik.slice(4, 6) === "00") {
    return "NIK tidak valid: kode kabupaten/kota atau kecamatan tidak sesuai. Periksa kembali NIK di KTP Anda.";
  }
  if (nik.slice(12) === "0000") {
    return "NIK tidak valid: nomor urut tidak sesuai. Periksa kembali NIK di KTP Anda.";
  }

  const b = parseIsoDate(birthDateIso);
  if (!b) return "Tanggal lahir tidak valid.";

  const rawDay = Number(nik.slice(6, 8));
  const day = rawDay > 40 ? rawDay - 40 : rawDay; // perempuan: +40
  const month = Number(nik.slice(8, 10));
  const yy = nik.slice(10, 12);
  const birthYY = String(b.year % 100).padStart(2, "0");

  if (day !== b.day || month !== b.month || yy !== birthYY) {
    return "NIK tidak sesuai dengan tanggal lahir. Digit ke-7 sampai ke-12 NIK adalah tanggal lahir (DDMMYY; untuk perempuan tanggalnya ditambah 40). Periksa kembali NIK dan tanggal lahir Anda.";
  }
  return null;
}

/**
 * Menyeragamkan nomor seluler Indonesia ke format 628xxxxxxxxx.
 * @returns nomor ternormalisasi, atau null jika bukan nomor seluler Indonesia yang wajar
 */
export function normalizeIndonesianMobile(value: string): string | null {
  let d = value.replace(/[\s()+-]/g, "");
  if (!/^\d+$/.test(d)) return null;
  if (d.startsWith("620"))
    d = `62${d.slice(3)}`; // "+62 0812..." salah ketik umum
  else if (d.startsWith("0")) d = `62${d.slice(1)}`;
  else if (d.startsWith("8")) d = `62${d}`;
  return /^628\d{8,11}$/.test(d) ? d : null;
}
