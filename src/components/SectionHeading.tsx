import React from "react";
import { Reveal, stagger } from "./motion/Reveal";

interface Props {
  eyebrow: string;
  title: string;
  description?: string;
  tone?: "gold" | "blue";
  className?: string;
}

export const SectionHeading: React.FC<Props> = ({
  eyebrow,
  title,
  description,
  tone = "gold",
  className = "mb-16",
}) => (
  <Reveal className={`text-center space-y-3 max-w-3xl mx-auto ${className}`}>
    <span
      className={`font-bold text-xs tracking-widest uppercase font-mono block ${
        tone === "gold" ? "text-gold-deep" : "text-[#003da5]"
      }`}
    >
      {eyebrow}
    </span>
    <h2 className="font-heading text-3xl sm:text-4.5xl font-black text-slate-900 leading-tight">
      {title}
    </h2>
    {description && (
      <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
        {description}
      </p>
    )}
  </Reveal>
);
