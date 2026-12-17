import { randomInt } from "crypto";

// 32 karakter. Huruf I dan O serta angka 0 dan 1 sengaja dibuang
// supaya tidak tertukar saat kode dibaca, diketik, atau dikirim lewat WhatsApp.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const SUFFIX_LENGTH = 6;

/**
 * Membuat kode pendaftaran, contoh: SHL-2612-K7M3QX
 *  - SHL   : awalan Sentra Halal
 *  - 2612  : tahun + bulan pendaftaran (26 = 2026, 12 = Desember)
 *  - K7M3QX: 6 karakter acak dari crypto.randomInt (tidak bisa ditebak urutannya)
 */
export function generateRegistrationCode(now: Date = new Date()): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");

  let suffix = "";
  for (let i = 0; i < SUFFIX_LENGTH; i++) {
    suffix += ALPHABET[randomInt(ALPHABET.length)];
  }
  return `SHL-${yy}${mm}-${suffix}`;
}
