import React from "react";
import { Compass, Quote, Target } from "lucide-react";
import { MISSIONS, VISION, VISION_HIGHLIGHT } from "../data";
import { SectionHeading } from "../../../components/SectionHeading";
import { Reveal, stagger } from "../../../components/motion/Reveal";

const VisionText: React.FC = () => {
  const i = VISION.indexOf(VISION_HIGHLIGHT);
  if (i < 0) return <>{VISION}</>;
  return (
    <>
      {VISION.slice(0, i)}
      <span className="text-[#003da5] underline decoration-gold decoration-4 underline-offset-[6px]">
        {VISION_HIGHLIGHT}
      </span>
      {VISION.slice(i + VISION_HIGHLIGHT.length)}
    </>
  );
};

/** Judul blok Visi dan Misi memakai gaya yang sama persis agar bobotnya setara. */
const BlockHeader: React.FC<{
  icon: React.ReactNode;
  title: string;
  tone: "blue" | "gold";
  aside?: React.ReactNode;
}> = ({ icon, title, tone, aside }) => (
  <div className="flex items-center gap-3">
    <div
      className={`p-3 rounded-2xl ${
        tone === "blue" ? "bg-[#003da5]/10 text-[#003da5]" : "bg-gold/20 text-gold-deep"
      }`}
    >
      {icon}
    </div>
    <h3 className="font-heading text-2xl font-bold text-slate-900">{title}</h3>
    {aside}
  </div>
);

export const VisionMission: React.FC = () => (
  <section className="py-20 px-4 max-w-7xl mx-auto space-y-14">
    <SectionHeading
      eyebrow="Arah & Tujuan"
      title="Visi & Misi Sentra Halal UMP"
      description="Landasan yang mengarahkan setiap layanan, pelatihan, dan penelitian kami dalam mewujudkan ekosistem jaminan produk halal."
    />

    {/* VISI */}
    <Reveal>
      <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-white p-8 sm:p-12 shadow-xs">
        <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#003da5] to-gold" />
        <Quote
          className="absolute right-8 top-6 h-24 w-24 text-[#003da5]/[0.06] rotate-180"
          aria-hidden="true"
        />
        <div className="relative space-y-6">
          <BlockHeader
            icon={<Compass className="h-6 w-6" />}
            title="Visi Kami"
            tone="blue"
          />
          <p className="font-heading text-xl sm:text-2xl font-semibold text-slate-800 leading-snug max-w-4xl">
            <VisionText />
          </p>
        </div>
      </div>
    </Reveal>

    {/* MISI */}
    <div className="space-y-6">
      <Reveal>
        <BlockHeader
          icon={<Target className="h-6 w-6" />}
          title="Misi Kami"
          tone="gold"
          aside={
            <span className="ml-auto text-[10px] font-bold font-mono uppercase tracking-wider text-[#003da5] bg-blue-50 px-3 py-1 rounded-full">
              {MISSIONS.length} misi
            </span>
          }
        />
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MISSIONS.map((text, i) => (
          <Reveal key={i} delay={stagger(i, 2, 0.08)} className="h-full">
            <div className="group h-full flex items-start gap-4 bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-[#003da5]/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <span className="shrink-0 w-9 font-heading text-2xl font-black leading-none text-[#003da5]/25 group-hover:text-gold-deep transition-colors duration-300">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
