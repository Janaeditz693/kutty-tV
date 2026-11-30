import React from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { optimizeImageUrl } from '../utils/image';

// One watch-history entry: thumbnail, title, episode, progress, play button
const HistoryRow = ({ item }) => {
  const { t } = useTranslation();
  const pct = item.duration > 0 ? Math.min(100, Math.round((item.progress / item.duration) * 100)) : 0;
  const to = item.episodeNumber ? `/watch/${item.showId}/${item.episodeId}` : `/watch/${item.showId}`;
  const sub = item.episodeNumber
    ? `Episode ${item.episodeNumber}${item.episodeTitle ? ` - ${item.episodeTitle}` : ''}`
    : t('common.movie', { defaultValue: 'Movie' });

  return (
    <Link to={to} className="flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-theme-darkCard border border-theme-coffee/8 dark:border-theme-darkBorder shadow-sm">
      <div className="w-14 h-14 rounded-lg overflow-hidden bg-theme-beige dark:bg-theme-darkBg shrink-0">
        {item.showThumbnail && <img src={optimizeImageUrl(item.showThumbnail, 'card')} alt="" className="w-full h-full object-cover" loading="lazy" />}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-bold text-[15px] text-theme-coffee dark:text-theme-darkText truncate">{item.showTitle}</h3>
        <p className="text-xs font-medium text-theme-coffee/55 dark:text-theme-darkText/55 truncate">{sub}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="flex-1 h-1 rounded-full bg-theme-coffee/10 dark:bg-white/15 overflow-hidden">
            <div className="h-full bg-theme-accent" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[10px] font-bold text-theme-coffee/45 dark:text-white/45">{pct}%</span>
        </div>
      </div>
      <span className="w-9 h-9 rounded-full bg-theme-teal text-white flex items-center justify-center shrink-0">
        <Play size={14} className="fill-white ml-0.5" />
      </span>
    </Link>
  );
};

export default HistoryRow;
