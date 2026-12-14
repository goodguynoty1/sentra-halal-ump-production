import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import { NewsCard } from "./NewsCard";
import { Reveal, stagger } from "../../../components/motion/Reveal";

const NewsSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
    {[1, 2, 3].map((n) => (
      <div
        key={n}
        className="bg-white rounded-3xl border border-slate-100 p-4 animate-pulse space-y-4"
      >
        <div className="bg-slate-200 h-48 w-full rounded-2xl"></div>
        <div className="h-4 bg-slate-200 rounded-md w-3/4"></div>
        <div className="h-3 bg-slate-200 rounded-md w-full"></div>
        <div className="h-3 bg-slate-200 rounded-md w-1/2"></div>
      </div>
    ))}
  </div>
);

export const LatestNewsSection: React.FC = () => {
  const { data, loading } = useFetch(() => api.getNews());
  const latest = (data ?? []).slice(0, 3);

  return (
    <section className="bg-slate-50/50 py-24 border-t border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-16">
          <div>
            <span className="text-slate-400 font-bold text-xs tracking-widest uppercase font-mono block">
              Kabar Halal
            </span>
            <h2 className="font-heading text-3xl sm:text-4.5xl font-black text-slate-900 mt-1">
              Berita & Artikel Informasi
            </h2>
          </div>
          <Link
            to="/berita"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003da5] hover:text-blue-800 transition-colors group uppercase tracking-widest"
          >
            <span>Semua Berita</span>
            <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
          </Link>
        </Reveal>

        {loading ? (
          <NewsSkeleton />
        ) : latest.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
            <p className="text-slate-500 text-sm">
              Belum ada berita yang diterbitkan saat ini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latest.map((ns, i) => (
              <Reveal key={ns._id} delay={stagger(i, 3, 0.1)} className="h-full">
                <NewsCard news={ns} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
