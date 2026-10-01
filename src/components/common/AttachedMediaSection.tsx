import React, { useState } from 'react';
import {
  FileText,
  FileSpreadsheet,
  Download,
  Film,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { MediaItem } from '../../types/media';

interface AttachedMediaSectionProps {
  media?: MediaItem[];
  title?: string;
}

export const AttachedMediaSection: React.FC<AttachedMediaSectionProps> = ({
  media = [],
  title = 'Médias & Documents associés',
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (!media || media.length === 0) return null;

  // Split into categories
  const images = media.filter((m) => m.type === 'image');
  const videos = media.filter((m) => m.type === 'video');
  const documents = media.filter((m) => m.type === 'document' || m.mediaCategory === 'document');
  const others = media.filter(
    (m) =>
      m.type !== 'image' &&
      m.type !== 'video' &&
      m.type !== 'document' &&
      m.mediaCategory !== 'document'
  );

  const getDocBadge = (filename: string) => {
    const lower = filename.toLowerCase();
    if (lower.endsWith('.pdf')) {
      return {
        label: 'PDF',
        icon: <FileText size={20} />,
        bgColor: 'bg-red-50',
        textColor: 'text-red-700',
        borderColor: 'border-red-200',
      };
    }
    if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
      return {
        label: 'XLSX',
        icon: <FileSpreadsheet size={20} />,
        bgColor: 'bg-emerald-50',
        textColor: 'text-emerald-700',
        borderColor: 'border-emerald-200',
      };
    }
    return {
      label: 'DOC',
      icon: <FileText size={20} />,
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
    };
  };

  const handleDownload = (item: MediaItem) => {
    if (item.url && item.url.startsWith('data:')) {
      const a = document.createElement('a');
      a.href = item.url;
      a.download = item.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else if (item.url && !item.url.startsWith('#')) {
      window.open(item.url, '_blank');
    } else {
      // Mock download notification
      alert(`Téléchargement de « ${item.name} » (${item.formattedSize})`);
    }
  };

  return (
    <section className="my-10 space-y-8">
      {/* ---------------------------------------------------- */}
      {/* 1. GALERIE PHOTOS */}
      {/* ---------------------------------------------------- */}
      {images.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
            <h3 className="text-lg font-bold text-[#1B2A5E]">
              Galerie photographique ({images.length})
            </h3>
            <span className="text-xs text-stone-500">Cliquez pour agrandir</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((img, idx) => (
              <figure
                key={img.id || idx}
                onClick={() => setLightboxIndex(idx)}
                className="group relative cursor-pointer bg-[#F7F7F5] border border-[#E5E5E5] rounded-xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
                  <img
                    src={img.url}
                    alt={img.caption || img.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-[#1B2A5E]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <div className="p-2 rounded-full bg-[#1B2A5E]/80 backdrop-blur-xs flex items-center gap-1.5 text-xs font-semibold">
                      <Maximize2 size={14} />
                      <span>Agrandir</span>
                    </div>
                  </div>
                </div>

                {img.caption && (
                  <figcaption className="p-3 text-xs text-[#1A1A1A] leading-snug bg-white border-t border-[#F0F0F0] line-clamp-2">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 2. VIDÉOS */}
      {/* ---------------------------------------------------- */}
      {videos.length > 0 && (
        <div className="space-y-4">
          <div className="pb-2 border-b border-[#E5E5E5]">
            <h3 className="text-lg font-bold text-[#1B2A5E]">
              Vidéos & Reportages ({videos.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {videos.map((vid, idx) => (
              <div
                key={vid.id || idx}
                className="bg-white border border-[#E5E5E5] rounded-xl overflow-hidden shadow-2xs flex flex-col"
              >
                {vid.url && vid.url.startsWith('data:video') ? (
                  <video
                    controls
                    className="w-full aspect-16/9 bg-black rounded-t-xl"
                    preload="metadata"
                  >
                    <source src={vid.url} type={vid.mimeType || 'video/mp4'} />
                    Votre navigateur ne supporte pas la lecture de cette vidéo.
                  </video>
                ) : (
                  <div className="aspect-16/9 bg-[#1B2A5E]/10 flex flex-col items-center justify-center p-6 text-center border-b border-[#E5E5E5]">
                    <div className="w-14 h-14 rounded-full bg-[#1B2A5E] text-[#F2E3C6] flex items-center justify-center mb-3 shadow-md">
                      <Film size={26} />
                    </div>
                    <span className="text-xs font-bold text-[#1B2A5E] uppercase tracking-wider">
                      Vidéo institutionnelle
                    </span>
                    <span className="text-[11px] text-stone-500 mt-1">{vid.formattedSize}</span>
                  </div>
                )}

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-[#1B2A5E] mb-1">
                      {vid.caption || vid.name}
                    </h4>
                    <p className="text-xs text-stone-500">
                      {vid.name} • {vid.formattedSize}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 3. DOCUMENTS TÉLÉCHARGEABLES */}
      {/* ---------------------------------------------------- */}
      {documents.length > 0 && (
        <div className="space-y-4">
          <div className="pb-2 border-b border-[#E5E5E5]">
            <h3 className="text-lg font-bold text-[#1B2A5E]">
              Documents & Rapports à télécharger ({documents.length})
            </h3>
            <p className="text-xs text-[#4A4A4A] mt-0.5">
              Consultez et téléchargez les guides méthodologiques, fiches techniques et rapports officiels.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {documents.map((doc, idx) => {
              const badge = getDocBadge(doc.name);
              return (
                <div
                  key={doc.id || idx}
                  className="p-4 bg-white border border-[#E5E5E5] rounded-xl hover:border-[#1B2A5E]/40 transition-colors shadow-2xs flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-lg ${badge.bgColor} border ${badge.borderColor} ${badge.textColor} flex flex-col items-center justify-center shrink-0`}
                    >
                      {badge.icon}
                      <span className="text-[9px] font-extrabold tracking-wider">
                        {badge.label}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h4
                        className="text-xs sm:text-sm font-bold text-[#1B2A5E] truncate"
                        title={doc.caption || doc.name}
                      >
                        {doc.caption || doc.name}
                      </h4>
                      <p className="text-xs text-stone-500 truncate mt-0.5">
                        {doc.name} • <span className="font-semibold">{doc.formattedSize}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDownload(doc)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#1B2A5E] bg-[#F2E3C6] hover:bg-[#e6d4b4] rounded-lg transition-colors shrink-0 cursor-pointer"
                    title={`Télécharger ${doc.name}`}
                  >
                    <Download size={14} />
                    <span className="hidden sm:inline">Télécharger</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 4. AUTRES FICHIERS */}
      {/* ---------------------------------------------------- */}
      {others.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-[#1B2A5E]">Autres fichiers joints ({others.length})</h4>
          <div className="space-y-2">
            {others.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-3 bg-[#F7F7F5] border border-[#E5E5E5] rounded-lg flex items-center justify-between text-xs"
              >
                <span className="font-medium text-[#1B2A5E] truncate">{item.name}</span>
                <span className="text-stone-500 ml-2">{item.formattedSize}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* LIGHTBOX MODAL */}
      {/* ---------------------------------------------------- */}
      {lightboxIndex !== null && images[lightboxIndex] && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4">
          {/* Close button */}
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-full bg-black/40 hover:bg-black/70 transition-colors z-10"
            title="Fermer"
          >
            <X size={24} />
          </button>

          {/* Nav prev */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((prev) =>
                  prev !== null ? (prev - 1 + images.length) % images.length : 0
                )
              }
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 text-white/80 hover:text-white rounded-full bg-black/40 hover:bg-black/70 transition-colors z-10"
              title="Précédent"
            >
              <ChevronLeft size={28} />
            </button>
          )}

          {/* Main image container */}
          <div className="max-w-4xl max-h-[80vh] flex flex-col items-center justify-center">
            <img
              src={images[lightboxIndex].url}
              alt={images[lightboxIndex].caption || images[lightboxIndex].name}
              className="max-w-full max-h-[72vh] object-contain rounded-lg shadow-2xl"
            />
            {images[lightboxIndex].caption && (
              <p className="mt-3 text-center text-sm text-stone-200 max-w-xl px-4">
                {images[lightboxIndex].caption}
              </p>
            )}
            <span className="text-xs text-stone-400 mt-1">
              {lightboxIndex + 1} / {images.length}
            </span>
          </div>

          {/* Nav next */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((prev) => (prev !== null ? (prev + 1) % images.length : 0))
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 text-white/80 hover:text-white rounded-full bg-black/40 hover:bg-black/70 transition-colors z-10"
              title="Suivant"
            >
              <ChevronRight size={28} />
            </button>
          )}
        </div>
      )}
    </section>
  );
};
