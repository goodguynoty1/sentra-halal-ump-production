import React from "react";
import { Link } from "react-router-dom";
import { Reveal } from "../../../components/motion/Reveal";

export const CtaSection: React.FC = () => (
  <section className="bg-white py-16 px-4">
    <div className="max-w-7xl mx-auto">
      <Reveal className="bg-gradient-to-br from-[#003da5] to-blue-900 rounded-3xl p-10 sm:p-16 text-center text-white relative overflow-hidden shadow-xl border border-blue-950/20">
        <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(#ffffff_1.2px,transparent_1.2px)] [background-size:24px_24px] pointer-events-none"></div>
        <div className="max-w-3xl mx-auto relative z-10 space-y-6">
          <h2 className="font-heading text-3xl sm:text-4.5xl font-black tracking-tight leading-tight">
            Ingin Produk Anda Berdaya Saing Global?
          </h2>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto font-sans leading-relaxed">
            Daftarkan produk usaha Anda atau ikuti pelatihan sertifikasi halal
            resmi BPJPH & SKKNI bersama tim pendamping ahli kami di Sentra Halal
            UMP Purwokerto.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-3">
            <Link
              to="/pelatihan"
              className="bg-gold hover:bg-gold-light hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gold/40 text-slate-900 font-bold px-8 py-3.5 rounded-full shadow-sm transition-all inline-flex items-center justify-center"
            >
              Lihat Program Pelatihan
            </Link>
            <Link
              to="/contact"
              className="border border-white/30 hover:bg-white/10 text-white font-semibold px-8 py-3.5 rounded-full transition-all inline-flex items-center justify-center"
            >
              Hubungi Kantor Layanan
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);
