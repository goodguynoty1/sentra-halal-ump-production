import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Tag,
  BookOpen,
  Share2,
  CornerDownRight,
} from "lucide-react";
import { api } from "../services/api";
import { INews } from "../types";
import { toast } from "react-hot-toast";
import { Reveal } from "../components/motion/Reveal";

export const NewsDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<INews | null>(null);
  const [recentNews, setRecentNews] = useState<INews[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);

    // Fetch primary item
    api
      .getNewsBySlug(slug)
      .then((data) => {
        setArticle(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load article:", err);
        setLoading(false);
      });

    // Fetch sidebar related items
    api
      .getNews()
      .then((list) => {
        // filter out current item and take top 4
        setRecentNews(list.filter((x: INews) => x.slug !== slug).slice(0, 4));
      })
      .catch((err) => {
        console.error("Failed to load sidebar news:", err);
      });
  }, [slug]);

  // Format Article Content with HTML paragraphs representing formatting breakages
  const renderFormattedContent = (content: string) => {
    return content.split("\n\n").map((paragraph, index) => {
      // Clean bold markers
      let cleanText = paragraph.replace(/\*\*(.*?)\*\*/g, "$1");
      // Clean lists
      if (cleanText.startsWith("1. ") || cleanText.startsWith("- ")) {
        return (
          <p
            key={index}
            className="text-xs sm:text-sm text-slate-700 leading-relaxed font-sans mb-3 pl-3.5 border-l-2 border-gold"
          >
            {cleanText}
          </p>
        );
      }
      return (
        <p
          key={index}
          className="text-xs sm:text-sm text-slate-605 leading-relaxed font-sans mb-4 text-justify"
        >
          {cleanText}
        </p>
      );
    });
  };

  return (
    <div id="news-detail-page" className="bg-slate-50/55 min-h-screen">
      {/* 1. BACK TO DIRECTORY HEADER */}
      <section className="bg-white border-b border-slate-100 py-6 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate("/berita")}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#003da5] hover:text-gold-deep transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Kabar Halal</span>
          </button>

          <span className="text-slate-400 text-[10px] font-mono uppercase tracking-widest hidden sm:inline">
            Arsip Berita Sentra Halal
          </span>
        </div>
      </section>

      {/* 2. CORE CONTENT SECTION */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
            <div className="lg:col-span-8 space-y-6">
              <div className="h-8 bg-slate-200 rounded w-3/4"></div>
              <div className="h-48 bg-slate-200 rounded w-full"></div>
              <div className="h-6 bg-slate-200 rounded w-1/2"></div>
              <div className="space-y-3">
                <div className="h-3 bg-slate-200 rounded w-full"></div>
                <div className="h-3 bg-slate-200 rounded w-full"></div>
                <div className="h-3 bg-slate-200 rounded w-4/5"></div>
              </div>
            </div>
            <div className="lg:col-span-4 h-64 bg-slate-100 rounded"></div>
          </div>
        ) : !article ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl max-w-md mx-auto p-8 shadow-xs">
            <BookOpen className="h-12 w-12 text-gold-deep mx-auto mb-3" />
            <h3 className="font-bold text-slate-850 text-base sm:text-lg">
              Artikel Tidak Ditemukan
            </h3>
            <p className="text-xs text-slate-450 mt-1">
              Kemungkinan tautan salah atau berita telah dihapus oleh pengurus.
            </p>
            <Link
              to="/berita"
              className="mt-6 inline-block bg-[#003da5] text-white font-bold text-xs px-6 py-2.5 rounded-full transition-transform hover:scale-105"
            >
              Lihat Berita Lainnya
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* ARTICLE LEFT PANEL */}
            <Reveal immediate direction="up" className="lg:col-span-8">
            <article className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
              {/* Category tag & Date */}
              <div className="flex flex-wrap items-center gap-3 text-slate-400 text-xs font-mono uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5 bg-blue-50/60 text-[#003da5] font-bold px-3 py-1 rounded-full font-mono text-[9px]">
                  <Tag className="h-3 w-3" />
                  {article.category}
                </span>

                <span className="h-4 w-[1px] bg-slate-200"></span>

                <span className="flex items-center gap-1 font-mono text-[10px]">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(article.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>

              {/* Document Title */}
              <h1 className="font-heading text-2xl sm:text-3.5xl font-black text-slate-905 leading-snug">
                {article.title}
              </h1>

              {/* Large Cover Photo Image */}
              <div className="h-64 sm:h-96 rounded-2xl overflow-hidden shadow-inner border border-slate-100">
                <img
                  src={article.thumbnail}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Actual content string representation */}
              <div className="prose prose-slate max-w-none pt-2">
                {renderFormattedContent(article.content)}
              </div>

              {/* Social sharing simulator card */}
              <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-4 font-sans">
                <span className="font-medium">
                  Penulis: Admin Sentra Halal UMP
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success(
                      "Tautan berita berhasil disalin ke clipboard!",
                    );
                  }}
                  className="inline-flex items-center gap-2 border border-slate-200 hover:bg-slate-50 px-4.5 py-2 rounded-full transition-colors font-bold text-[#003da5] cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Bagikan Berita</span>
                </button>
              </div>
            </article>
            </Reveal>

            {/* RELATED SIDEBAR RECENT POSTS PANEL */}
            <Reveal immediate delay={0.15} direction="up" className="lg:col-span-4">
            <aside className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
                <h3 className="font-heading text-base font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                  Berita Terkait Lainnya
                </h3>

                <div className="space-y-5">
                  {recentNews.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Tidak ada berita terkait lainnya saat ini.
                    </p>
                  ) : (
                    recentNews.map((rn) => (
                      <div
                        key={rn._id}
                        className="group flex gap-3.5 items-start"
                      >
                        <div className="h-[64px] w-[64px] rounded-xl overflow-hidden shrink-0 border border-slate-100 bg-slate-100">
                          <img
                            src={rn.thumbnail}
                            alt={rn.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-heading text-xs font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-[#003da5] transition-colors">
                            <Link to={`/berita/${rn.slug}`}>{rn.title}</Link>
                          </h4>
                          <span className="text-[10px] text-slate-400 font-mono block">
                            {new Date(rn.createdAt).toLocaleDateString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "short",
                              },
                            )}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Helpful sidebar alert banner */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
                <h4 className="font-heading font-black text-slate-900 text-sm tracking-wide">
                  Butuh Konsultasi Halal Segera?
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed justify-normal font-sans">
                  Punya produk komersial yang butuh pendampingan audit? Tim ahli
                  kami di Kampus Universitas Muhammadiyah Purwokerto siap
                  membina konsultasi tatap muka gratis.
                </p>
                <Link
                  to="/contact"
                  className="block text-center bg-[#003da5] hover:bg-blue-800 text-white font-bold px-4 py-2.5 rounded-full text-xs tracking-wider uppercase transition-colors cursor-pointer"
                >
                  Kontak Konsultan Kami
                </Link>
              </div>
            </aside>
            </Reveal>
          </div>
        )}
      </section>
    </div>
  );
};
