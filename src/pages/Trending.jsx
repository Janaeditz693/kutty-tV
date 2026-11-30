import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Flame } from 'lucide-react';
import { getAllCatalogItems } from '../services/db';
import { optimizeImageUrl } from '../utils/image';
import CartoonCard from '../components/CartoonCard';
import Carousel from '../components/Carousel';

const Trending = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [tab, setTab] = useState('movie');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllCatalogItems().then(setItems).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const isMovies = tab === 'movie';
  const pool = items.filter((i) => (isMovies ? i.type === 'movie' : i.type !== 'movie'));
  const ranked = [...pool].sort((a, b) => Number(!!b.trending) - Number(!!a.trending) || (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
  const top = ranked[0];
  const isTamil = (i18n.language || 'en').startsWith('ta');
  const topTitle = top ? (isTamil && top.titleTa ? top.titleTa : top.title) : '';

  return (
    <div className="max-w-7xl mx-auto pb-10">
      <div className="px-4 sm:px-6 lg:px-8 pt-5 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-theme-coffee dark:text-theme-darkText">{t('common.trending', { defaultValue: 'Trending' })}</h1>
        <Link to="/search" aria-label="Search" className="p-2 text-theme-coffee dark:text-white"><Search size={22} /></Link>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 mt-3 inline-flex">
        <div className="flex p-1 rounded-full bg-theme-coffee/8 dark:bg-white/10">
          {[{ k: 'movie', l: t('common.movies') }, { k: 'show', l: t('common.shows') }].map((x) => (
            <button
              key={x.k}
              onClick={() => setTab(x.k)}
              className={`px-5 py-1.5 rounded-full text-sm font-bold cursor-pointer transition-colors ${tab === x.k ? 'bg-theme-accent text-theme-onaccent' : 'text-theme-coffee/60 dark:text-white/60'}`}
            >
              {x.l}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="px-4 sm:px-6 lg:px-8 mt-4"><div className="aspect-[16/11] sm:aspect-[16/7] rounded-2xl bg-theme-beige dark:bg-theme-darkCard animate-pulse" /></div>
      ) : top ? (
        <div className="px-4 sm:px-6 lg:px-8 mt-4">
          <div onClick={() => navigate(`/details/${top.id}`)} className="relative overflow-hidden rounded-2xl aspect-[16/11] sm:aspect-auto sm:h-[400px] bg-theme-beige dark:bg-theme-darkCard shadow-md cursor-pointer">
            <img src={optimizeImageUrl(top.thumbnail, 'hero')} alt="" className="sm:hidden absolute inset-0 w-full h-full object-cover object-top" />
            <img src={optimizeImageUrl(top.banner || top.thumbnail, 'hero')} alt="" className="hidden sm:block absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-center sm:text-left">
              <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white leading-none">{topTitle}</h2>
              <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 text-white text-xs font-bold">
                <Flame size={13} className="text-orange-400" />
                #1 {isMovies ? t('common.movies') : t('common.shows')}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <p className="px-4 sm:px-6 lg:px-8 mt-6 text-sm text-theme-coffee/60 dark:text-white/60">Nothing here yet.</p>
      )}

      <div className="mt-4">
        <Carousel
          title={isMovies ? t('trending.popularMovies', { defaultValue: 'Popular Movies' }) : t('trending.popularShows', { defaultValue: 'Popular Shows' })}
          loading={loading}
          seeAllTo={isMovies ? '/movies' : '/shows'}
        >
          {ranked.map((item) => <CartoonCard key={item.id} item={item} />)}
        </Carousel>
      </div>
    </div>
  );
};

export default Trending;
