import React from "react";
import { User } from "lucide-react";
import { SectionHeading } from "../../../components/SectionHeading";
import { StaffView } from "../data";
import { Reveal, stagger } from "../../../components/motion/Reveal";

/** Foto bawaan admin berupa SVG persegi; ganti dengan placeholder yang pas di bingkai potret. */
const isPlaceholder = (src?: string) =>
  !src || src.startsWith("data:image/svg+xml");

const Photo: React.FC<{ member: StaffView }> = ({ member: m }) => (
  <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-b from-blue-50 to-slate-100">
    {isPlaceholder(m.image) ? (
      <div className="absolute inset-0 flex items-end justify-center">
        <User
          className="h-3/4 w-3/4 text-slate-300"
          strokeWidth={1.25}
          aria-hidden="true"
        />
      </div>
    ) : (
      <img
        src={m.image}
        alt={m.name}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover object-top grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
      />
    )}
    <div className="absolute inset-x-0 bottom-0 h-1 bg-gold scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500" />
  </div>
);

export const StructureSection: React.FC<{ members: StaffView[] }> = ({
  members,
}) => (
  <section className="bg-slate-50/70 py-20 border-t border-b border-slate-100">
    <div className="max-w-7xl mx-auto px-4">
      <SectionHeading
        tone="blue"
        eyebrow="Pengurus Inti"
        title="Struktur Kepengurusan"
        description="Sinergi fungsional akademisi ahli syariah, praktisi keamanan pangan, dan pendamping profesional yang berdedikasi tinggi di bawah rektorat UMP."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {members.map((m, i) => (
          <Reveal key={i} delay={stagger(i)} className="h-full">
            <div className="group h-full flex flex-col bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden">
              <Photo member={m} />
              <div className="flex-1 p-4 sm:p-5 text-center flex flex-col items-center gap-1.5">
                <span className="text-[10px] leading-tight text-[#003da5] font-mono uppercase bg-blue-50 px-2.5 py-1 rounded-full font-bold">
                  {m.dept}
                </span>
                <h3 className="font-heading text-sm sm:text-base font-bold text-slate-900 pt-1 leading-snug">
                  {m.name}
                </h3>
                <p className="text-xs text-slate-500 mt-auto pt-0.5">
                  {m.role}
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
