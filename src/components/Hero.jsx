import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { optimizeImageUrl } from '../utils/image';

// Large "recommended" card. Tap the card for details, the round button to play.
const Hero = ({ items = [], badge }) => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  useEffect(() => { setIndex(0); }, [n]);
  useEffect(() => {
    if (n <= 1 || paused) return;
    const id = setInterval(() => setIndex((p) => (p + 1) % n), 6000);
    return () => clearInterval(id);
  }, [n, paused]);

  if (!n) return null;
  const active = index % n;
  const item = items[active];
  const isTamil = (i18n.language || 'en').startsWith('ta');
  const title = isTamil && item.titleTa ? item.titleTa : item.title;
  const firstEp = item.episodes?.[0]?.id;
  const watchPath = item.type === 'movie' || !firstEp ? `/watch/${item.id}` : `/watch/${item.id}/${firstEp}`;

  return (
    <section
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div
        onClick={() => navigate(`/details/${item.id}`)}
        className="relative overflow-hidden rounded-2xl aspect-[16/11] sm:aspect-auto sm:h-[400px] bg-theme-beige dark:bg-theme-darkCard shadow-md cursor-pointer"
      >
        <img src={optimizeImageUrl(item.thumbnail, 'hero')} alt="" className="sm:hidden absolute inset-0 w-full h-full object-cover object-top" />
        <img src={optimizeImageUrl(item.banner || item.thumbnail, 'hero')} alt="" className="hidden sm:block absolute inset-0 w-full h-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-theme-coffee text-xs font-bold">
          <Star size={12} className="fill-theme-sun stroke-none" />
          {badge || item.rating}
        </span>

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end justify-between gap-3">
          <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight leading-none">{title}</h2>
          <button
            onClick={(e) => { e.stopPropagation(); navigate(watchPath); }}
            aria-label="Play"
            className="shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/25 border border-white/60 text-white flex items-center justify-center active:scale-95 transition cursor-pointer"
          >
            <Play size={18} className="fill-white ml-0.5" />
          </button>
        </div>
      </div>

      {n > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${i === active ? 'w-5 bg-theme-accent' : 'w-1.5 bg-theme-coffee/20 dark:bg-white/25'}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default Hero;
