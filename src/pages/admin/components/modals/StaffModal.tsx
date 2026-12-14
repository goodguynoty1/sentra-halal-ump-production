import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { api } from "../../../../services/api";
import { IStaff } from "../../../../types";
import { useAssetUpload } from "../../hooks/useAssetUpload";
import { DEFAULT_STAFF_IMAGE } from "../../constants/defaultImages";
import { ModalShell } from "../common/ModalShell";
import { ImageUploadField } from "../common/ImageUploadField";

interface Props {
  isOpen: boolean;
  item: IStaff | null;
  onClose: () => void;
  onSaved: () => void;
}

export const StaffModal: React.FC<Props> = ({
  isOpen,
  item,
  onClose,
  onSaved,
}) => {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [dept, setDept] = useState("");
  const [image, setImage] = useState("");
  const { isUploading, upload } = useAssetUpload();

  useEffect(() => {
    if (isOpen) {
      setName(item?.name ?? "");
      setRole(item?.role ?? "");
      setDept(item?.dept ?? "");
      setImage(item?.image ?? "");
    }
  }, [isOpen, item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !role || !dept) {
      toast.error("Nama, Jabatan, dan Divisi wajib diisi.");
      return;
    }
    const payload = {
      name,
      role,
      dept,
      image: image.trim() || DEFAULT_STAFF_IMAGE,
    };

    try {
      if (item?._id) {
        await api.updateStaff(item._id, payload);
        toast.success(`Pengurus "${name}" berhasil diperbarui.`);
      } else {
        await api.createStaff(payload);
        toast.success(`Pengurus baru "${name}" berhasil ditambahkan.`);
      }
      onClose();
      onSaved();
    } catch (err: any) {
      toast.error(`Gagal menyimpan pengurus: ${err.message || "Error"}`);
    }
  };

  const inputClass =
    "w-full border rounded p-2.5 focus:ring-1 focus:ring-blue-700 outline-none font-medium text-slate-900";

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={item ? "Ubah Rincian Pengurus" : "Tambah Pengurus Baru"}
    >
      <form
        onSubmit={handleSubmit}
        className="p-6 space-y-4 overflow-y-auto flex-grow"
      >
        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Nama Lengkap & Gelar
          </label>
          <input
            type="text"
            required
            className={inputClass}
            placeholder="Contoh: Dr. H. Slamet, M.Si."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Jabatan Kepengurusan
          </label>
          <input
            type="text"
            required
            className={inputClass}
            placeholder="Contoh: Wakil Ketua Bidang Halal"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Divisi / Bidang / Bagian
          </label>
          <input
            type="text"
            required
            className={inputClass}
            placeholder="Contoh: Edukasi & Pengabdian"
            value={dept}
            onChange={(e) => setDept(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label className="block font-bold text-slate-700">
              Foto Pengurus (URL / File)
            </label>
            <span className="text-[10px] text-slate-500 font-medium bg-slate-100 px-1 py-0.5 rounded">
              Opsional
            </span>
          </div>
          <ImageUploadField
            value={image}
            onChange={setImage}
            onFileSelected={(e) => upload(e, setImage)}
            disabled={isUploading}
            placeholder="https://... (atau kosongkan untuk default)"
          />
          {image && (
            <div className="mt-2 flex items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-100">
              <img
                src={image}
                alt="Pratinjau"
                referrerPolicy="no-referrer"
                className="h-10 w-10 object-cover rounded-full border"
              />
              <span className="text-[10px] text-slate-400 font-mono truncate max-w-[200px]">
                {image}
              </span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isUploading}
          className="w-full bg-[#003da5] text-white hover:bg-[#002d7a] font-bold p-3 rounded-lg uppercase tracking-widest transition-all font-mono shadow-md cursor-pointer disabled:opacity-50"
        >
          {item ? "Simpan Pembaruan" : "Tambah Pengurus"}
        </button>
      </form>
    </ModalShell>
  );
};
