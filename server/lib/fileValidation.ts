/**
 * Validasi berkas unggahan berdasarkan ISI file (magic bytes), bukan nama atau tipe yang
 * dikirim browser, karena keduanya bisa dipalsukan.
 *
 * Yang diizinkan: JPG, PNG, WEBP, GIF (gambar) dan PDF (dokumen). Maksimal 5 MB.
 * SVG, HTML, DOC/XLS, dan file lain ditolak.
 */

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB, sama dengan batas di frontend

export type UploadKind = "image" | "document";

export interface ValidUpload {
  ok: true;
  mime: string;
  ext: string;
  kind: UploadKind;
  bytes: number;
  /** Data URI yang dibangun ulang dari tipe hasil deteksi (bukan dari klaim klien). */
  dataUri: string;
}

export interface InvalidUpload {
  ok: false;
  message: string;
}

const REJECT_TYPE =
  "Format berkas tidak didukung. Gunakan JPG, PNG, WEBP, GIF, atau PDF.";

function startsWith(buf: Buffer, bytes: number[], offset = 0): boolean {
  if (buf.length < offset + bytes.length) return false;
  return bytes.every((b, i) => buf[offset + i] === b);
}

export function detectFileType(
  buf: Buffer,
): { mime: string; ext: string; kind: UploadKind } | null {
  if (startsWith(buf, [0xff, 0xd8, 0xff]))
    return { mime: "image/jpeg", ext: "jpg", kind: "image" };
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    return { mime: "image/png", ext: "png", kind: "image" };
  // WEBP: "RIFF" ???? "WEBP"
  if (
    startsWith(buf, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(buf, [0x57, 0x45, 0x42, 0x50], 8)
  )
    return { mime: "image/webp", ext: "webp", kind: "image" };
  // GIF87a / GIF89a
  if (
    startsWith(buf, [0x47, 0x49, 0x46, 0x38]) &&
    (buf[4] === 0x37 || buf[4] === 0x39) &&
    buf[5] === 0x61
  )
    return { mime: "image/gif", ext: "gif", kind: "image" };
  // %PDF-
  if (startsWith(buf, [0x25, 0x50, 0x44, 0x46, 0x2d]))
    return { mime: "application/pdf", ext: "pdf", kind: "document" };
  return null;
}

/** PDF yang memuat JavaScript atau perintah peluncur tidak dipakai untuk KTP/ijazah/bukti bayar. */
function pdfLooksActive(buf: Buffer): boolean {
  return /\/(JavaScript|JS|Launch)\b/.test(buf.toString("latin1"));
}

export function validateUpload(
  fileContent: unknown,
): ValidUpload | InvalidUpload {
  if (typeof fileContent !== "string" || fileContent.length === 0) {
    return { ok: false, message: "Konten berkas wajib disertakan." };
  }

  // Terima "data:<tipe>;base64,<data>" maupun base64 polos.
  const match = fileContent.match(/^data:[^,]*;base64,/i);
  const base64 = match ? fileContent.slice(match[0].length) : fileContent;

  // Perkiraan ukuran sebelum didekode, supaya berkas raksasa tidak memakai memori.
  const estimatedBytes = Math.floor((base64.length * 3) / 4);
  if (estimatedBytes > MAX_UPLOAD_BYTES + 16) {
    return {
      ok: false,
      message: "Ukuran berkas terlalu besar (maksimal 5MB).",
    };
  }

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64.replace(/\s/g, ""))) {
    return { ok: false, message: "Isi berkas tidak valid." };
  }

  const buf = Buffer.from(base64, "base64");
  if (buf.length === 0) return { ok: false, message: "Berkas kosong." };
  if (buf.length > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      message: "Ukuran berkas terlalu besar (maksimal 5MB).",
    };
  }

  const detected = detectFileType(buf);
  if (!detected) return { ok: false, message: REJECT_TYPE };

  if (detected.mime === "application/pdf" && pdfLooksActive(buf)) {
    return {
      ok: false,
      message:
        "PDF ini memuat konten aktif dan tidak dapat diunggah. Simpan ulang sebagai PDF biasa atau unggah foto/scan.",
    };
  }

  return {
    ok: true,
    mime: detected.mime,
    ext: detected.ext,
    kind: detected.kind,
    bytes: buf.length,
    dataUri: `data:${detected.mime};base64,${buf.toString("base64")}`,
  };
}

/** Nama berkas aman: tanpa path, hanya huruf/angka/-/_, ekstensi mengikuti hasil deteksi. */
export function sanitizeFileName(name: unknown, ext: string): string {
  const raw = typeof name === "string" ? name : "";
  const base = raw.split(/[\\/]/).pop() ?? "";
  const withoutExt = base.replace(/\.[^.]*$/, "");
  const clean = withoutExt
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);
  return `${clean || "berkas"}.${ext}`;
}
