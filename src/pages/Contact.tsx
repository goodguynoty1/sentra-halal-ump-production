import React, { useState } from "react";
import {
  ArrowUpRight,
  Clock,
  FileCheck2,
  GraduationCap,
  Handshake,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { Reveal, stagger } from "../components/motion/Reveal";
import {
  CONTACT_EMAIL,
  OFFICE_ADDRESS,
  OFFICE_HOURS,
  OFFICE_TITLE,
  WHATSAPP_DISPLAY,
} from "../constants/contact";
import { buildWhatsAppUrl } from "../utils/whatsapp";

interface Topic {
  icon: LucideIcon;
  title: string;
  desc: string;
  message: string;
}

const TOPICS: Topic[] = [
  {
    icon: FileCheck2,
    title: "Sertifikasi Halal",
    desc: "Pendaftaran & pendampingan self-declare produk UMKM.",
    message:
      "Assalamualaikum Sentra Halal UMP, saya ingin berkonsultasi mengenai pendaftaran sertifikasi halal untuk produk usaha saya.",
  },
  {
    icon: GraduationCap,
    title: "Program Pelatihan",
    desc: "Juleha, Penyelia, Auditor, dan Pendamping Halal.",
    message:
      "Assalamualaikum Sentra Halal UMP, saya ingin menanyakan jadwal dan pendaftaran program pelatihan halal.",
  },
  {
    icon: ShieldCheck,
    title: "Klinik Sistem Jaminan Halal",
    desc: "Titik kritis produk, bahan baku, dan pengajuan SIHALAL.",
    message:
      "Assalamualaikum Sentra Halal UMP, saya ingin berkonsultasi mengenai Sistem Jaminan Halal (SJH) di usaha kami.",
  },
  {
    icon: Handshake,
    title: "Sosialisasi & Kerja Sama",
    desc: "Undang fasilitator atau ajukan kerja sama instansi.",
    message:
      "Assalamualaikum Sentra Halal UMP, kami ingin mengundang fasilitator sosialisasi halal / menjajaki kerja sama.",
  },
];

const openWhatsApp = (message?: string) =>
  window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");

export const Contact: React.FC = () => {
  const [name, setName] = useState("");
  const [question, setQuestion] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !question.trim()) {
      toast.error("Harap isi nama dan pertanyaan Anda.");
      return;
    }
    openWhatsApp(
      `Assalamualaikum Sentra Halal UMP, saya ${name.trim()}.\n\n${question.trim()}`,
    );
    setQuestion("");
  };

  return (
    <div id="contact-us-page" className="bg-slate-50/55 min-h-screen">
      {/* HEADER */}
      <section className="bg-white text-slate-950 py-20 px-4 border-b border-slate-100">
        <Reveal immediate className="max-w-7xl mx-auto text-center space-y-5">
          <span className="text-gold-deep font-bold text-xs tracking-widest uppercase font-mono block">
            Hubungi Kami
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
            Konsultasi Langsung via WhatsApp
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            Butuh bimbingan sertifikasi halal, info pelatihan, atau ingin
            mengundang fasilitator sosialisasi? Chat langsung dengan admin
            Sentra Halal UMP, lebih cepat dan tanpa perlu mendaftar.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1fbd5a] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/30 text-white font-black px-8 py-4 rounded-full text-sm uppercase tracking-wider transition-all"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Chat WhatsApp Sekarang</span>
            </a>
            <span className="text-xs text-slate-400 font-mono">
              {WHATSAPP_DISPLAY}
            </span>
          </div>
        </Reveal>
      </section>

      {/* TOPIK + FORM | INFO KANTOR */}
      <section className="max-w-7xl mx-auto px-4 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* KIRI */}
        <div className="lg:col-span-7 space-y-10">
          <div className="space-y-5">
            <Reveal className="space-y-2">
              <span className="text-[#003da5] font-bold uppercase font-mono text-[10px] tracking-widest block bg-blue-50/60 w-fit px-3 py-1 rounded-full">
                PILIH TOPIK
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
                Apa yang ingin Anda tanyakan?
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Pilih salah satu topik, WhatsApp akan terbuka dengan pesan yang
                sudah terisi. Anda tinggal menekan kirim.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TOPICS.map(({ icon: Icon, title, desc, message }, i) => (
                <Reveal
                  key={title}
                  delay={stagger(i, 2, 0.08)}
                  className="h-full"
                >
                  <a
                    href={buildWhatsAppUrl(message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group h-full flex flex-col gap-3 bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#003da5]/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <div className="flex items-start justify-between">
                      <span className="p-2.5 rounded-xl bg-[#003da5]/5 text-[#003da5] group-hover:bg-[#003da5] group-hover:text-gold transition-colors duration-300">
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-gold-deep transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-slate-900 text-sm">
                        {title}
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed mt-1">
                        {desc}
                      </p>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Pertanyaan sendiri */}
          <Reveal className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <Send className="h-5 w-5 text-[#003da5]" />
              <h3 className="font-heading font-black text-base text-slate-900 uppercase tracking-wide">
                Atau tulis pertanyaan Anda
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="wa-name"
                  className="block text-xs font-bold text-slate-800"
                >
                  Nama
                </label>
                <input
                  id="wa-name"
                  required
                  type="text"
                  className="w-full text-xs px-5 py-3 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#003da5]/20 focus:border-[#003da5] bg-slate-50/50 text-slate-700"
                  placeholder="Contoh: Siti Rahmawati"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="wa-question"
                  className="block text-xs font-bold text-slate-800"
                >
                  Pertanyaan / Kebutuhan Konsultasi
                </label>
                <textarea
                  id="wa-question"
                  required
                  rows={4}
                  className="w-full text-xs px-5 py-3.5 rounded-3xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#003da5]/20 focus:border-[#003da5] bg-slate-50/50 text-slate-700 resize-y"
                  placeholder="Tuliskan pertanyaan produk, katering, atau permohonan pendampingan Anda..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1fbd5a] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/30 text-white font-black px-6 py-3.5 rounded-full text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Kirim lewat WhatsApp</span>
              </button>
              <p className="text-[11px] text-slate-400 text-center">
                Anda akan diarahkan ke aplikasi WhatsApp untuk mengirim pesan
                ini ke admin.
              </p>
            </form>
          </Reveal>
        </div>

        {/* KANAN: info kantor */}
        <Reveal direction="left" delay={0.1} className="lg:col-span-5">
          <div className="lg:sticky lg:top-28 space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
              <h3 className="font-heading font-bold text-sm text-[#003da5] uppercase tracking-wider border-b border-slate-100 pb-3">
                {OFFICE_TITLE}
              </h3>

              <ul className="space-y-4 text-xs font-sans text-slate-600">
                <li className="flex items-start gap-3">
                  <MapPin className="h-4.5 w-4.5 text-gold-deep shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{OFFICE_ADDRESS}</span>
                </li>

                <li className="flex items-center gap-3">
                  <Phone className="h-4.5 w-4.5 text-gold-deep shrink-0" />
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#003da5] font-semibold transition-colors"
                  >
                    WhatsApp: {WHATSAPP_DISPLAY}
                  </a>
                </li>

                <li className="flex items-start gap-3">
                  <Mail className="h-4.5 w-4.5 text-gold-deep shrink-0 mt-0.5" />
                  <div>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="hover:text-[#003da5] transition-colors break-all"
                    >
                      {CONTACT_EMAIL}
                    </a>
                    <span className="block text-[11px] text-slate-400 mt-0.5">
                      Khusus surat resmi dan korespondensi instansi
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Clock className="h-4.5 w-4.5 text-gold-deep shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-slate-800">
                      Jam Operasional Klinik:
                    </span>
                    <span>{OFFICE_HOURS}</span>
                    <span className="block text-[11px] text-slate-400 mt-0.5">
                      Chat di luar jam kerja akan dibalas pada hari kerja
                      berikutnya.
                    </span>
                  </div>
                </li>
              </ul>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed px-2">
              Ingin konsultasi tatap muka? Silakan mampir ke kantor kami di
              lingkungan kampus Universitas Muhammadiyah Purwokerto bersama
              konsultan jaminan produk halal (SPJH).
            </p>
          </div>
        </Reveal>
      </section>

      {/* PETA */}
      <section className="border-t border-slate-200 shadow-inner bg-slate-200">
        <div className="w-full h-96 relative">
          <iframe
            title="Google Map Embed Universitas Muhammadiyah Purwokerto"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d247.2788170212362!2d109.27252311774957!3d-7.414113358061198!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e655f2f36eb22d1%3A0x9a30de3e264d87d4!2sHalal%20Center%20UMP!5e0!3m2!1sid!2sid!4v1781503207483!5m2!1sid!2sid"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </section>
    </div>
  );
};
