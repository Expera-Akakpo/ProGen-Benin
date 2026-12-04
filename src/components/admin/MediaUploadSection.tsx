import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Plus,
  Trash2,
  FileText,
  Film,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  X,
  Star,
} from 'lucide-react';
import {
  MediaItem,
  MediaCategory,
  MediaType,
  MAX_FILE_SIZE_BYTES,
  MAX_FILES_COUNT,
  formatFileSize,
  detectMediaType,
  defaultCategoryForType,
  ACCEPTED_MIME_TYPES,
  ACCEPTED_EXTENSIONS,
} from '../../types/media';
import { useAuth } from '../../context/AuthContext';
import { resolveAssetUrl } from '../../assets/images';

interface MediaUploadSectionProps {
  media: MediaItem[];
  onChange: (updatedMedia: MediaItem[], nextCoverUrl?: string) => void;
  onUploadingChange?: (isUploading: boolean) => void;
}

export const MediaUploadSection: React.FC<MediaUploadSectionProps> = ({
  media,
  onChange,
  onUploadingChange,
}) => {
  const { token, logout } = useAuth();
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [currentFileName, setCurrentFileName] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const clearMessages = () => {
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `Le fichier « ${file.name} » dépasse la taille maximale autorisée de 50 Mo (${formatFileSize(file.size)}).`;
    }

    const lowerName = file.name.toLowerCase();
    const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    const hasValidMime = file.type ? ACCEPTED_MIME_TYPES.includes(file.type) : false;

    if (!hasValidExt && !hasValidMime) {
      return `Le format du fichier « ${file.name} » n'est pas autorisé. Formats acceptés : JPG, PNG, WEBP, MP4, WEBM, PDF, DOC, DOCX, XLSX.`;
    }

    return null;
  };

  const uploadSingleFileToServer = (
    file: File,
    fileIndex: number,
    totalFiles: number
  ): Promise<{
    id: string;
    name: string;
    size: number;
    formattedSize: string;
    mimeType: string;
    url: string;
    uploadedAt: string;
  }> => {
    return new Promise((resolve, reject) => {
      if (!token) {
        reject(new Error('Session administrateur expirée. Veuillez vous reconnecter.'));
        return;
      }

      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/upload', true);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name));

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const singlePct = event.loaded / event.total;
          const overallPct = Math.round(((fileIndex + singlePct) / totalFiles) * 100);
          setUploadProgress(Math.min(99, Math.max(5, overallPct)));
        }
      };

      xhr.onload = () => {
        if (xhr.status === 401) {
          logout();
          reject(new Error('Votre session a expiré. Veuillez vous reconnecter.'));
          return;
        }
        if (xhr.status === 413) {
          reject(
            new Error(
              `Le fichier « ${file.name} » dépasse la limite d'envoi autorisée par le serveur.`
            )
          );
          return;
        }
        try {
          const parsed = JSON.parse(xhr.responseText || '{}');
          if (xhr.status >= 200 && xhr.status < 300 && parsed.url) {
            resolve(parsed);
          } else {
            reject(new Error(parsed.error || `Échec de l'envoi de « ${file.name} » (${xhr.status}).`));
          }
        } catch {
          reject(new Error(`Réponse invalide du serveur pour « ${file.name} ».`));
        }
      };

      xhr.onerror = () => {
        reject(new Error(`Erreur réseau lors de l'envoi de « ${file.name} ».`));
      };

      xhr.send(file);
    });
  };

  const handleFiles = async (filesList: FileList | File[]) => {
    clearMessages();
    const incomingFiles = Array.from(filesList);
    if (incomingFiles.length === 0) return;

    if (media.length + incomingFiles.length > MAX_FILES_COUNT) {
      setErrorMessage(
        `Limite atteinte : vous ne pouvez pas ajouter plus de ${MAX_FILES_COUNT} fichiers par élément (${media.length} actuellement).`
      );
      return;
    }

    const errors: string[] = [];
    const validFiles: File[] = [];

    for (const f of incomingFiles) {
      const err = validateFile(f);
      if (err) {
        errors.push(err);
      } else {
        validFiles.push(f);
      }
    }

    if (errors.length > 0) {
      setErrorMessage(errors[0]);
      if (validFiles.length === 0) return;
    }

    onUploadingChange?.(true);
    setUploadProgress(5);

    const hasExistingCoverImage = media.some(
      (m) => m.type === 'image' && m.mediaCategory === 'principale'
    );

    const newlyAdded: MediaItem[] = [];
    let assignedNewCoverUrl: string | undefined = undefined;
    let firstUploadError: string | null = null;

    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      setCurrentFileName(file.name);

      try {
        const uploaded = await uploadSingleFileToServer(file, i, validFiles.length);
        const mediaType = detectMediaType(uploaded.mimeType || file.type, file.name);
        const shouldBeMainCover =
          mediaType === 'image' && !hasExistingCoverImage && !assignedNewCoverUrl;
        const category = defaultCategoryForType(mediaType, shouldBeMainCover);

        if (shouldBeMainCover) {
          assignedNewCoverUrl = uploaded.url;
        }

        newlyAdded.push({
          id: uploaded.id,
          name: file.name,
          size: uploaded.size || file.size,
          formattedSize: uploaded.formattedSize || formatFileSize(file.size),
          type: mediaType,
          mimeType: uploaded.mimeType || file.type || 'application/octet-stream',
          mediaCategory: category,
          caption: '',
          url: uploaded.url,
          uploadedAt: uploaded.uploadedAt || new Date().toISOString(),
        });
      } catch (err: any) {
        if (!firstUploadError) {
          firstUploadError = err.message || `Erreur lors de l'envoi de « ${file.name} ».`;
        }
      }
    }

    setUploadProgress(null);
    setCurrentFileName('');
    onUploadingChange?.(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (firstUploadError) {
      setErrorMessage(firstUploadError);
    }

    if (newlyAdded.length > 0) {
      const updatedList = [...media, ...newlyAdded];
      onChange(updatedList, assignedNewCoverUrl);
      setSuccessMessage(
        newlyAdded.length === 1
          ? `Le fichier « ${newlyAdded[0].name} » a été téléversé dans Neon DB.`
          : `${newlyAdded.length} fichiers téléversés avec succès dans Neon DB.`
      );
      setTimeout(() => setSuccessMessage(null), 4000);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  // Update item caption or category (keeps only one 'principale' image & syncs cover atomically)
  const handleUpdateItem = (id: string, updates: Partial<MediaItem>) => {
    let nextCoverUrl: string | undefined = undefined;
    const isPromotingToCover = updates.mediaCategory === 'principale';

    const updated = media.map((item) => {
      if (item.id === id) {
        const newItem = { ...item, ...updates };
        if (isPromotingToCover && newItem.url) {
          nextCoverUrl = newItem.url;
        }
        return newItem;
      }
      if (isPromotingToCover && item.mediaCategory === 'principale') {
        return { ...item, mediaCategory: 'galerie' as MediaCategory };
      }
      return item;
    });

    onChange(updated, nextCoverUrl);
  };

  const handleSetAsCover = (item: MediaItem) => {
    if (item.type !== 'image' || !item.url) return;
    handleUpdateItem(item.id, { mediaCategory: 'principale' });
  };

  const handleDeleteItem = (id: string, name: string) => {
    const target = media.find((m) => m.id === id);
    const remaining = media.filter((item) => item.id !== id);

    let nextCoverUrl: string | undefined = undefined;
    if (target?.mediaCategory === 'principale') {
      const nextImgIdx = remaining.findIndex((m) => m.type === 'image' && m.url);
      if (nextImgIdx >= 0) {
        remaining[nextImgIdx] = {
          ...remaining[nextImgIdx],
          mediaCategory: 'principale',
        };
        nextCoverUrl = remaining[nextImgIdx].url;
      } else {
        nextCoverUrl = '';
      }
    }

    onChange(remaining, nextCoverUrl);
    setSuccessMessage(`Fichier « ${name} » retiré.`);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const renderIconForType = (item: MediaItem) => {
    if (item.type === 'image') {
      const resolvedUrl = resolveAssetUrl(item.url, false);
      if (resolvedUrl) {
        return (
          <img
            src={resolvedUrl}
            alt={item.name}
            className="w-12 h-12 rounded-[6px] object-cover border border-[#E5E5E5] shrink-0"
          />
        );
      }
      return (
        <div className="w-12 h-12 rounded-[6px] bg-stone-100 border border-[#E5E5E5] flex items-center justify-center text-[#1B2A5E] shrink-0">
          <ImageIcon size={22} />
        </div>
      );
    }

    if (item.type === 'video') {
      return (
        <div className="w-12 h-12 rounded-[6px] bg-[#1B2A5E]/10 border border-[#1B2A5E]/20 flex items-center justify-center text-[#1B2A5E] shrink-0 relative">
          <Film size={22} />
          <span className="absolute bottom-1 right-1 text-[9px] font-bold bg-[#1B2A5E] text-white px-1 rounded-xs">
            VID
          </span>
        </div>
      );
    }

    const lowerName = item.name.toLowerCase();
    if (lowerName.endsWith('.pdf')) {
      return (
        <div className="w-12 h-12 rounded-[6px] bg-red-50 border border-red-200 flex flex-col items-center justify-center text-red-600 shrink-0">
          <FileText size={20} />
          <span className="text-[9px] font-extrabold tracking-wider">PDF</span>
        </div>
      );
    }

    if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
      return (
        <div className="w-12 h-12 rounded-[6px] bg-emerald-50 border border-emerald-200 flex flex-col items-center justify-center text-emerald-700 shrink-0">
          <FileSpreadsheet size={20} />
          <span className="text-[9px] font-extrabold tracking-wider">XLSX</span>
        </div>
      );
    }

    return (
      <div className="w-12 h-12 rounded-[6px] bg-blue-50 border border-blue-200 flex flex-col items-center justify-center text-blue-700 shrink-0">
        <FileText size={20} />
        <span className="text-[9px] font-extrabold tracking-wider">DOC</span>
      </div>
    );
  };

  const getTypeText = (type: MediaType) => {
    switch (type) {
      case 'image':
        return 'Image';
      case 'video':
        return 'Vidéo';
      case 'document':
        return 'Document';
      default:
        return 'Fichier';
    }
  };

  return (
    <div className="pt-4 border-t border-[#E5E5E5] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-[#1B2A5E]">Médias et documents (multi-fichiers)</h4>
          <p className="text-xs text-[#4A4A4A]">
            Ajoutez plusieurs photos, des vidéos ou des PDF (ex : cahier des charges, rapports) — {media.length}/{MAX_FILES_COUNT}.
          </p>
        </div>
        <span className="text-xs font-mono text-stone-500 bg-stone-100 px-2 py-0.5 rounded-[4px]">
          Max 50 Mo / fichier
        </span>
      </div>

      {/* Upload zone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-[#1B2A5E] bg-[#F2E3C6]/30'
            : 'border-[#F2E3C6] bg-[#F7F7F5] hover:border-[#1B2A5E]/60 hover:bg-[#F2E3C6]/15'
        }`}
      >
        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-[#1B2A5E]/10 flex items-center justify-center text-[#1B2A5E]">
            <UploadCloud size={22} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#1B2A5E]">
              Glissez vos images ou PDF ici, ou cliquez pour parcourir
            </p>
            <p className="text-xs text-stone-500 mt-1">
              Sélection multiple autorisée : JPG, PNG, WEBP, PDF (cahier des charges, rapport), MP4, WEBM, DOCX, XLSX.
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,.pdf,.doc,.docx,.xlsx,image/jpeg,image/png,image/webp,video/mp4,video/webm,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={(e) => {
            if (e.target.files) handleFiles(e.target.files);
          }}
          className="hidden"
        />
      </div>

      {/* Secondary Button */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadProgress !== null}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-[#1B2A5E] bg-white border border-[#1B2A5E] hover:bg-[#1B2A5E] hover:text-white rounded-[6px] transition-colors disabled:opacity-50"
        >
          <Plus size={16} />
          <span>Ajouter des images / PDF</span>
        </button>

        <span className="text-xs text-stone-400">
          {media.length} fichier{media.length > 1 ? 's' : ''} attaché{media.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Real Upload Progress Bar */}
      {uploadProgress !== null && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-[#1B2A5E] font-medium">
            <span className="truncate pr-2">
              Téléversement en cours{currentFileName ? ` : ${currentFileName}` : '...'}
            </span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-[#E5E5E5] h-2 rounded-full overflow-hidden">
            <div
              className="bg-[#1B2A5E] h-full transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-[6px] text-xs text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-700 hover:text-emerald-900"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-[6px] text-xs text-rose-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-rose-700 hover:text-rose-900"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Files List */}
      {media.length > 0 && (
        <div className="space-y-3 pt-2">
          <h5 className="text-xs font-bold text-[#1B2A5E] uppercase tracking-wider">
            Fichiers associés ({media.length})
          </h5>
          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {media.map((item) => (
              <div
                key={item.id}
                className={`p-3 bg-white border rounded-[8px] transition-colors shadow-2xs space-y-2.5 ${
                  item.mediaCategory === 'principale'
                    ? 'border-[#1B2A5E] ring-1 ring-[#1B2A5E]/20'
                    : 'border-[#E5E5E5] hover:border-[#1B2A5E]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {renderIconForType(item)}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p
                          className="text-xs sm:text-sm font-bold text-[#1B2A5E] truncate max-w-[260px]"
                          title={item.name}
                        >
                          {item.name}
                        </p>
                        {item.mediaCategory === 'principale' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-[#F2E3C6] text-[#1B2A5E] rounded-[4px]">
                            <Star size={10} className="fill-[#1B2A5E]" />
                            Couverture principale
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-stone-500 mt-0.5">
                        <span className="font-semibold text-stone-600">
                          {getTypeText(item.type)}
                        </span>
                        <span>•</span>
                        <span>{item.formattedSize}</span>
                        {item.uploadedAt && (
                          <>
                            <span>•</span>
                            <span className="text-[10px]">
                              {new Date(item.uploadedAt).toLocaleDateString('fr-FR')}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {item.type === 'image' && item.mediaCategory !== 'principale' && (
                      <button
                        type="button"
                        onClick={() => handleSetAsCover(item)}
                        className="px-2 py-1 text-[11px] font-semibold text-[#1B2A5E] bg-[#F2E3C6]/70 hover:bg-[#F2E3C6] rounded-[4px] transition-colors"
                        title="Utiliser cette photo comme image principale sur la carte et l'en-tête"
                      >
                        Définir couverture
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id, item.name)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 rounded-[4px] hover:bg-rose-50 transition-colors"
                      title="Supprimer ce fichier"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-[#F0F0F0]">
                  <div className="sm:col-span-7">
                    <label className="block text-[11px] font-semibold text-stone-600 mb-0.5">
                      Titre / Légende (optionnel)
                    </label>
                    <input
                      type="text"
                      placeholder={
                        item.type === 'document'
                          ? 'Ex : Cahier des charges du projet'
                          : 'Ex : Remise des kits aux collégiennes'
                      }
                      value={item.caption || ''}
                      onChange={(e) => handleUpdateItem(item.id, { caption: e.target.value })}
                      className="w-full bg-[#F7F7F5] border border-[#E5E5E5] rounded-[4px] px-2.5 py-1 text-xs text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                    />
                  </div>

                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-semibold text-stone-600 mb-0.5">
                      Rôle du fichier
                    </label>
                    <select
                      value={item.mediaCategory}
                      onChange={(e) =>
                        handleUpdateItem(item.id, {
                          mediaCategory: e.target.value as MediaCategory,
                        })
                      }
                      className="w-full bg-[#F7F7F5] border border-[#E5E5E5] rounded-[4px] px-2 py-1 text-xs text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                    >
                      {item.type === 'image' && (
                        <option value="principale">Image principale (couverture)</option>
                      )}
                      {item.type === 'image' && (
                        <option value="galerie">Image de galerie</option>
                      )}
                      {item.type === 'video' && <option value="video">Vidéo</option>}
                      <option value="document">Document (Cahier des charges / PDF)</option>
                      <option value="autre">Autre</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
