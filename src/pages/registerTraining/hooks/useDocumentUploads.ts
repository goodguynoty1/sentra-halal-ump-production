import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../../services/api";

export type DocKey = "ktp" | "bayar" | "instagram" | "ijazah" | "sertifikat";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB

const emptyMap = <T>(value: T): Record<DocKey, T> => ({
  ktp: value,
  bayar: value,
  instagram: value,
  ijazah: value,
  sertifikat: value,
});

export const useDocumentUploads = () => {
  const [urls, setUrls] = useState<Record<DocKey, string>>(emptyMap(""));
  const [uploading, setUploading] = useState<Record<DocKey, boolean>>(
    emptyMap(false),
  );

  const setUrl = (key: DocKey, url: string) =>
    setUrls((p) => ({ ...p, [key]: url }));
  const setBusy = (key: DocKey, busy: boolean) =>
    setUploading((p) => ({ ...p, [key]: busy }));

  const upload = (file: File, key: DocKey) => {
    if (file.size > MAX_SIZE) {
      toast.error(`Berkas "${file.name}" terlalu besar (maksimal 5MB).`);
      return;
    }

    setBusy(key, true);
    const reader = new FileReader();

    reader.onload = async () => {
      try {
        const res = await api.uploadFile(
          file.name,
          file.type,
          reader.result as string,
        );
        setUrl(key, res.url);
        toast.success(`Berkas "${file.name}" berhasil diunggah.`);
      } catch (err: any) {
        toast.error(
          `Gagal mengunggah "${file.name}": ${err.message || "Error"}`,
        );
      } finally {
        setBusy(key, false);
      }
    };
    reader.onerror = () => {
      toast.error("Gagal membaca berkas.");
      setBusy(key, false);
    };
    reader.readAsDataURL(file);
  };

  const remove = (key: DocKey) => {
    setUrl(key, "");
    toast.success("Berkas berhasil dihapus.");
  };

  const isUploading = Object.values(uploading).some(Boolean);

  return { urls, uploading, isUploading, upload, remove };
};
