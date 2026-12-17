import "dotenv/config";
import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import path from "path";
import { detectFileType } from "./fileValidation";

// Configure Cloudinary using environment variables
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

const isCloudinaryConfigured = !!(cloudName && apiKey && apiSecret);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
  console.log(
    "[Cloudinary] SDK configured successfully with environment keys.",
  );
} else {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "[Cloudinary] Production requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }

  console.warn(
    "[Cloudinary] Development mode: using simulated storage because credentials are not configured.",
  );
}

// Hanya URL dari akun Cloudinary milik sendiri yang dianggap sah.
const OWN_ASSET_PREFIX = cloudName
  ? `https://res.cloudinary.com/${cloudName}/`
  : null;

export function isOwnCloudinaryUrl(url: unknown): url is string {
  return (
    typeof url === "string" &&
    !!OWN_ASSET_PREFIX &&
    url.startsWith(OWN_ASSET_PREFIX)
  );
}

/**
 * URL berkas yang boleh disimpan pada data pendaftaran.
 * Cloudinary aktif -> harus dari akun sendiri. Mode simulasi (tanpa Cloudinary) -> "/uploads/...".
 */
export function isAllowedDocumentUrl(url: unknown): boolean {
  if (typeof url !== "string" || url.length === 0 || url.length > 600)
    return false;
  if (isCloudinaryConfigured) return isOwnCloudinaryUrl(url);
  return url.startsWith("/uploads/");
}

/**
 * Berkas yang boleh dilampirkan pada pendaftaran: hanya berkas PRIVAT hasil unggahan peserta.
 * Gambar situs (berita, galeri, staf) atau berkas publik lain ditolak, sehingga data pribadi
 * tidak pernah menunjuk ke berkas yang bisa dibuka siapa saja lewat URL.
 */
export function isPrivateDocumentUrl(url: unknown): boolean {
  if (!isAllowedDocumentUrl(url)) return false;
  if (!isCloudinaryConfigured) return true; // mode simulasi: "/uploads/..."
  const asset = parseCloudinaryUrl(url as string);
  return (
    !!asset &&
    asset.deliveryType === "authenticated" &&
    asset.publicId.startsWith("sentra-halal-ump/private-documents/")
  );
}

export interface UploadOptions {
  /** Berkas privat: tidak bisa dibuka hanya dengan URL-nya (wajib bertanda tangan dari server). */
  private?: boolean;
}

/**
 * Uploads a base64 encoded file directly to Cloudinary.
 * Tanpa kredensial Cloudinary (mode pengembangan) dipakai URL simulasi.
 * Jika Cloudinary AKTIF tetapi unggahan gagal, error dilempar (bukan URL palsu),
 * supaya peserta tahu unggahannya gagal dan bisa mengulang.
 */
