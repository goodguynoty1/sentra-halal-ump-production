import React from "react";
import { STATS } from "../data";
import { Reveal, stagger } from "../../../components/motion/Reveal";

export const StatsSection: React.FC = () => (
  <section className="bg-white py-12 border-b border-slate-100">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {STATS.map(({ label, count, icon: Icon }, i) => (
          <Reveal key={label} delay={stagger(i)} className="h-full">
          <div className="bg-slate-50/55 p-6 rounded-2xl border border-slate-100 text-center flex flex-col items-center h-full transition-transform duration-200 hover:-translate-y-1">
            <div className="p-3 rounded-xl bg-[#003da5]/5 mb-3 text-[#003da5]">
              <Icon className="h-5 w-5" />
            </div>
            <div className="font-heading text-2xl sm:text-3.5xl font-black text-[#003da5] tracking-tight">
              {count}
            </div>
            <div className="text-[10px] sm:text-xs text-slate-400 tracking-wider uppercase font-bold mt-1.5">
              {label}
            </div>
          </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
