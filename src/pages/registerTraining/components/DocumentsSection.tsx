import React from "react";
import { DocumentUploadCard } from "./DocumentUploadCard";
import { DocKey } from "../hooks/useDocumentUploads";
import { PackageRequirements } from "../utils/packageRequirements";

interface Props {
  urls: Record<DocKey, string>;
  uploading: Record<DocKey, boolean>;
  req: PackageRequirements;
  showCertificate: boolean; // kartu "Sertifikat Pelatihan Sebelumnya" ditampilkan atau tidak
  onUpload: (file: File, key: DocKey) => void;
  onRemove: (key: DocKey) => void;
}

export const DocumentsSection: React.FC<Props> = ({
  urls,
  uploading,
  req,
  showCertificate,
  onUpload,
  onRemove,
}) => {
  const cards: {
    key: DocKey;
    title: string;
    required: boolean;
    badgeText?: string;
    badgeClass?: string;
    buttonText: string;
    highlight?: boolean;
    wide?: boolean;
  }[] = [
    {
      key: "ktp",
      title: "Scan / Foto KTP",
      required: true,
      buttonText: "Pilih Berkas KTP",
    },
    {
      key: "bayar",
      title: "Upload Bukti Pembayaran",
      required: req.payment,
      badgeText: "Wajib",
      badgeClass: "bg-gold/10 text-gold-deep",
      buttonText: "Pilih Bukti Transfer",
    },
    {
      key: "sertifikat",
      title: "Sertifikat Pelatihan Sebelumnya",
      required: req.trainingCertificate,
      badgeText: "Wajib (Skema UKOM)",
      badgeClass: "bg-amber-100 text-amber-800 border border-amber-300",
      buttonText: "Pilih Berkas Sertifikat Pelatihan",
      highlight: true,
    },
    {
      key: "ijazah",
      title: "Bukti Scan Ijazah Terakhir",
      required: req.diploma,
      buttonText: "Pilih Berkas Ijazah",
    },
    {
      key: "instagram",
      title: "Bukti Follow IG @sentrahalal_ump",
      required: req.instagram,
      badgeClass: "bg-pink-50 text-pink-700",
      buttonText: "Screenshot Follow IG",
      wide: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-100 pb-2">
        <h3 className="font-heading text-[12px] font-bold tracking-widest uppercase font-mono text-[#003da5]">
          Unggah Dokumen Persyaratan Pendaftaran
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards
          .filter(({ key }) => key !== "bayar" || req.payment)
          .filter(({ key }) => key !== "sertifikat" || showCertificate)
          .map(({ key, ...card }) => (
            <DocumentUploadCard
              key={key}
              {...card}
              url={urls[key]}
              loading={uploading[key]}
              onFile={(file) => onUpload(file, key)}
              onRemove={() => onRemove(key)}
            />
          ))}
      </div>
    </div>
  );
};
