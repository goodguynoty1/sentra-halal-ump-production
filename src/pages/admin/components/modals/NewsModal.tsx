import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { api } from "../../../../services/api";
import { INews } from "../../../../types";
import { useAssetUpload } from "../../hooks/useAssetUpload";
import { slugify } from "../../utils/slugify";
import { DEFAULT_NEWS_THUMBNAIL } from "../../constants/defaultImages";
import { ModalShell } from "../common/ModalShell";
import { ImageUploadField } from "../common/ImageUploadField";

interface Props {
  isOpen: boolean;
  item: INews | null;
  onClose: () => void;
  onSaved: () => void;
}

const CATEGORIES = [
  "Kegiatan Sentra Halal",
  "Regulasi Halal",
  "Informasi Umum",
];

export const NewsModal: React.FC<Props> = ({
  isOpen,
  item,
  onClose,
  onSaved,
}) => {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [thumbnail, setThumbnail] = useState("");
  const [content, setContent] = useState("");
  const { isUploading, upload } = useAssetUpload();

  useEffect(() => {
    if (isOpen) {
      setTitle(item?.title ?? "");
      setSlug(item?.slug ?? "");
      setCategory(item?.category ?? CATEGORIES[0]);
      setThumbnail(item?.thumbnail ?? DEFAULT_NEWS_THUMBNAIL);
      setContent(item?.content ?? "");
    }
  }, [isOpen, item]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !slug || !content) {
      toast.error("Kolom Judul, Slug, dan Isi Berita wajib diisi.");
      return;
    }
    const payload = { title, slug, category, thumbnail, content };

    try {
      if (item?._id) {
        await api.updateNews(item._id, payload);
        toast.success("Berita berhasil diperbarui!");
      } else {
        await api.createNews(payload);
        toast.success("Berita baru berhasil diterbitkan!");
      }
      onClose();
      onSaved();
    } catch (err: any) {
      toast.error(err.message || "Gagal menyimpan berita.");
    }
  };

  const inputClass =
    "w-full border rounded p-2 focus:ring-1 focus:ring-blue-700 outline-none";

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      title={item ? "Edit Artikel Berita" : "Tulis Artikel Berita Baru"}
    >
      <form
        onSubmit={handleSubmit}
        className="p-6 space-y-4 overflow-y-auto flex-grow"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block font-bold text-slate-700">
              Judul Berita
            </label>
            <input
              type="text"
              required
              className={inputClass}
              placeholder="Contoh: Tim Sentra Halal Berkeliaran"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!item) setSlug(slugify(e.target.value)); // auto-slug hanya saat membuat baru
              }}
            />
          </div>

          <div className="space-y-1">
            <label className="block font-bold text-slate-700">
              Slug URL Unik
            </label>
            <input
              type="text"
              required
              className={`${inputClass} font-mono`}
              placeholder="contoh-slug-berita"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="block font-bold text-slate-700">Kategori</label>
            <select
              className="w-full border rounded p-2 bg-white"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block font-bold text-slate-700">
              Foto Thumbnail Berita
            </label>
            <ImageUploadField
              required
              value={thumbnail}
              onChange={setThumbnail}
              onFileSelected={(e) => upload(e, setThumbnail)}
              disabled={isUploading}
              placeholder="Masukkan URL gambar atau klik tombol Unggah"
            />
            {thumbnail && (
              <div className="mt-1">
                <span className="text-[10px] text-slate-400 block">
                  Pratinjau:
                </span>
                <img
                  src={thumbnail}
                  alt="Preview"
                  referrerPolicy="no-referrer"
                  className="h-20 w-32 object-cover rounded mt-0.5 border"
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Konten / Isi Lengkap Berita
          </label>
          <textarea
            rows={8}
            required
            className="w-full border rounded p-2.5 focus:ring-1 focus:ring-blue-700 outline-none resize-y"
            placeholder="Gunakan draf tulisan bebas penulisan paragraf..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={isUploading}
          className="w-full bg-gold text-slate-900 font-bold p-3 rounded-lg text-xs uppercase tracking-wider hover:bg-gold-light transition-colors disabled:opacity-50"
        >
          Simpan & Terbitkan Berita
        </button>
      </form>
    </ModalShell>
  );
};
