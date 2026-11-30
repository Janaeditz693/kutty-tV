import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { optimizeImageUrl } from '../utils/image';

// Poster with title and rating written on the image
const CartoonCard = ({ item }) => {
  const { t, i18n } = useTranslation();
  const { toggleFavorite, isFavorite } = useApp();

  const isFav = isFavorite(item.id);
  const isTamil = (i18n.language || 'en').startsWith('ta');
  const displayTitle = isTamil && item.titleTa ? item.titleTa : item.title;
  const kind = item.type === 'movie'
    ? t('common.movie', { defaultValue: 'Movie' })
    : (item.episodes?.length ? `${item.episodes.length} ${t('common.epsShort', { defaultValue: 'Eps' })}` : t('common.show', { defaultValue: 'Show' }));

  return (
    <Link to={`/details/${item.id}`} className="block w-full group select-none">
      <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-theme-beige dark:bg-theme-darkCard shadow-sm">
        <img
          src={optimizeImageUrl(item.thumbnail, 'card')}
          alt={displayTitle}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />

        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(item); }}
          aria-label={isFav ? t('common.addedToList') : t('common.addToList')}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/35 text-white cursor-pointer"
        >
          <Heart size={14} className={isFav ? 'fill-red-500 stroke-red-500' : ''} />
        </button>

        <div className="absolute inset-x-0 bottom-0 p-2.5">
          <h3 className="font-extrabold text-[13px] leading-tight text-white uppercase tracking-tight line-clamp-2">{displayTitle}</h3>
          <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-white/85">
            <Star size={11} className="fill-theme-sun stroke-none" />
            {item.rating}
            <span className="text-white/50">·</span>
            <span className="truncate">{kind}</span>
          </p>
        </div>
      </div>
    </Link>
  );
};

export default CartoonCard;
