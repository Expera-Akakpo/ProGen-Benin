import React, { useState, useMemo } from 'react';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SectionTitle } from '../components/common/SectionTitle';
import { FilterBar, FilterOption } from '../components/common/FilterBar';
import { NewsCard } from '../components/news/NewsCard';
import { useData } from '../context/DataContext';

export const NewsPage: React.FC = () => {
  const { news } = useData();
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const filterOptions: FilterOption[] = useMemo(() => [
    { id: 'all', label: 'Toutes', count: news.length },
    { id: 'en-cours', label: 'En cours', count: news.filter((n) => n.status === 'en-cours').length },
    { id: 'termine', label: 'Terminées', count: news.filter((n) => n.status === 'termine').length },
    { id: 'a-venir', label: 'À venir', count: news.filter((n) => n.status === 'a-venir').length },
    { id: 'Terrain', label: 'Terrain', count: news.filter((n) => n.category === 'Terrain').length },
    { id: 'Communiqué', label: 'Communiqués', count: news.filter((n) => n.category === 'Communiqué').length },
  ], [news]);

  const filteredNews = useMemo(() => {
    if (activeFilter === 'all') return news;
    if (['en-cours', 'termine', 'a-venir'].includes(activeFilter)) {
      return news.filter((item) => item.status === activeFilter);
    }
    return news.filter((item) => item.category === activeFilter);
  }, [news, activeFilter]);

  return (
    <div className="py-8 bg-white min-h-[70vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Actualités' }]} />

        <div className="mt-4 mb-8">
          <SectionTitle
            kicker="Vie associative & interventions"
            title="Actualités de ProGen Bénin"
            description="Suivez nos activités sur le terrain, nos communiqués officiels, nos témoignages et les avancées de nos programmes éducatifs."
          />
          {/* Filter Bar */}
          <div className="mt-6">
            <FilterBar
              options={filterOptions}
              activeId={activeFilter}
              onChange={setActiveFilter}
              ariaLabel="Filtrer les actualités par statut ou catégorie"
            />
          </div>
        </div>

        {/* News Grid */}
        {filteredNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNews.map((n) => (
              <NewsCard key={n.slug} news={n} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center bg-[#F7F7F5] border border-[#E5E5E5] rounded-[6px]">
            <p className="text-[#4A4A4A] text-sm">
              Aucune actualité ne correspond au filtre sélectionné.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="mt-3 text-xs font-semibold text-[#1B2A5E] underline"
            >
              Afficher toutes les actualités
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
