import React from "react";
import { Wallet, MessageCircle } from "lucide-react";
import { PAYMENT_ACCOUNT } from "../../../constants/contact";
import { buildWhatsAppUrl } from "../../../utils/whatsapp";
import { formatRupiah } from "../../../utils/formatRupiah";

interface Props {
  packageName: string;
  price: number;
  trainingTitle: string;
}

/**
 * Pengingat bahwa pelatihan berbayar HARUS dibayar sebelum formulir dikirim.
 * Rekening ditampilkan jika sudah diisi di constants/contact.ts; jika belum,
 * peserta diarahkan meminta nomor rekening ke admin lewat WhatsApp.
 */
export const PaymentNotice: React.FC<Props> = ({
  packageName,
  price,
  trainingTitle,
}) => {
  const { bank, accountNumber, accountName } = PAYMENT_ACCOUNT;
  const hasAccount = Boolean(bank && accountNumber && accountName);

  const askAccountUrl = buildWhatsAppUrl(
    `Assalamualaikum Sentra Halal UMP, saya ingin mendaftar ${trainingTitle} (paket ${packageName}). Mohon informasi rekening pembayaran.`,
  );

  return (
    <div className="p-5 rounded-2xl border border-amber-300 bg-amber-50/50 space-y-4">
      <div className="flex items-start gap-3">
        <Wallet className="h-5 w-5 text-gold-deep shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="font-heading text-[12px] font-bold tracking-widest uppercase font-mono text-amber-900">
            Informasi Pembayaran
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Pembayaran dilakukan <b>sebelum</b> formulir dikirim. Lakukan
            transfer, lalu unggah bukti pembayarannya di bagian dokumen di
            bawah. Formulir tidak dapat dikirim tanpa bukti pembayaran.
          </p>
        </div>
      </div>

      <div className="flex justify-between items-center gap-3 bg-white border border-amber-200 rounded-xl px-4 py-3 text-xs">
        <div className="min-w-0">
          <span className="block text-[10px] uppercase tracking-widest font-mono text-slate-400">
            Total yang dibayar
          </span>
          <span className="font-bold text-slate-800 block truncate">
            {packageName}
          </span>
        </div>
        <span className="font-black font-mono text-[#003da5] shrink-0">
          {formatRupiah(price)}
        </span>
      </div>

      {hasAccount ? (
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs space-y-1">
          <span className="block text-[10px] uppercase tracking-widest font-mono text-slate-400">
            Transfer ke
          </span>
          <span className="block font-bold text-slate-800">{bank}</span>
          <span className="block font-mono text-base font-black text-slate-900 select-all">
            {accountNumber}
          </span>
          <span className="block text-slate-500">a.n. {accountName}</span>
        </div>
      ) : (
        <a
          href={askAccountUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-5 py-2.5 rounded-full text-[11px] tracking-wider uppercase transition-colors"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Tanya Nomor Rekening via WhatsApp</span>
        </a>
      )}
    </div>
  );
};
