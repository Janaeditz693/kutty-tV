import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { optimizeImageUrl } from '../utils/image';
import { formatRuntime } from '../utils/genre';

// One saved title: thumbnail, name, short meta, teal play button
const WatchlistRow = ({ item, isTamil, removable }) => {
  const navigate = useNavigate();
  const { toggleFavorite } = useApp();
  const title = isTamil && item.titleTa ? item.titleTa : item.title;
  const meta = item.type === 'movie'
    ? [item.year, item.duration ? formatRuntime(item.duration) : null]
    : [item.year, item.episodes?.length ? `${item.episodes.length} Episodes` : null];
  const first = item.episodes?.[0]?.id;
  const watch = item.type === 'movie' || !first ? `/watch/${item.id}` : `/watch/${item.id}/${first}`;

  return (
    <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-theme-darkCard border border-theme-coffee/8 dark:border-theme-darkBorder shadow-sm">
      <Link to={`/details/${item.id}`} className="w-14 h-14 rounded-lg overflow-hidden bg-theme-beige dark:bg-theme-darkBg shrink-0">
        <img src={optimizeImageUrl(item.thumbnail, 'card')} alt="" className="w-full h-full object-cover" loading="lazy" />
      </Link>
      <Link to={`/details/${item.id}`} className="min-w-0 flex-1">
        <h3 className="font-bold text-[15px] text-theme-coffee dark:text-theme-darkText truncate">{title}</h3>
        <p className="text-xs font-medium text-theme-coffee/55 dark:text-theme-darkText/55 truncate">{meta.filter(Boolean).join(' - ')}</p>
      </Link>
      {removable && (
        <button onClick={() => toggleFavorite(item)} aria-label="Remove" className="p-2 text-theme-coffee/40 dark:text-white/40 hover:text-red-500 cursor-pointer">
          <Trash2 size={17} />
        </button>
      )}
      <button onClick={() => navigate(watch)} aria-label="Play" className="w-9 h-9 rounded-full bg-theme-teal text-white flex items-center justify-center shrink-0 active:scale-95 cursor-pointer">
        <Play size={14} className="fill-white ml-0.5" />
      </button>
    </div>
  );
};

export default WatchlistRow;
