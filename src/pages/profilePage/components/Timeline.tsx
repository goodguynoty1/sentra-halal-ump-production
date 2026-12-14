import React from "react";
import { SectionHeading } from "../../../components/SectionHeading";
import { MILESTONES } from "../data";
import { Reveal } from "../../../components/motion/Reveal";

export const Timeline: React.FC = () => (
  <section className="py-20 max-w-5xl mx-auto px-4">
    <SectionHeading
      eyebrow="Linimasa Perjalanan"
      title="Sejarah & Rekam Jejak"
    />

    <div className="relative border-l border-slate-200 ml-4 sm:ml-6 md:ml-32 space-y-12">
      {MILESTONES.map((ms) => (
        <Reveal key={ms.year} direction="left" className="relative pl-6 sm:pl-8">
          <div className="absolute hidden md:flex items-center justify-end right-full mr-12 top-0 h-6 w-24 text-right">
            <span className="font-heading text-2xl font-black text-[#003da5]">
              {ms.year}
            </span>
          </div>
          <div className="absolute left-0 -ml-[6.5px] top-1.5 h-3 w-3 rounded-full bg-gold border-2 border-white ring-2 ring-[#003da5]"></div>

          <div className="space-y-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
            <span className="font-heading font-black text-sm text-[#003da5] md:hidden block mb-1">
              Tahun {ms.year}
            </span>
            <h3 className="text-base font-bold text-slate-800">{ms.title}</h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {ms.desc}
            </p>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);
