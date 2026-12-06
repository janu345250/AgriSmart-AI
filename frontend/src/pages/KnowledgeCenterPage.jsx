import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { 
  BookOpen, 
  Search, 
  Bookmark, 
  BookmarkCheck, 
  Clock, 
  User, 
  ArrowRight, 
  X, 
  Calendar,
  Sparkles,
  Tag
} from 'lucide-react';

export default function KnowledgeCenterPage() {
  const { t, language } = useLanguage();

  const [articles, setArticles] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeArticle, setActiveArticle] = useState(null);

  const categories = [
    'All',
    'Soil Preparation',
    'Seed Selection',
    'Irrigation',
    'Fertilizer Management',
    'Pest Management',
    'Crop Diseases',
    'Organic Farming',
    'Seasonal Farming',
    'Harvesting and Storage'
  ];

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const cat = selectedCategory === 'All' ? null : selectedCategory;
      const res = await api.getArticles(cat, searchQuery);
      setArticles(res.articles || []);
    } catch (err) {
      console.error("Error fetching articles:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory, language]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchArticles();
  };

  const handleToggleSave = async (articleId, e) => {
    e.stopPropagation();
    try {
      const res = await api.toggleSaveArticle(articleId);
      setArticles(prev => prev.map(a => a.id === articleId ? { ...a, is_saved: res.is_saved } : a));
      if (activeArticle && activeArticle.id === articleId) {
        setActiveArticle(prev => ({ ...prev, is_saved: res.is_saved }));
      }
    } catch (err) {
      alert("Please log in to save articles to your farm collection.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-100 text-forest-800 text-xs font-bold">
          <BookOpen className="w-3.5 h-3.5 text-forest-800" />
          <span>Verified Agronomic Publications & Package of Practices</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-950">
          {t('knowledgeTitle')}
        </h1>
        <p className="text-sm text-gray-600">
          {t('knowledgeSubtitle')}
        </p>
      </div>

      {/* Search Bar & Categories Horizontal Slider */}
      <div className="space-y-4">
        <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchArticles')}
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none shadow-sm"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all"
          >
            Search
          </button>
        </form>

        {/* Categories Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none justify-start lg:justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-forest-800 text-white shadow-sm font-bold'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : articles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((art) => (
            <div
              key={art.id}
              onClick={() => setActiveArticle(art)}
              className="group p-6 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-forest-200 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-forest-50 text-forest-800 text-[10px] font-bold uppercase tracking-wider">
                    {art.category}
                  </span>
                  <button
                    onClick={(e) => handleToggleSave(art.id, e)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-forest-800 transition-colors"
                    title={art.is_saved ? t('btnSaved') : t('btnSaveArticle')}
                  >
                    {art.is_saved ? (
                      <BookmarkCheck className="w-4 h-4 text-forest-800 fill-forest-800" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <h3 className="text-base font-bold text-gray-900 group-hover:text-forest-800 transition-colors line-clamp-2">
                  {art.title}
                </h3>

                <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">
                  {art.summary || art.content.slice(0, 140) + '...'}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {art.read_time || '4 min read'}
                </span>
                <span className="font-bold text-forest-800 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  Read <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center space-y-3">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-base font-bold text-gray-700">No agricultural articles found</h3>
          <p className="text-xs text-gray-400">Try modifying your search or choosing another category filter.</p>
        </div>
      )}

      {/* Article Detail Reading Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[85vh] overflow-y-auto shadow-2xl p-6 sm:p-10 space-y-6 animate-in zoom-in-95 duration-200">
            
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
              <div>
                <span className="px-3 py-1 rounded-lg bg-forest-100 text-forest-800 text-[10px] font-bold uppercase tracking-wider">
                  {activeArticle.category}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-forest-950 mt-2">
                  {activeArticle.title}
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-2">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-forest-800" />
                    {activeArticle.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {activeArticle.read_time}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setActiveArticle(null)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Article Content */}
            <div className="prose max-w-none text-xs sm:text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
              {activeArticle.content}
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <button
                onClick={(e) => handleToggleSave(activeArticle.id, e)}
                className="px-4 py-2 rounded-xl border border-forest-200 text-forest-900 font-bold text-xs hover:bg-forest-50 transition-colors flex items-center gap-1.5"
              >
                {activeArticle.is_saved ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-forest-800 fill-forest-800" />
                    <span>{t('btnSaved')}</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>{t('btnSaveArticle')}</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setActiveArticle(null)}
                className="px-5 py-2 rounded-xl bg-forest-800 text-white font-bold text-xs hover:bg-forest-900 transition-colors"
              >
                {t('close')}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
