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
  AlertCircle,
} from 'lucide-react';
import { MediaItem } from '../../types/media';
import { resolveAssetUrl } from '../../assets/images';

interface AttachedMediaSectionProps {
  media?: MediaItem[];
  title?: string;
}

export const AttachedMediaSection: React.FC<AttachedMediaSectionProps> = ({
  media = [],
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [previewDoc, setPreviewDoc] = useState<MediaItem | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  if (!media || media.length === 0) return null;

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
        isPdf: true,
        icon: <FileText size={20} />,
        bgColor: 'bg-red-50',
        textColor: 'text-red-700',
        borderColor: 'border-red-200',
      };
    }
    if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
      return {
        label: 'XLSX',
        isPdf: false,
        icon: <FileSpreadsheet size={20} />,
        bgColor: 'bg-emerald-50',
        textColor: 'text-emerald-700',
        borderColor: 'border-emerald-200',
      };
    }
    return {
      label: 'DOC',
      isPdf: false,
      icon: <FileText size={20} />,
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
    };
  };

  const hasRealUrl = (url?: string): boolean => {
    if (!url) return false;
    return (
      url.startsWith('/api/files/') ||
      url.startsWith('data:') ||
      url.startsWith('http://') ||
      url.startsWith('https://')
    );
  };

  const buildDownloadUrl = (url: string): string => {
    if (url.startsWith('/api/files/')) {
      return url.includes('?') ? `${url}&download=1` : `${url}?download=1`;
    }
    return url;
  };

  return (
    <section className="my-10 space-y-8">
      {noticeMessage && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{noticeMessage}</span>
          </div>
          <button type="button" onClick={() => setNoticeMessage(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* 1. GALERIE PHOTOS */}
      {images.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
            <h3 className="text-lg font-bold text-[#1B2A5E]">
              Galerie photographique ({images.length})
            </h3>
            <span className="text-xs text-stone-500">Cliquez pour agrandir</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((img, idx) => {
              const imgUrl = resolveAssetUrl(img.url);
              return (
                <figure
                  key={img.id || idx}
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative cursor-pointer bg-[#F7F7F5] border border-[#E5E5E5] rounded-xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
                    <img
                      src={imgUrl}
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
              );
            })}
          </div>
        </div>
      )}

      {/* 2. VIDÉOS */}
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
                {hasRealUrl(vid.url) ? (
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

      {/* 3. DOCUMENTS TÉLÉCHARGEABLES (PDF / CAHIER DES CHARGES / RAPPORTS) */}
      {documents.length > 0 && (
        <div className="space-y-4">
          <div className="pb-2 border-b border-[#E5E5E5]">
            <h3 className="text-lg font-bold text-[#1B2A5E]">
              Documents, Cahiers des charges & Rapports ({documents.length})
            </h3>
            <p className="text-xs text-[#4A4A4A] mt-0.5">
              Consultez en ligne ou téléchargez les cahiers des charges, guides méthodologiques et rapports officiels.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {documents.map((doc, idx) => {
              const badge = getDocBadge(doc.name);
              const downloadable = hasRealUrl(doc.url);

              return (
                <div
                  key={doc.id || idx}
                  className="p-4 bg-white border border-[#E5E5E5] rounded-xl hover:border-[#1B2A5E]/40 transition-colors shadow-2xs flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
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

                  <div className="flex items-center gap-1.5 shrink-0">
                    {badge.isPdf && downloadable && (
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#1B2A5E] bg-[#F7F7F5] hover:bg-[#EAEAEA] border border-[#E5E5E5] rounded-lg transition-colors cursor-pointer"
                        title={`Consulter ${doc.name}`}
                      >
                        <Eye size={14} />
                        <span className="hidden md:inline">Lire</span>
                      </button>
                    )}

                    {downloadable ? (
                      <a
                        href={buildDownloadUrl(doc.url)}
                        download={doc.name}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#1B2A5E] bg-[#F2E3C6] hover:bg-[#e6d4b4] rounded-lg transition-colors shrink-0"
                        title={`Télécharger ${doc.name}`}
                      >
                        <Download size={14} />
                        <span className="hidden sm:inline">Télécharger</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setNoticeMessage(
                            `Le document « ${doc.name} » sera bientôt disponible au téléchargement.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-stone-500 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors shrink-0 cursor-pointer"
                      >
                        <Download size={14} />
                        <span className="hidden sm:inline">Télécharger</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. AUTRES FICHIERS */}
      {others.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-[#1B2A5E]">
            Autres fichiers joints ({others.length})
          </h4>
          <div className="space-y-2">
            {others.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-3 bg-[#F7F7F5] border border-[#E5E5E5] rounded-lg flex items-center justify-between text-xs"
              >
                <span className="font-medium text-[#1B2A5E] truncate">{item.name}</span>
                <div className="flex items-center gap-3 shrink-0 ml-2">
                  <span className="text-stone-500">{item.formattedSize}</span>
                  {hasRealUrl(item.url) && (
                    <a
                      href={buildDownloadUrl(item.url)}
                      download={item.name}
                      className="text-[#1B2A5E] font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      <Download size={12} />
                      <span>Télécharger</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LIGHTBOX MODAL (MULTI-IMAGE) */}
      {lightboxIndex !== null && images[lightboxIndex] && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-full bg-black/40 hover:bg-black/70 transition-colors z-10"
            title="Fermer"
          >
            <X size={24} />
          </button>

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

          <div className="max-w-4xl max-h-[80vh] flex flex-col items-center justify-center">
            <img
              src={resolveAssetUrl(images[lightboxIndex].url)}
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

      {/* INLINE PDF VIEWER MODAL */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-5xl w-full h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 bg-[#1B2A5E] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold truncate">
                  {previewDoc.caption || previewDoc.name}
                </h4>
                <p className="text-[11px] text-stone-300 truncate">
                  {previewDoc.name} • {previewDoc.formattedSize}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={buildDownloadUrl(previewDoc.url)}
                  download={previewDoc.name}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#1B2A5E] bg-[#F2E3C6] hover:bg-[#e6d4b4] rounded-md transition-colors"
                >
                  <Download size={14} />
                  <span>Télécharger</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 text-white/80 hover:text-white rounded-md hover:bg-white/10"
                  title="Fermer l'aperçu"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <iframe
              src={previewDoc.url}
              title={previewDoc.name}
              className="w-full flex-1 bg-stone-100 border-0"
            />
          </div>
        </div>
      )}
    </section>
  );
};
