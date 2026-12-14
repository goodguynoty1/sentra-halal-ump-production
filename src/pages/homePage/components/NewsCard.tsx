import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { INews } from "../../../types";
import { formatDate } from "../../../utils/formatDate";
import { stripMarkdown } from "../../../utils/stripMarkdown";

export const NewsCard: React.FC<{ news: INews }> = ({ news: ns }) => (
  <article className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden h-full group">
    <div className="relative overflow-hidden h-48">
      <img
        src={ns.thumbnail}
        alt={ns.title}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
      <span className="absolute top-4 left-4 bg-[#003da5] text-white text-[9px] font-bold font-mono tracking-widest uppercase px-3 py-1.5 rounded-full shadow-xs">
        {ns.category}
      </span>
    </div>

    <div className="p-6 sm:p-7 flex flex-col flex-grow space-y-3">
      <span className="text-slate-400 text-[10px] font-mono block uppercase tracking-wider">
        {formatDate(ns.createdAt, {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </span>
      <h3 className="font-heading text-lg font-bold text-slate-900 group-hover:text-[#003da5] transition-colors line-clamp-2">
        <Link to={`/berita/${ns.slug}`}>{ns.title}</Link>
      </h3>
      <p className="text-xs sm:text-sm text-slate-500 line-clamp-3 leading-relaxed flex-grow">
        {stripMarkdown(ns.content)}
      </p>
      <div className="pt-4 border-t border-slate-100 mt-2">
        <Link
          to={`/berita/${ns.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003da5] hover:text-gold-deep transition-colors"
        >
          <span>Baca Lengkap</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  </article>
);
