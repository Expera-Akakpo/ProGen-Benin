import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { StatusBadge } from '../components/common/StatusBadge';
import { NewsCard } from '../components/news/NewsCard';
import { AttachedMediaSection } from '../components/common/AttachedMediaSection';
import { useData } from '../context/DataContext';
import { resolveAssetUrl } from '../assets/images';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { news } = useData();
  const [copied, setCopied] = useState(false);

  const currentNews = news.find((n) => n.slug === slug);

  if (!currentNews) {
    return (
      <div className="py-20 text-center max-w-[1200px] mx-auto px-4">
        <h1 className="text-2xl font-bold text-[#1B2A5E] mb-3">Actualité non trouvée</h1>
        <p className="text-sm text-[#4A4A4A] mb-6">
          L'article que vous recherchez n'existe pas ou a été déplacé.
        </p>
        <Link
          to="/actualites"
          className="px-5 py-2.5 bg-[#1B2A5E] text-white text-sm font-semibold rounded-[4px]"
        >
          Retour aux actualités
        </Link>
      </div>
    );
  }

  // Similar / other news (excluding current)
  const similarNews = news.filter((n) => n.slug !== slug).slice(0, 3);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const paragraphs = currentNews.content.split('\n\n');

  return (
    <div className="py-8 bg-white min-h-[70vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: 'Actualités', to: '/actualites' },
            { label: currentNews.title },
          ]}
        />

        <article className="mt-4 max-w-[900px] mx-auto">
          {/* Header metadata */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <StatusBadge status={currentNews.status} />
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-600">
              {currentNews.category}
            </span>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <span className="text-xs text-[#4A4A4A]">{currentNews.displayDate}</span>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <span className="text-xs text-[#4A4A4A]">Lecture {currentNews.readingTime}</span>
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1B2A5E] tracking-tight leading-tight mb-6">
            {currentNews.title}
          </h1>

          {/* Excerpt Lead */}
          {currentNews.excerpt && (
            <div className="p-4 sm:p-5 bg-[#F2E3C6]/40 border-l-4 border-[#1B2A5E] rounded-r-xl mb-8 shadow-xs">
              <p className="text-base sm:text-lg text-[#1A1A1A] font-medium leading-relaxed">
                {currentNews.excerpt}
              </p>
            </div>
          )}

          {/* Cover image */}
          <div className="rounded-xl overflow-hidden border border-[#E5E5E5] mb-8 bg-[#F7F7F5] shadow-xs">
            <img
              src={resolveAssetUrl(currentNews.coverImage)}
              alt={currentNews.title}
              className="w-full aspect-16/9 object-cover rounded-xl"
            />
            <div className="px-4 py-2 bg-[#F7F7F5] border-t border-[#E5E5E5] text-xs text-[#4A4A4A] italic">
              Activité de terrain menée par l'ONG ProGen Bénin.
            </div>
          </div>

          {/* Reading Column (approx 720px) */}
          <div className="max-w-[720px] mx-auto text-[#1A1A1A] leading-relaxed space-y-5 text-base sm:text-lg">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}

            {/* Editorial quote block */}
            <blockquote className="my-8 p-5 bg-[#F2E3C6] border-l-4 border-[#1B2A5E] rounded-r-xl italic text-[#1B2A5E] font-medium text-base sm:text-lg shadow-xs">
              « Chaque enfant apprend, chaque jeune innove et chaque femme s'élève. C'est en agissant au plus près des besoins locaux que nous bâtissons une transformation durable. »
            </blockquote>
          </div>

          {/* Médias & Documents joints */}
          <AttachedMediaSection media={currentNews.media} />

          {/* Share Block */}
          <div className="max-w-[720px] mx-auto mt-10 pt-6 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B2A5E]">
              Partager cet article :
            </span>
            <div className="flex items-center gap-4 text-xs font-medium text-[#1B2A5E]">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                Facebook
              </a>
              <span aria-hidden="true" className="text-stone-300">·</span>
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(currentNews.title + ' ' + window.location.href)}`}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                WhatsApp
              </a>
              <span aria-hidden="true" className="text-stone-300">·</span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="hover:underline cursor-pointer"
              >
                {copied ? 'Lien copié !' : 'Copier le lien'}
              </button>
            </div>
          </div>
        </article>

        {/* Similar News Section */}
        {similarNews.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#E5E5E5]">
            <h2 className="text-xl sm:text-2xl font-bold text-[#1B2A5E] mb-6">
              Actualités similaires
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarNews.map((item) => (
                <NewsCard key={item.slug} news={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
