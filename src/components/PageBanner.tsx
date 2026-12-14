import React from "react";
import { Reveal, stagger } from "./motion/Reveal";

interface Props {
  eyebrow: string;
  title: string;
  description: string;
}

export const PageBanner: React.FC<Props> = ({
  eyebrow,
  title,
  description,
}) => (
  <section className="bg-white text-slate-950 py-20 px-4 border-b border-slate-100">
    <Reveal immediate className="max-w-7xl mx-auto text-center space-y-3">
      <span className="text-gold-deep font-bold text-xs tracking-widest uppercase font-mono block">
        {eyebrow}
      </span>
      <h1 className="font-heading text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
        {title}
      </h1>
      <p className="text-slate-500 text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
        {description}
      </p>
    </Reveal>
  </section>
);
