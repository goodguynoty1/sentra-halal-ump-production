import React from "react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "../utils/whatsapp";

/** Tombol WhatsApp mengambang di pojok kanan bawah semua halaman publik. */
export const WhatsAppFloat: React.FC = () => (
  <a
    href={buildWhatsAppUrl()}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Konsultasi lewat WhatsApp"
    className="group fixed bottom-5 right-5 z-40 flex items-center gap-3"
  >
    <span className="hidden md:block translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 bg-white text-slate-800 text-xs font-bold px-4 py-2.5 rounded-full shadow-lg border border-slate-100 whitespace-nowrap">
      Konsultasi via WhatsApp
    </span>
    <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-emerald-900/25 group-hover:scale-110 transition-transform duration-300">
      <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-ping" />
      <MessageCircle className="relative h-7 w-7" />
    </span>
  </a>
);
