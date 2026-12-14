import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../../services/api";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export const useAssetUpload = () => {
  const [isUploading, setIsUploading] = useState(false);

  const upload = (
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (url: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_SIZE) {
      toast.error("Ukuran berkas gambar maksimal 5MB.");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();

    reader.onload = async () => {
      try {
        toast.loading("Mengunggah gambar ke cloud...", {
          id: "asset-uploading",
        });
        const res = await api.uploadFile(
          file.name,
          file.type,
          reader.result as string,
        );
        onSuccess(res.url);
        toast.success("Gambar berhasil diunggah!", { id: "asset-uploading" });
      } catch (err: any) {
        toast.error(`Gagal mengunggah gambar: ${err.message || "Error"}`, {
          id: "asset-uploading",
        });
      } finally {
        setIsUploading(false);
      }
    };
    reader.onerror = () => {
      toast.error("Gagal membaca berkas gambar.");
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return { isUploading, upload };
};
