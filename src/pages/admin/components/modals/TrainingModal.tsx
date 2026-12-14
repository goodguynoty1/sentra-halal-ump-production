import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { api } from "../../../../services/api";
import { ITraining, TrainingCategory } from "../../../../types";
import { useAssetUpload } from "../../hooks/useAssetUpload";
import { slugify } from "../../utils/slugify";
import { DEFAULT_TRAINING_IMAGE } from "../../constants/defaultImages";
import { ModalShell } from "../common/ModalShell";
import { ImageUploadField } from "../common/ImageUploadField";

interface Props {
  isOpen: boolean;
  item: ITraining | null; // null = buat baru
  onClose: () => void;
  onSaved: () => void;
}

const CATEGORIES: { value: TrainingCategory; label: string }[] = [
  { value: "Juleha", label: "Juleha (Juru Sembelih Halal)" },
  { value: "Auditor", label: "Auditor (Auditor Halal)" },
  { value: "Penyelia", label: "Penyelia (Penyelia Halal)" },
  { value: "Pendamping", label: "Pendamping (Pendamping PPH)" },
];

const splitComma = (text: string) =>
  text
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

const inputClass =
  "w-full border rounded p-2 focus:ring-1 focus:ring-blue-700 outline-none";

export const TrainingModal: React.FC<Props> = ({
  isOpen,
  item,
  onClose,
  onSaved,
}) => {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<TrainingCategory>("Juleha");
  const [desc, setDesc] = useState("");
  const [requirements, setRequirements] = useState("");
  const [benefits, setBenefits] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);
  const { isUploading, upload } = useAssetUpload();

  useEffect(() => {
    if (!isOpen) return;
    if (item) {
      setTitle(item.title);
      setSlug(item.slug);
      setCategory(item.category);
      setDesc(item.description);
      setRequirements((item.requirements ?? []).join(", "));
      setBenefits((item.benefits ?? []).join(", "));
      setImage(item.image);
    } else {
      setTitle("");
      setSlug("");
      setCategory("Juleha");
      setDesc("");
      setRequirements("Beragama Islam, Minimal SMA/K, KTP terlampir");
      setBenefits(
        "Sertifikat kelulusan kompetensi resmi, Modul handout, Makan siang offline",
      );
      setImage(DEFAULT_TRAINING_IMAGE);
    }
  }, [isOpen, item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !slug || !desc || !image) {
      toast.error("Harap lengkapi semua kolom isian pelatihan.");
      return;
    }

    const payload = {
      title,
      slug,
      category,
      description: desc,
      requirements: splitComma(requirements),
      benefits: splitComma(benefits),
      image,
    };

    setSaving(true);
    try {
      if (item?._id) {
        await api.updateTraining(item._id, payload);
        toast.success("Program pelatihan berhasil diperbarui!");
      } else {
        await api.createTraining(payload);
        toast.success("Program pelatihan baru berhasil dibuat!");
      }
      onClose();
      onSaved();
    } catch (err: any) {
      toast.error(err.message || "Gagal menyimpan pelatihan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      title={
        item ? `Edit Program: ${item.title}` : "Buat Program Pelatihan Baru"
      }
    >
      <form
        onSubmit={handleSubmit}
        className="p-6 space-y-4 overflow-y-auto flex-grow"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block font-bold text-slate-700">
              Judul Pelatihan
            </label>
            <input
              type="text"
              required
              className={inputClass}
              placeholder="Masukkan judul program"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!item) setSlug(slugify(e.target.value)); // slug otomatis hanya saat membuat baru
              }}
            />
          </div>

          <div className="space-y-1">
            <label className="block font-bold text-slate-700">
              Slug Pelatihan (URL)
            </label>
            <input
              type="text"
              required
              className={`${inputClass} font-mono`}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
            {item && (
              <p className="text-[10px] text-amber-600">
                Mengubah slug akan mengubah alamat URL halaman pelatihan ini.
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="block font-bold text-slate-700">
              Kategori Kursus
            </label>
            <select
              className="w-full border rounded p-2 bg-white font-medium disabled:bg-slate-100 disabled:text-slate-400"
              value={category}
              disabled={Boolean(item)}
              onChange={(e) => setCategory(e.target.value as TrainingCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            {item && (
              <p className="text-[10px] text-slate-400">
                Kategori tidak dapat diubah karena menentukan skema paket batch.
              </p>
            )}
          </div>

          {/* GAMBAR */}
          <div className="space-y-1 sm:col-span-2">
            <label className="block font-bold text-slate-700">
              Gambar Ilustrasi Pelatihan
            </label>
            <ImageUploadField
              required
              value={image}
              onChange={setImage}
              onFileSelected={(e) => upload(e, setImage)}
              disabled={isUploading}
              placeholder="Masukkan URL atau klik Unggah"
            />
            {isUploading && (
              <p className="text-[10px] text-blue-600">
                Mengunggah gambar, mohon tunggu...
              </p>
            )}
            {image && (
              <div className="mt-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                <span className="text-[10px] text-slate-400 block mb-1">
                  Pratinjau:
                </span>
                <img
                  src={image}
                  alt="Pratinjau"
                  referrerPolicy="no-referrer"
                  className="h-32 w-full max-w-xs object-cover rounded border"
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Deskripsi Lengkap Program
          </label>
          <textarea
            rows={4}
            required
            className={`${inputClass} resize-y`}
            placeholder="Rincian mengenai keesensialan materi..."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Persyaratan Peserta (pisahkan dengan koma)
          </label>
          <input
            type="text"
            className={inputClass}
            placeholder="SMA sederajat, Muslim, KTP"
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Keuntungan / Benefits (pisahkan dengan koma)
          </label>
          <input
            type="text"
            className={inputClass}
            placeholder="Sertifikat SKKNI, Modul draf, Snack siang"
            value={benefits}
            onChange={(e) => setBenefits(e.target.value)}
          />
        </div>

        <p className="text-[11px] text-slate-500 bg-blue-50 border border-blue-100 rounded-lg p-3">
          Paket, harga, dan skema pendaftaran diatur per angkatan lewat tombol
          <b> "Atur Jadwal & Skema"</b> pada tiap batch.
        </p>

        <button
          type="submit"
          disabled={isUploading || saving}
          className="w-full bg-gold text-slate-900 font-bold p-3 rounded-lg text-xs uppercase tracking-wider hover:bg-gold-light transition-colors disabled:opacity-50"
        >
          {saving ? "Menyimpan..." : "Simpan Program Pelatihan"}
        </button>
      </form>
    </ModalShell>
  );
};
