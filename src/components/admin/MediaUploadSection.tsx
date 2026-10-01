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
import { storeMediaInDB } from '../../services/mediaStorage';

interface MediaUploadSectionProps {
  media: MediaItem[];
  onChange: (updatedMedia: MediaItem[]) => void;
  onSetAsCover?: (url: string) => void;
}

export const MediaUploadSection: React.FC<MediaUploadSectionProps> = ({
  media,
  onChange,
  onSetAsCover,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const clearMessages = () => {
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const validateFile = (file: File): string | null => {
    // Check file size (50MB)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `Le fichier « ${file.name} » dépasse la taille maximale autorisée de 50 Mo (${formatFileSize(file.size)}).`;
    }

    // Check extension and mime type
    const lowerName = file.name.toLowerCase();
    const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    const hasValidMime = ACCEPTED_MIME_TYPES.includes(file.type);

    if (!hasValidExt && !hasValidMime) {
      return `Le format du fichier « ${file.name} » n'est pas autorisé. Formats acceptés : JPG, PNG, WEBP, MP4, WEBM, PDF, DOC, DOCX, XLSX.`;
    }

    return null;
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

    // Validate all files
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
      setErrorMessage(errors[0]); // show first error
      if (validFiles.length === 0) return;
    }

    // Progress simulation
    setUploadProgress(15);
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev === null) return 30;
        if (prev >= 90) return prev;
        return prev + 25;
      });
    }, 120);

    const newlyAdded: MediaItem[] = [];

    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const mediaType = detectMediaType(file.type, file.name);
      const isFirstImg = media.length === 0 && newlyAdded.length === 0 && mediaType === 'image';
      const category = defaultCategoryForType(mediaType, isFirstImg);

      // Read file as Data URL
      const dataUrl = await readFileAsDataURL(file);

      // Store in IndexedDB for long term browser persistence
      try {
        await storeMediaInDB(id, dataUrl);
      } catch (e) {
        console.warn('Could not store in IndexedDB', e);
      }

      const item: MediaItem = {
        id,
        name: file.name,
        size: file.size,
        formattedSize: formatFileSize(file.size),
        type: mediaType,
        mimeType: file.type || 'application/octet-stream',
        mediaCategory: category,
        caption: '',
        url: dataUrl,
        uploadedAt: new Date().toISOString(),
      };

      newlyAdded.push(item);

      // If user provided onSetAsCover and this is set as main image
      if (isFirstImg && onSetAsCover) {
        onSetAsCover(dataUrl);
      }
    }

    clearInterval(progressInterval);
    setUploadProgress(100);

    setTimeout(() => {
      setUploadProgress(null);
      onChange([...media, ...newlyAdded]);
      setSuccessMessage(
        validFiles.length === 1
          ? `Le fichier « ${validFiles[0].name} » a été ajouté avec succès.`
          : `${validFiles.length} fichiers ajoutés avec succès.`
      );
      setTimeout(() => setSuccessMessage(null), 4000);
    }, 300);

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve(URL.createObjectURL(file));
      reader.readAsDataURL(file);
    });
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

  // Item modifications
  const handleUpdateItem = (id: string, updates: Partial<MediaItem>) => {
    const updated = media.map((item) => {
      if (item.id === id) {
        const newItem = { ...item, ...updates };
        if (updates.mediaCategory === 'principale' && onSetAsCover && newItem.url) {
          onSetAsCover(newItem.url);
        }
        return newItem;
      }
      return item;
    });
    onChange(updated);
  };

  const handleDeleteItem = (id: string, name: string) => {
    onChange(media.filter((item) => item.id !== id));
    setSuccessMessage(`Fichier « ${name} » retiré.`);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const renderIconForType = (item: MediaItem) => {
    if (item.type === 'image') {
      if (item.url && (item.url.startsWith('data:') || item.url.startsWith('http') || item.url.startsWith('/'))) {
        return (
          <img
            src={item.url}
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
            MP4
          </span>
        </div>
      );
    }

    // Document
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
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-[#1B2A5E]">Médias et documents</h4>
          <p className="text-xs text-[#4A4A4A]">
            Joignez des photos, vidéos ou rapports téléchargeables ({media.length}/{MAX_FILES_COUNT}).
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
              Glissez vos fichiers ici ou cliquez pour parcourir
            </p>
            <p className="text-xs text-stone-500 mt-1">
              Formats acceptés : JPG, PNG, WEBP, MP4, WEBM, PDF, DOCX, XLSX — 50 Mo maximum par
              fichier.
            </p>
          </div>
        </div>

        {/* Hidden native input */}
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
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-[#1B2A5E] bg-white border border-[#1B2A5E] hover:bg-[#1B2A5E] hover:text-white rounded-[6px] transition-colors"
        >
          <Plus size={16} />
          <span>Ajouter un fichier</span>
        </button>

        <span className="text-xs text-stone-400">
          {media.length} fichier{media.length > 1 ? 's' : ''} attaché{media.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Progress Bar */}
      {uploadProgress !== null && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-[#1B2A5E] font-medium">
            <span>Traitement des fichiers en cours...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-[#E5E5E5] h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#1B2A5E] h-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Success banner */}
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

      {/* Error banner */}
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
          <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
            {media.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-white border border-[#E5E5E5] rounded-[8px] hover:border-[#1B2A5E]/40 transition-colors shadow-2xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {renderIconForType(item)}
                    <div className="min-w-0">
                      <p
                        className="text-xs sm:text-sm font-bold text-[#1B2A5E] truncate"
                        title={item.name}
                      >
                        {item.name}
                      </p>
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

                  {/* Delete button */}
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id, item.name)}
                    className="p-1.5 text-stone-400 hover:text-rose-600 rounded-[4px] hover:bg-rose-50 transition-colors"
                    title="Supprimer ce fichier"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {/* Controls per file: Caption + Category */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-[#F0F0F0]">
                  <div className="sm:col-span-7">
                    <label className="block text-[11px] font-semibold text-stone-600 mb-0.5">
                      Légende (optionnelle)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex : Remise des kits aux collégiennes"
                      value={item.caption || ''}
                      onChange={(e) => handleUpdateItem(item.id, { caption: e.target.value })}
                      className="w-full bg-[#F7F7F5] border border-[#E5E5E5] rounded-[4px] px-2.5 py-1 text-xs text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                    />
                  </div>

                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-semibold text-stone-600 mb-0.5">
                      Type de média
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
                      <option value="principale">Image principale</option>
                      <option value="galerie">Image de galerie</option>
                      <option value="video">Vidéo</option>
                      <option value="document">Document</option>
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
