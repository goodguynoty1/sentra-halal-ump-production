import React from "react";
import { Link } from "react-router-dom";
import { Instagram, MessageCircle } from "lucide-react";
import { TikTokIcon } from "./icons/TikTokIcon";
import { Reveal, stagger } from "./motion/Reveal";
import { buildWhatsAppUrl } from "../utils/whatsapp";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  TIKTOK_HANDLE,
  TIKTOK_URL,
  WHATSAPP_DISPLAY,
} from "../constants/contact";

const SOCIALS = [
  {
    label: "Instagram",
    handle: INSTAGRAM_HANDLE,
    url: INSTAGRAM_URL,
    Icon: Instagram,
  },
  {
    label: "TikTok",
    handle: TIKTOK_HANDLE,
    url: TIKTOK_URL,
    Icon: TikTokIcon,
  },
].filter((item) => item.handle.trim() !== "");

const TRAINING_LINKS = [
  "Pelatihan Juru Sembelih Halal (Juleha)",
  "Pelatihan Penyelia Halal",
  "Pelatihan Auditor Halal",
  "Pelatihan Pendamping Proses Produk Halal",
];

const SERVICE_LINKS = [
  { label: "Pendampingan Sertifikasi Halal (Self-Declare)", to: "/contact" },
  { label: "Klinik Sistem Jaminan Halal (SJH)", to: "/contact" },
  { label: "Sosialisasi & Kerja Sama", to: "/contact" },
];

const ABOUT_LINKS = [
  { label: "Profil & Struktur Kepengurusan", to: "/profil" },
  { label: "Visi & Misi Lembaga", to: "/profil" },
  { label: "Kabar Halal & Artikel", to: "/berita" },
  { label: "Kontak Layanan Kami", to: "/contact" },
];

const headingCls = "font-heading text-lg font-bold text-white tracking-tight";
const textCls = "text-sm text-blue-100/85 leading-relaxed";
const listCls =
  "space-y-2.5 list-disc pl-4 marker:text-gold text-sm text-blue-100/85";
const linkCls = "hover:text-gold transition-colors";

export const Footer: React.FC = () => {
  return (
    <footer
      id="app-footer"
      className="relative overflow-hidden bg-gradient-to-b from-[#003da5] via-[#0a3a8c] to-blue-950 text-white border-t-4 border-gold"
    >
      <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(#ffffff_1.2px,transparent_1.2px)] [background-size:26px_26px] pointer-events-none" />
      <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-white/5 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 pt-14 pb-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Kolom 1: Kantor & kontak */}
          <Reveal delay={stagger(0)} className="space-y-7">
            <div className="space-y-3">
              <h3 className={headingCls}>Sentra Halal UMP</h3>
              <p className={textCls}>
                Halal Center UMP, H7PF+728, Dusun III, Dukuhwaluh, Kec.
                Kembaran, Kabupaten Banyumas, Jawa Tengah 53182
              </p>
              <p className={textCls}>
                Email:{" "}
                <a
                  href="mailto:umpsentrahalal@gmail.com"
                  className={`font-semibold text-white break-all ${linkCls}`}
                >
                  umpsentrahalal@gmail.com
                </a>
                <br />
                No Telp / WhatsApp:{" "}
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold text-white ${linkCls}`}
                >
                  {WHATSAPP_DISPLAY}
                </a>
              </p>
            </div>

            <div className="space-y-3">
              <h3 className={headingCls}>Waktu Layanan</h3>
              <p className={textCls}>Senin - Jumat | 08:00 - 15:30 WIB</p>
            </div>

            <div className="space-y-3">
              <h3 className={headingCls}>Skema Layanan</h3>
              <p className={textCls}>Mandiri Reguler & Self-Declare UMK</p>
            </div>
          </Reveal>

          {/* Kolom 2: Program pelatihan */}
          <Reveal delay={stagger(1)} className="space-y-4">
            <h3 className={headingCls}>Program Pelatihan</h3>
            <ul className={listCls}>
              {TRAINING_LINKS.map((label) => (
                <li key={label}>
                  <Link to="/pelatihan" className={linkCls}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Kolom 3: Layanan & tentang */}
          <Reveal delay={stagger(2)} className="space-y-8">
            <div className="space-y-4">
              <h3 className={headingCls}>Layanan Kami</h3>
              <ul className={listCls}>
                {SERVICE_LINKS.map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to} className={linkCls}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className={headingCls}>Tentang Sentra Halal</h3>
              <ul className={listCls}>
                {ABOUT_LINKS.map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to} className={linkCls}>
                      {label}
                    </Link>
                  </li>
                ))}
                <li className="marker:text-white/30">
                  <Link
                    to="/admin/login"
                    className="text-blue-200/60 hover:text-gold transition-colors"
                  >
                    Portal Pengurus (Login Admin)
                  </Link>
                </li>
              </ul>
            </div>
          </Reveal>

          {/* Kolom 4: ajakan konsultasi & naungan */}
          <Reveal delay={stagger(3)} className="space-y-8">
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-5 space-y-3">
              <h3 className="font-heading text-lg font-bold leading-snug">
                Siap Menghalalkan Produk Anda?
              </h3>
              <p className={textCls}>
                Konsultasi sekarang secara gratis bersama tim Sentra Halal UMP.
              </p>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 bg-gold hover:bg-gold-light hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gold/40 text-slate-900 font-black px-5 py-3 rounded-xl text-sm transition-all"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat WhatsApp</span>
              </a>
            </div>
          </Reveal>
        </div>

        {/* Sosial media */}
        <div className="mt-12 border-t border-white/20 pt-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <p className="font-heading text-base font-bold">
            Dapatkan Informasi Menarik dari Sentra Halal UMP!
          </p>
          {SOCIALS.length > 0 && (
            <div className="flex gap-2.5">
              {SOCIALS.map(({ label, handle, url, Icon }) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`${label} @${handle}`}
                  aria-label={`${label} Sentra Halal UMP (@${handle})`}
                  className="h-10 w-10 flex items-center justify-center rounded-lg bg-white/10 border border-white/20 text-white hover:bg-gold hover:text-slate-900 hover:border-gold hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gold/30 transition-all duration-300"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 border-t border-white/10 pt-5 flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-blue-100/70 font-medium sm:pr-20">
          <p>
            © {new Date().getFullYear()} Sentra Halal Universitas Muhammadiyah
            Purwokerto. All rights reserved.
          </p>
          <p className="uppercase tracking-wider font-semibold text-[10px]">
            Mewujudkan Ekosistem Halal Indonesia
          </p>
        </div>
      </div>
    </footer>
  );
};
