import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search as SearchIcon, X, HelpCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pastelChip } from '../utils/genre';
import HistoryRow from '../components/HistoryRow';
import { useAuth } from '../context/AuthContext';
import { getAllCatalogItems } from '../services/db';
import CartoonCard from '../components/CartoonCard';
import Skeleton from '../components/Skeleton';

const Search = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([]);

  // Popular quick tags to search
  const quickTags = [
    { label: '90s Kids', query: '90s' },
    { label: 'Comedy', query: 'Comedy' },
    { label: 'Super Heroes', query: 'Super Heroes' },
    { label: 'Sci-Fi', query: 'Sci-Fi' },
    { label: 'Adventure', query: 'Adventure' },
    { label: 'Dr. Hugo', query: 'Hugo' },
    { label: 'Timid', query: 'Timid' }
  ];

  // Fetch catalog items on mount
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        const data = await getAllCatalogItems();
        setItems(data);
      } catch (err) {
        console.error("Error loading search catalog:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  // Sync state with URL parameter changes
  useEffect(() => {
    setSearchQuery(queryParam);
  }, [queryParam]);

  // Execute filtering & build typing suggestions
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredItems([]);
      setSuggestions([]);
      return;
    }

    const q = searchQuery.toLowerCase().trim();
    const tokens = q.split(/\s+/).filter(Boolean);

    // Filter Items with multi-token matching and null-safe properties
    const results = items.filter(item => {
      const title = (item.title || '').toLowerCase();
      const titleTa = (item.titleTa || '').toLowerCase();
      const desc = (item.description || '').toLowerCase();
      const descTa = (item.descriptionTa || '').toLowerCase();
      const year = (item.year || '').toString().toLowerCase();
      const type = (item.type || '').toLowerCase();
      const genres = (item.genres || []).map(g => (g || '').toLowerCase()).join(' ');
      const characters = (item.characters || []).map(c => (c || '').toLowerCase()).join(' ');
      const episodeTitles = (item.episodes || []).map(ep => `${ep.title || ''} ${ep.titleTa || ''}`).join(' ').toLowerCase();

      const combinedText = `${title} ${titleTa} ${desc} ${descTa} ${year} ${type} ${genres} ${characters} ${episodeTitles}`;

      // Every typed word/token must match somewhere in the combined text
      return tokens.every(token => combinedText.includes(token));
    });
    setFilteredItems(results);

    // Build live suggestions
    const sug = [];
    items.forEach(item => {
      if ((item.title || '').toLowerCase().includes(q) && !sug.includes(item.title)) {
        sug.push(item.title);
      }
      item.characters?.forEach(char => {
        if ((char || '').toLowerCase().includes(q) && !sug.includes(char)) {
          sug.push(char);
        }
      });
      item.genres?.forEach(gen => {
        if ((gen || '').toLowerCase().includes(q) && !sug.includes(gen)) {
          sug.push(gen);
        }
      });
    });
    setSuggestions(sug.slice(0, 5));
  }, [searchQuery, items]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ q: searchQuery.trim() });
    }
  };

  const handleSuggestionClick = (sugText) => {
    setSearchQuery(sugText);
    setSearchParams({ q: sugText });
    setSuggestions([]);
  };

  const handleClear = () => {
    setSearchQuery('');
    searchParams.delete('q');
    setSearchParams(searchParams);
  };

  const handleTagClick = (tagQuery) => {
    setSearchQuery(tagQuery);
    setSearchParams({ q: tagQuery });
  };

  const { watchHistory, clearHistory } = useApp();
  const { currentUser } = useAuth();
  const [showAllHistory, setShowAllHistory] = useState(false);
  const allGenres = [...new Set(items.flatMap((i) => i.genres || []))].slice(0, 8);
  const newest = [...items].sort((a, b) => (parseInt(b.year) || 0) - (parseInt(a.year) || 0)).slice(0, 10);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:px-6 min-h-[85vh] flex flex-col gap-5">
      <h1 className="text-2xl font-extrabold tracking-tight text-theme-coffee dark:text-theme-darkText">Search</h1>

      {/* Search input */}
      <div className="relative w-full">
        <form onSubmit={handleSearchSubmit} className="relative z-20">
          <input
            type="text"
            placeholder={t('common.searchPlaceholder', { defaultValue: 'Search movies, shows, characters' })}
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full py-3 pl-11 pr-11 text-sm rounded-xl bg-white dark:bg-theme-darkCard border border-theme-coffee/10 dark:border-theme-darkBorder text-theme-coffee dark:text-theme-darkText placeholder-theme-coffee/40 dark:placeholder-theme-darkText/40 focus:outline-none focus:ring-2 focus:ring-theme-accent/40"
          />
          <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-theme-coffee/40 dark:text-theme-darkText/40" />
          {searchQuery && (
            <button type="button" onClick={handleClear} aria-label="Clear" className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-theme-coffee/50 dark:text-theme-darkText/50 cursor-pointer">
              <X size={16} />
            </button>
          )}
        </form>

        {suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1.5 z-30 rounded-xl bg-white dark:bg-theme-darkCard border border-theme-coffee/10 dark:border-theme-darkBorder shadow-xl overflow-hidden py-1">
            {suggestions.map((sug, idx) => (
              <button key={idx} onClick={() => handleSuggestionClick(sug)} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-theme-coffee dark:text-theme-darkText hover:bg-theme-coffee/5 dark:hover:bg-theme-darkBorder cursor-pointer">
                {sug}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} variant="poster" />)}
        </div>
      ) : searchQuery.trim() ? (
        filteredItems.length > 0 ? (
          <div>
            <p className="text-xs font-bold text-theme-coffee/50 dark:text-theme-darkText/50 mb-3">
              {filteredItems.length} {filteredItems.length > 1 ? 'results' : 'result'}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {filteredItems.map((item) => <CartoonCard key={item.id} item={item} />)}
            </div>
          </div>
        ) : (
          <div className="py-16 text-center">
            <HelpCircle size={40} className="mx-auto text-theme-coffee/30 dark:text-theme-darkText/30 mb-3" />
            <h3 className="text-lg font-bold text-theme-coffee dark:text-theme-darkText">{t('common.noResults')}</h3>
            <p className="text-xs text-theme-coffee/55 dark:text-theme-darkText/45 mt-1">Try a character name, a genre or a year.</p>
          </div>
        )
      ) : (
        <>
          {/* Categories */}
          <section>
            <h2 className="text-lg font-extrabold text-theme-coffee dark:text-theme-darkText mb-3">Categories</h2>
            <div className="flex flex-wrap gap-2">
              {(allGenres.length ? allGenres : quickTags.map((q) => q.query)).map((g) => (
                <button key={g} onClick={() => handleTagClick(g)} className={`px-4 py-1.5 rounded-full text-sm font-semibold cursor-pointer active:scale-95 transition-transform ${pastelChip(g)}`}>
                  {g}
                </button>
              ))}
            </div>
          </section>

          {/* New releases */}
          <section>
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-lg font-extrabold text-theme-coffee dark:text-theme-darkText">New Releases</h2>
              <Link to="/movies" className="text-xs font-semibold text-theme-accent-text">See all</Link>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
              {newest.map((item) => (
                <div key={item.id} className="w-28 sm:w-32 shrink-0"><CartoonCard item={item} /></div>
              ))}
            </div>
          </section>

          {/* Watch history */}
          <section>
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-lg font-extrabold text-theme-coffee dark:text-theme-darkText">Watch History</h2>
              <div className="flex items-center gap-4">
                {watchHistory.length > 0 && (
                  <button onClick={clearHistory} className="text-xs font-semibold text-theme-coffee/50 dark:text-white/50 cursor-pointer">Clear</button>
                )}
                {watchHistory.length > 3 && (
                  <button onClick={() => setShowAllHistory((v) => !v)} className="text-xs font-semibold text-theme-accent-text cursor-pointer">
                    {showAllHistory ? 'Show less' : 'See all'}
                  </button>
                )}
              </div>
            </div>
            {watchHistory.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                {(showAllHistory ? watchHistory : watchHistory.slice(0, 3)).map((h, i) => (
                  <HistoryRow key={`${h.showId}-${h.episodeId || 'm'}-${i}`} item={h} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-theme-coffee/55 dark:text-theme-darkText/50">
                {currentUser ? 'Things you watch will show up here.' : <>Log in to keep a history of what you watch. <Link to="/login" className="font-bold text-theme-accent-text">Login</Link></>}
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default Search;
