import toast from "react-hot-toast";

// Hanya gambar dan PDF yang dibuka di tab baru.
const OPENABLE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
];

/**
 * Membuka dokumen pendaftar (KTP, ijazah, dll) di tab baru.
 * Berkas bersifat privat: diambil lewat server dengan sesi login admin/petugas,
 * jadi tautan langsung ke Cloudinary tidak pernah dipakai.
 *
 * docKey: "ktp" | "bayar" | "sertifikat" | "instagram" | "ijazah" | "u0", "u1", ...
 */
export async function openRegistrationDocument(
  registrationId: string,
  docKey: string,
): Promise<void> {
  // Tab dibuka dulu saat diklik supaya tidak diblokir pop-up blocker, lalu diisi setelah berkas siap.
  const win = window.open("", "_blank");
  if (win) {
    win.document.write(
      "<p style='font-family:sans-serif;padding:16px'>Memuat dokumen...</p>",
    );
  }

  try {
    // Cookie sesi terkirim otomatis oleh browser.
    const res = await fetch(
      `/api/registrations/${encodeURIComponent(registrationId)}/documents/${encodeURIComponent(docKey)}`,
      { credentials: "same-origin" },
    );

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.message || "Gagal membuka dokumen.");
    }

    const blob = await res.blob();
    if (!OPENABLE_TYPES.includes(blob.type)) {
      throw new Error("Jenis berkas tidak didukung untuk dibuka.");
    }

    const url = URL.createObjectURL(blob);
    if (win) win.location.href = url;
    else window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
  } catch (err: any) {
    win?.close();
    toast.error(err.message || "Gagal membuka dokumen.");
  }
}
