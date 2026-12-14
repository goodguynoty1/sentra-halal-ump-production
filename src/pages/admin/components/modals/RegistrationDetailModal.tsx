import React from "react";
import { IRegistration, ITraining } from "../../../../types";
import { ModalShell } from "../common/ModalShell";
import { StatusBadge } from "../common/StatusBadge";
import { formatRupiah } from "../../../../utils/formatRupiah";
import { getTrainingTitle, getBatchName } from "../../utils/registrationLookup";
import { openRegistrationDocument } from "../../utils/openDocument";

interface Props {
  registration: IRegistration | null; // null = modal tertutup
  trainings: ITraining[];
  onClose: () => void;
  onStatusUpdate: (id: string, status: "approved" | "rejected") => void;
}

const InfoField: React.FC<{
  label: string;
  wide?: boolean;
  children: React.ReactNode;
}> = ({ label, wide, children }) => (
  <div className={`space-y-0.5 ${wide ? "col-span-2" : ""}`}>
    <span className="text-[9px] uppercase text-slate-400 font-mono tracking-wider block">
      {label}
    </span>
    <div className="text-slate-800">{children}</div>
  </div>
);

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <h4 className="font-bold text-[#003da5] border-b pb-1 uppercase tracking-wide text-[10px]">
    {children}
  </h4>
);

const DocumentRow: React.FC<{
  tag: string;
  title: string;
  onOpen: () => void;
  buttonLabel: string;
  highlight?: boolean;
}> = ({ tag, title, onOpen, buttonLabel, highlight }) => (
  <div
    className={`flex justify-between items-center p-3 border rounded-xl shadow-xs ${
      highlight
        ? "bg-amber-50/50 border-amber-200"
        : "bg-white border-slate-100"
    }`}
  >
    <div className="flex flex-col">
      <span
        className={`text-[9px] font-bold font-mono leading-none mb-1 ${
          highlight ? "text-amber-800" : "text-slate-400"
        }`}
      >
        {tag}
      </span>
      <span
        className={`font-bold ${highlight ? "text-amber-950" : "text-slate-800"}`}
      >
        {title}
      </span>
    </div>
    <button
      type="button"
      onClick={onOpen}
      className={`px-3 py-1.5 text-white text-[10px] font-black rounded-lg uppercase transition-colors cursor-pointer ${
        highlight
          ? "bg-amber-600 hover:bg-amber-700"
          : "bg-[#003da5] hover:bg-gold"
      }`}
    >
      {buttonLabel}
    </button>
  </div>
);

