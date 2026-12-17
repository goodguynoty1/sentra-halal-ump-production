import React from "react";
import { HelpCircle } from "lucide-react";
import { Reveal, stagger } from "../../../components/motion/Reveal";

const FAQS = [
  {
    q: "Bagaimana memproses pembayaran pelatihan?",
    a: "Untuk pelatihan berbayar (Juleha, Auditor, dan Penyelia Halal), pembayaran dilakukan sebelum Anda mengirim formulir pendaftaran. Lakukan transfer sesuai paket yang dipilih, lalu unggah bukti pembayaran pada formulir; formulir tidak dapat dikirim tanpa bukti tersebut. Jika belum mengetahui nomor rekening, hubungi admin melalui WhatsApp.",
  },
  {
    q: "Apakah penyelia halal wajib muslim?",
    a: "Berdasarkan regulasi syariah, Undang-Undang JPH, serta fatwa MUI, personel yang bertindak sebagai Penyelia Halal wajib beragama Islam, karena bertanggung jawab atas konsistensi syariat proses produk halal.",
  },
  {
    q: "Apa sertifikasi kelulusan resmi didapat?",
    a: "Ya! Untuk Pelatihan Penyelia Halal, kurikulum mengacu pada SKKNI kompetensi BPJPH, di mana peserta berhak mendapatkan sertifikat kelulusan kelayakan uji kehalalan resmi.",
  },
];

export const TrainingFaq: React.FC = () => (
  <section className="bg-white border-t border-slate-100 py-20">
    <div className="max-w-4xl mx-auto px-4 space-y-8">
      <Reveal className="text-center space-y-2">
        <HelpCircle className="h-8 w-8 text-gold-deep mx-auto" />
        <h2 className="font-heading text-2.5xl font-black text-slate-900">
          Pertanyaan Terkait Pelatihan
        </h2>
        <p className="text-xs text-slate-500 sm:text-sm">
          Beberapa tanya-jawab umum seputar registrasi sistem jaminan halal UMP.
        </p>
      </Reveal>

      <div className="space-y-5">
        {FAQS.map(({ q, a }, i) => (
          <Reveal key={q} delay={stagger(i, 3, 0.1)}>
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100/80 space-y-1.5">
              <h4 className="font-bold text-slate-800 text-sm sm:text-base">
                {q}
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                {a}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
