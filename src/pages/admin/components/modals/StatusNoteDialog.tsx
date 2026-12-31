import React, { useEffect, useState } from "react";
import { IRegistration } from "../../../../types";
import { ModalShell } from "../common/ModalShell";

const NOTE_MAX = 500;

export type NoteStatus = "rejected" | "revision";

interface Props {
  target: { registration: IRegistration; status: NoteStatus } | null; // null = tertutup
  onSubmit: (note: string) => Promise<void> | void;
  onClose: () => void;
}

const COPY: Record<
  NoteStatus,
  {
    title: string;
    label: string;
    placeholder: string;
    required: boolean;
    button: string;
    buttonClass: string;
    quotaNote?: string; // dampak ke kuota batch
  }
> = {
  rejected: {
    title: "Tolak Pendaftaran",
    label: "Alasan penolakan (opsional)",
    placeholder:
      "Contoh: KTP buram dan NIK tidak terbaca, bukti bayar tidak sesuai nominal.",
    required: false,
    button: "Tolak Pendaftaran",
    quotaNote:
      "Menolak pendaftaran mengembalikan satu kuota ke batch. Jika kelak diaktifkan kembali, kuota diambil lagi dan hanya berhasil bila masih tersisa.",
    buttonClass: "bg-rose-600 hover:bg-rose-700",
  },
  revision: {
    title: "Minta Perbaikan Data",
    label: "Data yang perlu diperbaiki (wajib)",
    placeholder:
      "Contoh: Foto KTP kurang jelas, mohon kirim ulang. NIK 16 digit belum sesuai.",
    required: true,
    button: "Tandai Menunggu Perbaikan",
    buttonClass: "bg-orange-500 hover:bg-orange-600",
  },
};

export const StatusNoteDialog: React.FC<Props> = ({
  target,
  onSubmit,
  onClose,
}) => {
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Isi ulang dengan catatan lama (jika ada) setiap dialog dibuka untuk pendaftar lain
  useEffect(() => {
    setNote(target?.registration.statusNote ?? "");
    setSubmitting(false);
  }, [target]);

  if (!target) return null;

  const copy = COPY[target.status];
  const trimmed = note.trim();
  const canSubmit = !submitting && (!copy.required || trimmed !== "");

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell isOpen onClose={onClose} maxWidth="lg" title={copy.title}>
      <div className="p-6 space-y-3 overflow-y-auto flex-grow leading-relaxed">
        <p className="text-slate-600">
          Peserta:{" "}
          <b className="text-slate-900">{target.registration.fullName}</b>
        </p>

        <label className="block space-y-1.5">
          <span className="font-bold text-slate-700">{copy.label}</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, NOTE_MAX))}
            rows={4}
            placeholder={copy.placeholder}
            className="w-full border border-slate-300 rounded-lg p-3 bg-slate-50 outline-none focus:border-[#003da5] resize-none"
          />
          <span className="block text-right text-[10px] text-slate-400 font-mono">
            {note.length}/{NOTE_MAX}
          </span>
        </label>

        <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
          Catatan ini hanya terlihat oleh admin dan petugas,{" "}
          <b>tidak dikirim ke peserta</b>. Gunakan tombol WhatsApp di rekap
          pendaftar untuk menghubungi peserta.
          {copy.quotaNote && <> {copy.quotaNote}</>}
        </p>
      </div>

      <div className="bg-slate-50 px-6 py-4 flex gap-2 border-t border-slate-100 shrink-0">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`flex-1 text-white font-bold py-2.5 rounded-lg transition-colors cursor-pointer text-xs disabled:opacity-40 disabled:cursor-not-allowed ${copy.buttonClass}`}
        >
          {submitting ? "Menyimpan..." : copy.button}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer text-xs"
        >
          Batal
        </button>
      </div>
    </ModalShell>
  );
};