export const RegistrationDetailModal: React.FC<Props> = ({
  registration: reg,
  trainings,
  onClose,
  onStatusUpdate,
}) => {
  if (!reg) return null;

  const hasNamedDocs =
    reg.ktpUrl ||
    reg.buktiBayarUrl ||
    reg.buktiSertifikatPelatihanUrl ||
    reg.buktiInstagramUrl ||
    reg.buktiIjazahUrl;

  return (
    <ModalShell
      isOpen
      onClose={onClose}
      maxWidth="lg"
      title={`Detail Registrasi: ${reg.fullName}`}
    >
      <div className="p-6 space-y-5 overflow-y-auto flex-grow leading-relaxed">
        {/* Status */}
        <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
          <span className="font-bold text-slate-700">
            Status Kelayakan Registrasi:
          </span>
          <StatusBadge status={reg.status} />
        </div>

        {/* Biodata */}
        <div className="space-y-3">
          <SectionTitle>👤 Biodata Lengkap Peserta</SectionTitle>
          <div className="grid grid-cols-2 gap-3 bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
            <InfoField label="Nama Lengkap" wide>
              <span className="text-slate-900 font-bold">{reg.fullName}</span>
            </InfoField>
            <InfoField label="Tempat, Tanggal Lahir">
              {reg.birthPlaceDate || "-"}
            </InfoField>
            <InfoField label="No. WhatsApp Aktif">
              <span className="font-mono font-bold text-emerald-700">
                {reg.phone || "-"}
              </span>
            </InfoField>
            <InfoField label="Alamat Lengkap" wide>
              {reg.address || "-"}
            </InfoField>
            <InfoField label="Provinsi">{reg.province || "-"}</InfoField>
            <InfoField label="Kota / Kabupaten">{reg.city || "-"}</InfoField>
            <InfoField label="Pendidikan Terakhir">
              <span className="uppercase font-bold">
                {reg.education || "-"}
              </span>
            </InfoField>
            <InfoField label="Email">{reg.email}</InfoField>
            <InfoField label="Instansi / Lembaga / Usaha" wide>
              <span className="font-bold">{reg.institution}</span>
            </InfoField>
          </div>
        </div>

        {/* Paket & biaya */}
        <div className="space-y-3">
          <SectionTitle>💳 Pilihan Paket & Status Pembayaran</SectionTitle>
          <div className="grid grid-cols-2 gap-3 bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
            <InfoField label="Nama Paket Pembayaran" wide>
              <span className="text-blue-900 font-bold bg-blue-50/70 border border-blue-100/50 px-2 py-1 rounded block">
                {reg.selectedPackage || "Paket Pelatihan Default"}
              </span>
            </InfoField>
            <InfoField label="Program Pelatihan">
              {getTrainingTitle(trainings, reg.trainingId)}
            </InfoField>
            <InfoField label="Angkatan / Batch">
              {getBatchName(trainings, reg.trainingId, reg.batchId)}
            </InfoField>
            <InfoField label="Beban Biaya Registrasi" wide>
              <span className="text-amber-800 font-heading font-black text-sm">
                {reg.pricePaid ? formatRupiah(reg.pricePaid) : "Rp -"}
              </span>
            </InfoField>
          </div>
        </div>

        {/* Dokumen */}
        <div className="space-y-3">
          <SectionTitle>📎 Berkas / Dokumen Terunggah</SectionTitle>
          <div className="space-y-2 bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
            {hasNamedDocs ? (
              <>
                {reg.ktpUrl && (
                  <DocumentRow
                    tag="BERKAS 1"
                    title="Scan / Foto KTP"
                    onOpen={() => openRegistrationDocument(reg._id, "ktp")}
                    buttonLabel="Buka KTP"
                  />
                )}
                {reg.buktiBayarUrl && (
                  <DocumentRow
                    tag="BERKAS 2"
                    title="Bukti Transfer Pembayaran"
                    onOpen={() => openRegistrationDocument(reg._id, "bayar")}
                    buttonLabel="Buka Bukti Bayar"
                  />
                )}
                {reg.buktiSertifikatPelatihanUrl && (
                  <DocumentRow
                    highlight
                    tag="BERKAS PERSYARATAN UKOM"
                    title="Sertifikat Pelatihan Sebelumnya"
                    onOpen={() =>
                      openRegistrationDocument(reg._id, "sertifikat")
                    }
                    buttonLabel="Buka Sertifikat"
                  />
                )}
                {reg.buktiInstagramUrl && (
                  <DocumentRow
                    tag="BERKAS DOKUMEN"
                    title="Bukti Follow Instagram @sentrahalal_ump"
                    onOpen={() =>
                      openRegistrationDocument(reg._id, "instagram")
                    }
                    buttonLabel="Buka Bukti Instagram"
                  />
                )}
                {reg.buktiIjazahUrl && (
                  <DocumentRow
                    tag="BERKAS DOKUMEN"
                    title="Bukti Foto / Scan Ijazah"
                    onOpen={() => openRegistrationDocument(reg._id, "ijazah")}
                    buttonLabel="Buka Ijazah"
                  />
                )}
              </>
            ) : reg.uploadedDocuments && reg.uploadedDocuments.length > 0 ? (
              reg.uploadedDocuments.map((_docUrl, i) => (
                <DocumentRow
                  key={i}
                  tag={`BERKAS ${i + 1}`}
                  title={`Dokumen Pendaftaran ${i + 1}`}
                  onOpen={() => openRegistrationDocument(reg._id, `u${i}`)}
                  buttonLabel="Buka Berkas"
                />
              ))
            ) : (
              <p className="text-slate-400 text-center py-2">
                Belum ada lampiran berkas yang diunggah.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Footer aksi */}
      <div className="bg-slate-50 px-6 py-4 flex flex-wrap gap-2 border-t border-slate-100 shrink-0">
        <button
          type="button"
          onClick={() => onStatusUpdate(reg._id, "approved")}
          disabled={reg.status === "approved"}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg transition-colors cursor-pointer text-xs disabled:opacity-40"
        >
          Setujui (Approve)
        </button>
        <button
          type="button"
          onClick={() => onStatusUpdate(reg._id, "rejected")}
          disabled={reg.status === "rejected"}
          className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-lg transition-colors cursor-pointer text-xs disabled:opacity-40"
        >
          Tolak (Reject)
        </button>
        <button
          type="button"
          onClick={onClose}
          className="w-full sm:w-auto bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer text-xs"
        >
          Tutup
        </button>
      </div>
    </ModalShell>
  );
};
