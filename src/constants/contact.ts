/**
 * Data kontak Sentra Halal UMP. Ubah di sini, semua halaman ikut berubah.
 */

/** Nomor WhatsApp dalam format internasional, tanpa "+", spasi, atau strip. */
export const WHATSAPP_NUMBER = "6285133711887";
export const WHATSAPP_DISPLAY = "+62 851-3371-1887";

export const CONTACT_EMAIL = "sentrahalal@ump.ac.id";
export const OFFICE_HOURS = "Senin - Jumat | 08:00 - 15:30 WIB";
export const OFFICE_TITLE = "Kantor Administrasi & Klinik Konsultasi";
export const OFFICE_ADDRESS =
  "Halal Center UMP, Jl. KH. Ahmad Dahlan, Dukuhwaluh, Purwokerto, Banyumas, Jawa Tengah 53182";

/**
 * Rekening pembayaran pelatihan berbayar (Juleha, Auditor, Penyelia).
 * Isi ketiganya agar rekening tampil di formulir pendaftaran. Jika ada yang
 * kosong, formulir menampilkan tombol WhatsApp untuk menanyakan rekening ke admin.
 */
export const PAYMENT_ACCOUNT = {
  bank: "Bank Mandiri", // contoh: "Bank Syariah Indonesia (BSI)"
  accountNumber: "180-00-1309326-7", // contoh: "1234567890"
  accountName: "Diniatik", // nama pemilik rekening
};

/** Pesan pembuka bawaan jika pengunjung membuka chat tanpa memilih topik. */
export const DEFAULT_WHATSAPP_MESSAGE =
  "Assalamualaikum Sentra Halal UMP, saya ingin berkonsultasi.";

/**
 * Sosial media. Isi username tanpa tanda "@".
 * Platform dengan username kosong ("") tidak ditampilkan di footer.
 */
export const INSTAGRAM_HANDLE = "sentrahalal_ump";
export const TIKTOK_HANDLE = ""; // TODO: isi username TikTok resmi, misalnya "sentrahalal_ump"

export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;
export const TIKTOK_URL = `https://www.tiktok.com/@${TIKTOK_HANDLE}`;
