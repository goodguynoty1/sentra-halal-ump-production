import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { ArrowRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { HERO_SLIDES, HeroAction, HeroSlideData } from "../data";

const AUTOPLAY_MS = 6500;

const ctaBase =
  "inline-flex items-center justify-center gap-2 font-bold px-7 py-3.5 rounded-full transition-all text-sm";

const ActionButton: React.FC<{
  action: HeroAction;
  variant: "primary" | "secondary";
}> = ({ action, variant }) => {
  const cls =
    variant === "primary"
      ? `${ctaBase} bg-gold hover:bg-gold-light hover:-translate-y-0.5 hover:shadow-gold/40 text-slate-900 shadow-lg shadow-black/20`
      : `${ctaBase} border border-white/35 hover:bg-white/10 text-white`;

  if (action.anchor) {
    return (
      <a
        href={`#${action.anchor}`}
        className={cls}
        onClick={(e) => {
          e.preventDefault();
          document
            .getElementById(action.anchor!)
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      >
        <span>{action.label}</span>
      </a>
    );
  }

  return (
    <Link to={action.to ?? "/"} className={cls}>
      <span>{action.label}</span>
      {variant === "primary" && <ArrowRight className="h-4 w-4" />}
    </Link>
  );
};

const textVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      delay: 0.1 + i * 0.1,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  }),
};

const Slide: React.FC<{ slide: HeroSlideData; active: boolean }> = ({
  slide,
  active,
}) => {
  const Icon = slide.icon;
  const state = active ? "show" : "hidden";

  return (
    <div
      className={`relative shrink-0 w-full snap-center bg-gradient-to-br ${slide.gradient} text-white`}
      aria-roledescription="slide"
    >
      <div className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(#ffffff_1.2px,transparent_1.2px)] [background-size:26px_26px] pointer-events-none" />
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-white/5 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 pb-24 sm:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center min-h-[560px] lg:min-h-[600px]">
        <div className="lg:col-span-7 space-y-6 text-left">
          <motion.div
            custom={0}
            variants={textVariants}
            initial="hidden"
            animate={state}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 px-3.5 py-1.5 rounded-full text-[11px] text-white font-bold tracking-wider uppercase font-mono"
          >
            <Icon className="h-4 w-4 text-gold" /> {slide.eyebrow}
          </motion.div>

          <motion.h1
            custom={1}
            variants={textVariants}
            initial="hidden"
            animate={state}
            className="font-heading text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12]"
          >
            {slide.title}{" "}
            <span className="italic text-gold">{slide.highlight}</span>
          </motion.h1>

          <motion.p
            custom={2}
            variants={textVariants}
            initial="hidden"
            animate={state}
            className="text-sm sm:text-base text-slate-200 font-sans max-w-2xl leading-relaxed"
          >
            {slide.description}
          </motion.p>

          <motion.div
            custom={3}
            variants={textVariants}
            initial="hidden"
            animate={state}
            className="flex flex-col sm:flex-row gap-3 pt-3"
          >
            <ActionButton action={slide.primary} variant="primary" />
            <ActionButton action={slide.secondary} variant="secondary" />
          </motion.div>
        </div>

        <motion.div
          custom={2}
          variants={textVariants}
          initial="hidden"
          animate={state}
          className="lg:col-span-5 flex justify-center"
        >
          <div className="w-full max-w-md bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 p-6 md:p-8 space-y-5 relative shadow-2xl">
            <span className="absolute top-0 right-6 -mt-3 bg-gold text-slate-900 font-bold px-3 py-1 rounded-full text-[10px] font-mono tracking-wider">
              {slide.panelBadge}
            </span>
            <h3 className="font-heading text-lg font-bold border-b border-white/15 pb-3">
              {slide.panelTitle}
            </h3>
            <ul className="space-y-4 text-xs sm:text-sm text-slate-100">
              {slide.panelItems.map((text, i) => (
                <li key={text} className="flex items-start gap-3">
                  <span className="bg-gold text-slate-900 rounded-full h-6 w-6 flex items-center justify-center shrink-0 mt-px text-[11px] font-black">
                    {slide.ordered ? (
                      i + 1
                    ) : (
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    )}
                  </span>
                  <span className="leading-relaxed">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export const Hero: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const count = HERO_SLIDES.length;

  const goTo = useCallback(
    (i: number) => {
      const el = trackRef.current;
      if (!el) return;
      const target = (i + count) % count;
      el.scrollTo({
        left: target * el.clientWidth,
        behavior: reduce ? "auto" : "smooth",
      });
    },
    [count, reduce],
  );

  // sinkronkan indeks aktif dengan posisi scroll (swipe, tombol, maupun autoplay)
  const onScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== index) setIndex(next);
  };

  useEffect(() => {
    if (paused || reduce) return;
    const id = window.setInterval(() => goTo(index + 1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [index, paused, reduce, goTo]);

  return (
    <section
      className="relative overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Informasi utama Sentra Halal UMP"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
      >
        {HERO_SLIDES.map((s, i) => (
          <Slide key={s.id} slide={s} active={i === index} />
        ))}
      </div>

      {/* Tombol panah (desktop) */}
      <button
        type="button"
        aria-label="Slide sebelumnya"
        onClick={() => goTo(index - 1)}
        className="hidden md:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/25 backdrop-blur border border-white/25 text-white transition-all cursor-pointer"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label="Slide berikutnya"
        onClick={() => goTo(index + 1)}
        className="hidden md:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/25 backdrop-blur border border-white/25 text-white transition-all cursor-pointer"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Indikator */}
      <div className="absolute bottom-6 inset-x-0 flex justify-center gap-2.5">
        {HERO_SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Ke slide ${i + 1}: ${s.eyebrow}`}
            aria-current={i === index}
            onClick={() => goTo(i)}
            className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
              i === index ? "w-9 bg-gold" : "w-2 bg-white/40 hover:bg-white/70"
            }`}
          />
        ))}
      </div>
    </section>
  );
};
