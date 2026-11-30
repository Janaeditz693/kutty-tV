import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bookmark, PlusCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import WatchlistRow from '../components/WatchlistRow';

const Favorites = () => {
  const { t, i18n } = useTranslation();
  const { favorites, toggleFavorite } = useApp();
  const isTamil = (i18n.language || 'en').startsWith('ta');

  const [filter, setFilter] = useState('all');
  const movies = favorites.filter((f) => f.type === 'movie');
  const shows = favorites.filter((f) => f.type !== 'movie');
  const list = filter === 'movies' ? movies : filter === 'shows' ? shows : favorites;
  const chips = [
    { key: 'all', label: `${t('common.all', { defaultValue: 'All' })} (${favorites.length})` },
    { key: 'movies', label: `${t('common.movies')} (${movies.length})` },
    { key: 'shows', label: `${t('common.shows')} (${shows.length})` },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:px-6 min-h-[80vh] flex flex-col gap-5">
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-theme-coffee dark:text-theme-darkText">
        {t('common.watchlist', { defaultValue: 'Watchlist' })}
      </h1>

      <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
        {chips.map((c) => (
          <button
            key={c.key}
            onClick={() => setFilter(c.key)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold border cursor-pointer transition-colors ${
              filter === c.key
                ? 'bg-theme-accent text-theme-onaccent border-transparent'
                : 'border-theme-coffee/10 dark:border-white/10 text-theme-coffee/60 dark:text-white/60'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {list.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {list.map((item) => <WatchlistRow key={item.id} item={item} isTamil={isTamil} removable />)}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-theme-coffee/15 dark:border-white/15 rounded-3xl px-4">
          <div className="p-4 rounded-full bg-theme-accent/20 text-theme-accent-text mb-4">
            <Bookmark size={36} className="stroke-[2]" />
          </div>
          <h3 className="text-xl font-bold text-theme-coffee dark:text-theme-darkText">{t('profile.favoritesEmpty')}</h3>
          <p className="text-xs text-theme-coffee/55 dark:text-theme-darkText/50 mt-1.5 max-w-sm leading-relaxed">
            Tap the heart on any show to keep it here.
          </p>
          <Link to="/" className="mt-6 flex items-center gap-2 px-5 py-2.5 bg-theme-accent hover:bg-theme-accent-light text-theme-onaccent font-bold text-sm rounded-full shadow-md transition-all active:scale-95">
            <PlusCircle size={15} />
            <span>Browse Cartoons</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default Favorites;
