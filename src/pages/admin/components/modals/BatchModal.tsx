import React, { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { api } from "../../../../services/api";
import { IBatch, ITraining, ITrainingPackage } from "../../../../types";
import { getDefaultPackagesByCategory } from "../../../../constants/defaultPackages";
import { ModalShell } from "../common/ModalShell";

interface Props {
  isOpen: boolean;
  training: ITraining | null; // program induk
  batch: IBatch | null; // null = tambah angkatan baru
  onClose: () => void;
  onSaved: () => void;
}

const inputClass = "w-full border rounded p-2";

const hasWord = (name: string, words: string[]) =>
  words.some((w) => name.toLowerCase().includes(w));

const UKOM_WORDS = ["ukom", "ujkom", "serkom"];

export const BatchModal: React.FC<Props> = ({
  isOpen,
  training,
  batch,
  onClose,
  onSaved,
}) => {
  const [name, setName] = useState("");
  const [regStart, setRegStart] = useState("");
  const [regEnd, setRegEnd] = useState("");
  const [trainStart, setTrainStart] = useState("");
  const [trainEnd, setTrainEnd] = useState("");
  const [quota, setQuota] = useState(40);
  const [status, setStatus] = useState<"open" | "closed">("open");
  const [selected, setSelected] = useState<ITrainingPackage[]>([]);

  // Daftar skema yang BISA dipilih = paket master program.
  // (Ubah baris ini jika ingin perilaku lama: selalu getDefaultPackagesByCategory)
  const candidates = useMemo<ITrainingPackage[]>(
    () => (training ? getDefaultPackagesByCategory(training.category) : []),
    [training],
  );

  useEffect(() => {
    if (!isOpen || !training) return;
    if (batch) {
      setName(batch.name);
      setRegStart(batch.startDate);
      setRegEnd(batch.endDate);
      setTrainStart(batch.trainingStartDate || "");
      setTrainEnd(batch.trainingEndDate || "");
      setQuota(batch.quota);
      setStatus(batch.status);
      setSelected(
        batch.packages && batch.packages.length > 0
          ? batch.packages.map((p) => ({ ...p }))
          : candidates.map((p) => ({ ...p })),
      );
    } else {
      setName("");
      setRegStart("");
      setRegEnd("");
      setTrainStart("");
      setTrainEnd("");
      setQuota(40);
      setStatus("open");
      setSelected(candidates.map((p) => ({ ...p })));
    }
  }, [isOpen, training, batch, candidates]);

  // ----- helper -----
  const patchByName = (pkgName: string, patch: Partial<ITrainingPackage>) =>
    setSelected((prev) =>
      prev.map((p) => (p.name === pkgName ? { ...p, ...patch } : p)),
    );

  // ----- preset cepat -----
  const presetOnlyTraining = () => {
    const only = candidates.filter(
      (p) =>
        p.name.toLowerCase().includes("pelatihan saja") ||
        (!hasWord(p.name, UKOM_WORDS) &&
          !p.name.toLowerCase().includes("bundling")),
    );
    setSelected(
      (only.length > 0 ? only : [candidates[0]])
        .filter(Boolean)
        .map((p) => ({ ...p })),
    );
  };

  const presetTrainingBundling = () => {
    const picked = candidates.filter(
      (p) =>
        !UKOM_WORDS.some((w) => p.name.toLowerCase().includes(`${w} saja`)),
    );
    setSelected(
      (picked.length > 0 ? picked : candidates).map((p) => ({ ...p })),
    );
  };

  const presetAll = () => setSelected(candidates.map((p) => ({ ...p })));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!training) return;

    if (!name || !regStart || !regEnd || !trainStart || !trainEnd) {
      toast.error("Silakan isi rincian nama dan tanggal batch.");
      return;
    }
    if (selected.length === 0) {
      toast.error(
        "Harap aktifkan minimal satu skema pendaftaran (Pelatihan / Ukom / Bundling) untuk batch ini.",
      );
      return;
    }

    const base = {
      name,
      startDate: regStart,
      endDate: regEnd,
      trainingStartDate: trainStart,
      trainingEndDate: trainEnd,
      quota,
      packages: selected,
    };

    try {
      if (batch) {
        await api.updateBatch(training._id, batch.id, { ...base, status });
        toast.success("Angkatan (Batch) berhasil diperbarui!");
      } else {
        await api.addBatch(training._id, base);
        toast.success("Angkatan (Batch) baru berhasil ditambahkan!");
      }
      onClose();
      onSaved();
    } catch (err: any) {
      toast.error(err.message || "Gagal menyimpan Batch.");
    }
  };

  const required = <span className="text-red-500">*</span>;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      title={`${batch ? "Edit" : "Tambah"} Angkatan & Skema${training ? ` — ${training.title}` : ""}`}
    >
      <form
        onSubmit={handleSubmit}
        className="p-6 space-y-4 overflow-y-auto flex-1"
      >
        <div className="space-y-1">
          <label className="block font-bold text-slate-700">
            Nama Angkatan (Batch) {required}
          </label>
          <input
            type="text"
            required
            className="w-full border rounded p-2.5 outline-none"
            placeholder="Contoh: Angkatan XII - Kelas Online Zoom"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Periode pendaftaran */}
        <div className="space-y-2">
          <label className="block font-bold text-slate-700">
            Periode Pendaftaran {required}
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-500">
                Tanggal Buka
              </label>
              <input
                type="date"
                required
                className={inputClass}
                value={regStart}
                onChange={(e) => setRegStart(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-500">
                Tanggal Tutup
              </label>
              <input
                type="date"
                required
                className={inputClass}
                value={regEnd}
                onChange={(e) => setRegEnd(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Periode pelaksanaan */}
        <div className="space-y-2">
          <label className="block font-bold text-slate-700">
            Tanggal Pelaksanaan {required}
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-500">
                Tanggal Mulai
              </label>
              <input
                type="date"
                required
                className={inputClass}
                value={trainStart}
                onChange={(e) => setTrainStart(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-500">
                Tanggal Selesai
              </label>
              <input
                type="date"
                required
                className={inputClass}
                value={trainEnd}
                onChange={(e) => setTrainEnd(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block font-bold text-slate-700">
              Kuota Peserta {required}
            </label>
            <input
              type="number"
              required
              min={1}
              className={`${inputClass} outline-none`}
              value={quota}
              onChange={(e) => setQuota(Number(e.target.value))}
            />
          </div>
          <div className="space-y-1">
            <label className="block font-bold text-slate-700">
              Status Gateway
            </label>
            <select
              className="w-full border rounded p-2 bg-white"
              value={status}
              onChange={(e) => setStatus(e.target.value as "open" | "closed")}
            >
              <option value="open">Buka Pendaftaran</option>
              <option value="closed">Tutup Pendaftaran</option>
            </select>
          </div>
        </div>

        {/* Skema */}
        <div className="space-y-3 pt-3 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div>
              <label className="block font-bold text-slate-800 text-xs">
                Pilihan Skema Pendaftaran yang Dibuka untuk Batch Ini {required}
              </label>
              <p className="text-[11px] text-slate-500">
                Pilih apakah batch ini hanya membuka <b>Pelatihan Saja</b>, atau
                juga <b>Ukom</b> dan <b>Bundling</b>.
              </p>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${
                selected.length > 0
                  ? "bg-blue-50 text-[#003da5] border-blue-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              {selected.length} Skema Aktif
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={presetOnlyTraining}
              className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 cursor-pointer"
            >
              🎯 Hanya Pelatihan Saja
            </button>
            <button
              type="button"
              onClick={presetTrainingBundling}
              className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-900 border border-indigo-200 hover:bg-indigo-100 cursor-pointer"
            >
              📦 Pelatihan + Bundling
            </button>
            <button
              type="button"
              onClick={presetAll}
              className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
            >
              🌟 Semua Skema
            </button>
          </div>

          <div className="space-y-2 mt-2 max-h-60 overflow-y-auto pr-1">
            {candidates.map((master) => {
              const active = selected.find((s) => s.name === master.name);
              const isSelected = Boolean(active);
              return (
                <div
                  key={master.name}
                  className={`p-3 rounded-xl border transition-all ${
                    isSelected
                      ? "bg-blue-50/50 border-[#003da5]/40 shadow-xs"
                      : "bg-slate-50/60 border-slate-200 opacity-60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) =>
                          setSelected((prev) =>
                            e.target.checked
                              ? [...prev, { ...master }]
                              : prev.filter((s) => s.name !== master.name),
                          )
                        }
                        className="mt-0.5 rounded text-[#003da5] focus:ring-[#003da5] h-4 w-4 cursor-pointer"
                      />
                      <div className="space-y-1">
                        <span
                          className={`text-xs block ${isSelected ? "font-bold text-slate-900" : "font-medium text-slate-600"}`}
                        >
                          {master.name}
                        </span>
                        <div className="flex flex-wrap gap-1 text-[9px]">
                          {master.requirements?.trainingCertificate && (
                            <span className="bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-semibold">
                              Syarat: Sertifikat Pelatihan
                            </span>
                          )}
                          {master.requirements?.diploma && (
                            <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-medium">
                              Scan Ijazah
                            </span>
                          )}
                          {master.requirements?.instagramProof && (
                            <span className="bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded font-medium">
                              Follow IG
                            </span>
                          )}
                        </div>
                      </div>
                    </label>

                    {active && (
                      <div className="w-36 shrink-0">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-2 flex items-center text-slate-400 text-[10px] font-mono">
                            Rp
                          </span>
                          <input
                            type="number"
                            min={0}
                            step={10000}
                            value={active.price}
                            onChange={(e) =>
                              patchByName(master.name, {
                                price: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full bg-white border border-[#003da5]/40 rounded-lg pl-7 pr-2 py-1 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#003da5]"
                            title="Biaya pendaftaran untuk skema ini pada batch terkait"
                          />
                        </div>
                        <div className="mt-2">
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                            Link Grup WhatsApp
                          </label>
                          <input
                            type="url"
                            placeholder="https://chat.whatsapp.com/..."
                            value={active.whatsappGroupLink || ""}
                            onChange={(e) =>
                              patchByName(master.name, {
                                whatsappGroupLink: e.target.value,
                              })
                            }
                            className="w-full bg-white border border-emerald-300 rounded-lg px-2 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-gold text-slate-900 font-bold p-3 rounded-lg uppercase tracking-widest hover:bg-gold-light transition-all font-mono cursor-pointer"
        >
          Simpan Jadwal & Skema Batch
        </button>
      </form>
    </ModalShell>
  );
};
