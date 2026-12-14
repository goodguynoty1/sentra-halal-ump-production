import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Compass, BookOpen, Calendar, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { INews } from '../types';
import { Reveal, stagger } from '../components/motion/Reveal';

export const NewsList: React.FC = () => {
  const [news, setNews] = useState<INews[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  useEffect(() => {
    api.getNews()
      .then((data) => {
        setNews(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load news articles:', err);
        setLoading(false);
      });
  }, []);

  const categories = ['Semua', 'Kegiatan Sentra Halal', 'Regulasi Halal', 'Informasi Umum'];

  // Filter Logic
  const filteredNews = news.filter((n) => {
    const matchesSearch = n.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          n.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Semua' || n.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div id="news-list-page" className="bg-slate-50/55 min-h-screen">
      {/* HEADER BANNER */}
      <section className="bg-white text-slate-950 py-20 px-4 border-b border-slate-100">
        <Reveal immediate className="max-w-7xl mx-auto text-center space-y-3">
          <span className="text-gold-deep font-bold text-xs tracking-widest uppercase font-mono block">Kanal Informasi</span>
          <h1 className="font-heading text-3xl sm:text-5xl font-black tracking-tight text-slate-900">Kabar Halal & Media Edukasi</h1>
          <p className="text-slate-500 text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            Dapatkan berita teraktual seputar kegiatan Sentra Halal UMP, update sosialisasi BPJPH, serta tips sertifikasi halal mandiri.
          </p>
        </Reveal>
      </section>

      {/* SEARCH AND CATEGORY TAGS */}
      <section className="max-w-7xl mx-auto px-4 mt-12 mb-8 space-y-6">
        <Reveal immediate delay={0.15} className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs">
          {/* Search Input bar */}
          <div className="relative w-full md:max-w-md">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Cari berita atau artikel disini..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-5 py-3 rounded-full border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#003da5]/20 focus:border-[#003da5] transition-all bg-slate-50 text-slate-700"
            />
          </div>

          {/* Categories tag list */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto overflow-x-auto justify-start md:justify-end py-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4.5 py-2 rounded-full text-[11px] font-bold tracking-wider transition-all shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#003da5] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-550 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </Reveal>
      </section>

      {/* BLOG POSTS GRID */}
      <section className="max-w-7xl mx-auto px-4 pb-24">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-white rounded-3xl border border-slate-100 p-4 animate-pulse space-y-4">
                <div className="bg-slate-100 h-44 w-full rounded-2xl"></div>
                <div className="h-4 bg-slate-100 rounded w-2/3"></div>
                <div className="h-3 bg-slate-100 rounded w-full"></div>
                <div className="h-3 bg-slate-100 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs max-w-md mx-auto">
            <Compass className="h-12 w-12 text-gold-deep mx-auto mb-3" />
            <p className="text-slate-500 font-bold">Berita tidak ditemukan</p>
            <p className="text-slate-400 text-xs mt-1">Gunakan kata kunci pencarian yang lain atau ganti filter kategori Anda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredNews.map((ns, i) => (
              <Reveal key={ns._id} delay={stagger(i, 3, 0.1)} className="h-full">
              <article
                className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col h-full group"
              >
                <div className="relative overflow-hidden h-44 sm:h-48">
                  <img
                    src={ns.thumbnail}
                    alt={ns.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-350 shadow-inner"
                  />
                  <span className="absolute top-4 left-4 bg-[#003da5] text-white text-[9px] font-bold font-mono tracking-widest uppercase px-3 py-1.5 rounded-full border border-white/10">
                    {ns.category}
                  </span>
                </div>
                
                <div className="p-6 sm:p-7 flex flex-col flex-grow space-y-3.5">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-mono uppercase tracking-wider">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {new Date(ns.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>

                  <h3 className="font-heading text-base sm:text-lg font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-[#003da5] transition-colors flex-grow">
                    <Link to={`/berita/${ns.slug}`}>{ns.title}</Link>
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-500 line-clamp-3 leading-relaxed">
                    {ns.content.replace(/[#*`_]/g, '')}
                  </p>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      to={`/berita/${ns.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003da5] group-hover:text-gold-deep transition-colors"
                    >
                      <span>Baca Lengkap</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
