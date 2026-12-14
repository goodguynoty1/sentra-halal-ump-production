import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { api } from "../../../../services/api";
import { IGalleryItem } from "../../../../types";
import { useAssetUpload } from "../../hooks/useAssetUpload";
import { ModalShell } from "../common/ModalShell";
import { ImageUploadField } from "../common/ImageUploadField";

interface Props {
  isOpen: boolean;
  item: IGalleryItem | null; // null = mode tambah
  onClose: () => void;
  onSaved: () => void;
}

export const GalleryModal: React.FC<Props> = ({
  isOpen,
  item,
  onClose,
  onSaved,
}) => {
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const { isUploading, upload } = useAssetUpload();

  // Isi form setiap kali modal dibuka
  useEffect(() => {
    if (isOpen) {
      setLabel(item?.label ?? "");
      setUrl(item?.url ?? "");
    }
  }, [isOpen, item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label || !url) {
      toast.error("Semua kolom isian wajib diisi.");
      return;
    }
    try {
      if (item?._id) {
        await api.updateGalleryItem(item._id, { label, url });
        toast.success("Item galeri berhasil diperbarui.");
      } else {
        await api.createGalleryItem({ label, url });
        toast.success("Item galeri baru berhasil ditambahkan.");
      }
      onClose();
      onSaved();
    } catch (err: any) {
      toast.error(`Gagal menyimpan galeri: ${err.message || "Error"}`);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={item ? "Ubah Rincian Foto" : "Suntikkan Foto Galeri"}
    >
      <form
        onSubmit={handleSubmit}
        className="p-6 space-y-4 overflow-y-auto flex-grow"
      >
        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Keterangan / Label Foto
          </label>
          <input
            type="text"
            required
            className="w-full border rounded p-2.5 focus:ring-1 focus:ring-blue-700 outline-none font-medium text-slate-900"
            placeholder="Contoh: Sinergi Bersama Dinas Koperasi"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Foto Kegiatan (URL / File)
          </label>
          <ImageUploadField
            required
            value={url}
            onChange={setUrl}
            onFileSelected={(e) => upload(e, setUrl)}
            disabled={isUploading}
            placeholder="https://images.unsplash.com/..."
          />
          {url && (
            <div className="mt-2 flex flex-col bg-slate-50 p-2 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-400 font-mono mb-2 block truncate">
                {url}
              </span>
              <img
                src={url}
                alt="Pratinjau"
                referrerPolicy="no-referrer"
                className="h-28 w-full object-cover rounded border"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isUploading}
          className="w-full bg-[#003da5] text-white hover:bg-[#002d7a] font-bold p-3 rounded-lg uppercase tracking-widest transition-all font-mono shadow-md cursor-pointer disabled:opacity-50"
        >
          {item ? "Simpan Pembaruan" : "Simpan Foto Galeri"}
        </button>
      </form>
    </ModalShell>
  );
};
