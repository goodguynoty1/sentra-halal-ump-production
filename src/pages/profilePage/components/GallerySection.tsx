import React from "react";
import { SectionHeading } from "../../../components/SectionHeading";
import { GalleryView } from "../data";
import { Reveal, stagger } from "../../../components/motion/Reveal";

export const GallerySection: React.FC<{ items: GalleryView[] }> = ({
  items,
}) => (
  <section className="bg-slate-50/50 py-20 px-4 border-t border-b border-slate-100">
    <div className="max-w-7xl mx-auto">
      <SectionHeading
        eyebrow="Koleksi Visual"
        title="Galeri Dokumentasi Kegiatan"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((g, i) => (
          <Reveal key={i} delay={stagger(i)}>
          <div className="group relative overflow-hidden rounded-3xl border border-slate-200 shadow-xs h-56 bg-slate-100"
          >
            <img
              src={g.url}
              alt={g.label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-end p-4">
              <span className="text-xs font-semibold text-gold tracking-wide">
                {g.label}
              </span>
            </div>
          </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
