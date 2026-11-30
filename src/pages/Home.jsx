import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Hero from '../components/Hero';
import Carousel from '../components/Carousel';
import CartoonCard from '../components/CartoonCard';
import ContinueWatchingCard from '../components/ContinueWatchingCard';
import { getAllCatalogItems } from '../services/db';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { t } = useTranslation();
  const { continueWatching } = useApp();
  const { currentUser } = useAuth();
    
  const [loading, setLoading] = useState(true);
  const [catalogItems, setCatalogItems] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const itemsResult = await getAllCatalogItems();
        setCatalogItems(itemsResult);
      } catch (err) {
        console.error("Error loading homepage catalogs:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Filter lists for shelves
  const featuredItems = catalogItems.filter(item => item.featured);
  const cartoonShows = catalogItems.filter(item => item.type === 'show');
  const fullMovies = catalogItems.filter(item => item.type === 'movie');
  
  // Trending Items: ratings >= 8.0 or explicit trending property, fallback to top items so it is never empty
  const highRated = catalogItems.filter(item => item.trending || parseFloat(item.rating) >= 8.0);
  const trendingItems = highRated.length > 0 ? highRated : catalogItems.slice(0, 8);

  const heroItems = (featuredItems.length > 0 ? featuredItems : catalogItems).slice(0, 5);
  const name = currentUser?.displayName?.split(' ')[0] || currentUser?.email?.split('@')[0];

  return (
    <div className="flex flex-col w-full pb-12">

      {/* Greeting */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-3">
        <h1 className="text-2xl font-extrabold text-theme-coffee dark:text-theme-darkText">
          {name ? `Hi, ${name}` : t('home.hiThere', { defaultValue: 'Hi there' })}
        </h1>
        <p className="text-sm font-medium text-theme-coffee/60 dark:text-white/60">
          {t('home.letsWatch', { defaultValue: "Let's watch something amazing" })}
        </p>
      </div>

      <h2 className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2 text-lg font-extrabold text-theme-coffee dark:text-theme-darkText">
        {t('home.recommended', { defaultValue: 'Recommended for you' })}
      </h2>
      {loading ? (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8"><div className="aspect-[16/11] sm:aspect-[16/7] rounded-2xl bg-theme-beige dark:bg-theme-darkCard animate-pulse" /></div>
      ) : (
        <Hero items={heroItems} />
      )}

      {/* Grid wrapper for shelves */}
      <div className="flex flex-col gap-1 mt-3">
        
        {/* 4. Continue Watching (Visible when logged in and content has watch progress) */}
        {currentUser && continueWatching && continueWatching.length > 0 && (
          <Carousel title={t('common.continueWatching')} loading={loading} wide>
            {continueWatching.map((record) => (
              <ContinueWatchingCard key={record.showId} record={record} />
            ))}
          </Carousel>
        )}

        {/* 5. Trending Now Shelf */}
        {trendingItems.length > 0 && (
          <Carousel id="row-trending" title={t('home.trending', { defaultValue: 'Trending Now' })} seeAllTo="/trending" loading={loading}>
            {trendingItems.map((item) => (
              <CartoonCard key={item.id} item={item} />
            ))}
          </Carousel>
        )}

        {/* 2. Cartoon Series Catalog */}
        <Carousel title={t('common.shows', { defaultValue: 'TV Shows' })} loading={loading} seeAllTo="/shows">
          {cartoonShows.map((item) => (
            <CartoonCard key={item.id} item={item} />
          ))}
        </Carousel>

        {/* 3. Cartoon Movies & Films */}
        <Carousel title={t('common.movies')} loading={loading} seeAllTo="/movies">
          {fullMovies.map((item) => (
            <CartoonCard key={item.id} item={item} />
          ))}
        </Carousel>

      </div>
    </div>
  );
};

export default Home;