export async function uploadToCloudinary(
  fileContentBase64: string,
  fileName: string,
  folderName: string = "sentra-halal-ump",
  options: UploadOptions = {},
): Promise<{ url: string; publicId?: string; isSimulated: boolean }> {
  if (!isCloudinaryConfigured) {
    const safeName = fileName.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    return {
      url: `/uploads/${Date.now()}_${safeName}`,
      isSimulated: true,
    };
  }

  // Check and prepend data URI scheme if not present
  let uploadStr = fileContentBase64;
  if (!fileContentBase64.startsWith("data:")) {
    const ext = fileName.split(".").pop()?.toLowerCase();
    let mime = "image/png";
    if (ext === "pdf") mime = "application/pdf";
    else if (ext === "jpg" || ext === "jpeg") mime = "image/jpeg";
    uploadStr = `data:${mime};base64,${fileContentBase64}`;
  }

  const cleanName = path.parse(fileName).name.replace(/[^a-zA-Z0-9\-]/g, "_");
  // Akhiran acak membuat alamat berkas tidak bisa ditebak.
  const randomPart = crypto.randomBytes(8).toString("hex");

  const result = await cloudinary.uploader.upload(uploadStr, {
    folder: folderName,
    public_id: `${cleanName}_${Date.now()}_${randomPart}`,
    resource_type: "auto",
    type: options.private ? "authenticated" : "upload",
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    isSimulated: false,
  };
}

export interface CloudinaryAsset {
  resourceType: "image" | "raw" | "video";
  deliveryType: "upload" | "authenticated" | "private";
  publicId: string;
  version?: string;
  format?: string;
}

/**
 * Membaca URL Cloudinary MILIK SENDIRI menjadi bagian-bagiannya
 * (jenis sumber, jenis pengiriman, public id, versi, format). URL lain -> null.
 */
export function parseCloudinaryUrl(url: string): CloudinaryAsset | null {
  if (!isOwnCloudinaryUrl(url) || !OWN_ASSET_PREFIX) return null;

  const m = url
    .slice(OWN_ASSET_PREFIX.length)
    .split("?")[0]
    .match(
      /^(image|raw|video)\/(upload|authenticated|private)\/(?:s--[^/]+--\/)?(?:v(\d+)\/)?(.+)$/,
    );
  if (!m) return null;

  try {
    const resourceType = m[1] as CloudinaryAsset["resourceType"];
    const deliveryType = m[2] as CloudinaryAsset["deliveryType"];
    const version = m[3];
    const rest = decodeURIComponent(m[4]);

    // Gambar/PDF: ekstensi di URL adalah "format", bukan bagian public id. Raw: ekstensi bagian dari id.
    let publicId = rest;
    let format: string | undefined;
    if (resourceType !== "raw") {
      const dot = rest.lastIndexOf(".");
      if (dot > rest.lastIndexOf("/")) {
        format = rest.slice(dot + 1);
        publicId = rest.slice(0, dot);
      }
    }
    return { resourceType, deliveryType, publicId, version, format };
  } catch {
    return null;
  }
}

/** Kompatibilitas: bentuk lama yang dipakai bagian lain. */
export function getCloudinaryInfoFromUrl(
  url: string,
): { publicId: string; resourceType: string; deliveryType: string } | null {
  const a = parseCloudinaryUrl(url);
  return a
    ? {
        publicId: a.publicId,
        resourceType: a.resourceType,
        deliveryType: a.deliveryType,
      }
    : null;
}

/** URL pengiriman. Berkas privat diberi tanda tangan agar server boleh mengambilnya. */
export function buildDeliveryUrl(asset: CloudinaryAsset): string {
  return cloudinary.url(asset.publicId, {
    resource_type: asset.resourceType,
    type: asset.deliveryType,
    version: asset.version,
    format: asset.format,
    sign_url: asset.deliveryType !== "upload",
    secure: true,
  });
}

const MAX_DOCUMENT_BYTES = 6 * 1024 * 1024;

export class DocumentFetchError extends Error {}

/**
 * Mengambil berkas dokumen (publik maupun privat) dari Cloudinary di sisi SERVER.
 * Alamat bertanda tangan tidak pernah dikirim ke browser. Jenis berkas ditentukan dari isinya.
 */
export async function fetchStoredDocument(
  url: string,
): Promise<{ buffer: Buffer; mime: string; ext: string }> {
  const asset = parseCloudinaryUrl(url);
  if (!asset) throw new DocumentFetchError("URL berkas tidak dikenali.");

  const res = await fetch(buildDeliveryUrl(asset), {
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok)
    throw new DocumentFetchError(`Penyimpanan membalas ${res.status}.`);

  const declared = Number(res.headers.get("content-length") || 0);
  if (declared > MAX_DOCUMENT_BYTES)
    throw new DocumentFetchError("Berkas terlalu besar.");

  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length > MAX_DOCUMENT_BYTES)
    throw new DocumentFetchError("Berkas terlalu besar.");

  const detected = detectFileType(buffer);
  if (!detected) throw new DocumentFetchError("Jenis berkas tidak dikenali.");
  return { buffer, mime: detected.mime, ext: detected.ext };
}

/**
 * Deletes an asset from Cloudinary using its secure URL string.
 * Menghormati jenis pengiriman (publik/privat) dan hanya menyentuh aset milik akun sendiri.
 */
export async function deleteFromCloudinary(url: string): Promise<boolean> {
  if (!isCloudinaryConfigured) {
    console.log(
      "[Cloudinary] Simulation mode active. Skipping real delete for URL:",
      url,
    );
    return true;
  }

  const asset = parseCloudinaryUrl(url);
  if (!asset) {
    return false;
  }

  try {
    console.log(
      `[Cloudinary] Deleting asset: "${asset.publicId}" [${asset.resourceType}/${asset.deliveryType}]`,
    );
    const result = await cloudinary.uploader.destroy(asset.publicId, {
      resource_type: asset.resourceType,
      type: asset.deliveryType,
      invalidate: true,
    });

    console.log("[Cloudinary] Asset delete result:", result);
    return result.result === "ok";
  } catch (err: any) {
    console.warn(
      "[Cloudinary] Non-blocking deletion failure:",
      err.message || err,
    );
    return false;
  }
}
