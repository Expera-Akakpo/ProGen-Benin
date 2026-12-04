import React from 'react';
import { Link } from 'react-router-dom';
import { NewsItem } from '../../data/news';
import { StatusBadge } from '../common/StatusBadge';
import { resolveAssetUrl } from '../../assets/images';

interface NewsCardProps {
  news: NewsItem;
  className?: string;
}

export const NewsCard: React.FC<NewsCardProps> = ({ news, className = '' }) => {
  const coverSrc = resolveAssetUrl(news.coverImage);

  return (
    <article
      className={`group relative bg-white border border-[#E5E5E5] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:border-[#1B2A5E]/40 hover:shadow-md ${className}`}
    >
      <Link
        to={`/actualites/${news.slug}`}
        className="flex flex-col flex-1 rounded-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#1B2A5E]"
        aria-label={`Lire l'article : ${news.title}`}
      >
        {/* Cover Image with rounded top corners */}
        <div className="relative aspect-16/9 w-full bg-[#F2E3C6]/30 overflow-hidden rounded-t-xl border-b border-[#E5E5E5]">
          <img
            src={coverSrc}
            alt={news.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102 rounded-t-xl"
          />
          <div className="absolute top-3 left-3 z-10">
            <StatusBadge status={news.status} />
          </div>
        </div>

        {/* Content - Clean without excerpt description */}
        <div className="p-5 flex flex-col flex-1 justify-between">
          <div>
            {/* Metadata */}
            <div className="flex items-center gap-2 text-xs text-[#4A4A4A] mb-2">
              <span className="font-semibold text-stone-600 uppercase tracking-wider text-[11px]">
                {news.category}
              </span>
              <span aria-hidden="true" className="text-stone-300">·</span>
              <span>{news.displayDate}</span>
              <span aria-hidden="true" className="text-stone-300">·</span>
              <span>{news.readingTime}</span>
            </div>

            {/* Title */}
            <h3 className="text-base sm:text-lg font-bold text-[#1B2A5E] group-hover:text-[#131F45] leading-snug transition-colors line-clamp-2">
              {news.title}
            </h3>
          </div>

          {/* Action indicator */}
          <div className="mt-4 pt-3 border-t border-[#F0F0F0] flex items-center text-sm font-semibold text-[#1B2A5E] group-hover:translate-x-0.5 transition-transform">
            <span>Lire la suite</span>
            <span className="ml-1 text-base leading-none" aria-hidden="true">
              →
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
};
