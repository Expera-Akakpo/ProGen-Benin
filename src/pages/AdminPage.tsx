import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Edit,
  ExternalLink,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  X,
  Shield,
  Layers,
  Newspaper,
  Handshake,
  Paperclip,
  Database,
  RefreshCw,
  Heart,
  Mail,
  Lock,
  LogOut,
  Eye,
  EyeOff,
  Image as ImageIcon,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Project, ProjectStatus } from '../data/projects';
import { NewsItem, NewsStatus } from '../data/news';
import { PartnerItem } from '../data/partners';
import { StatusBadge } from '../components/common/StatusBadge';
import { resolveAssetUrl } from '../assets/images';
import { MediaUploadSection } from '../components/admin/MediaUploadSection';

interface ConfirmDialogState {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => Promise<void> | void;
}

export const AdminPage: React.FC = () => {
  const {
    token,
    adminUser,
    isAuthenticated,
    login,
    logout,
  } = useAuth();

  const {
    projects,
    news,
    partners,
    dbStatus,
    isSyncing,
    addProject,
    updateProject,
    deleteProject,
    addNews,
    updateNews,
    deleteNews,
    addPartner,
    updatePartner,
    deletePartner,
    refreshFromDatabase,
    resetToDefaults,
  } = useData();

  // Auth form states
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Console states
  const [activeTab, setActiveTab] = useState<'projects' | 'news' | 'partners' | 'donations' | 'contacts'>('projects');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [donationsList, setDonationsList] = useState<any[]>([]);
  const [contactsList, setContactsList] = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);

  // Modals state
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isProjectNew, setIsProjectNew] = useState(false);
  const [isSavingProject, setIsSavingProject] = useState(false);
  const [isUploadingProjectMedia, setIsUploadingProjectMedia] = useState(false);
  const [projectFormError, setProjectFormError] = useState<string | null>(null);

  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [isNewsNew, setIsNewsNew] = useState(false);
  const [isSavingNews, setIsSavingNews] = useState(false);
  const [isUploadingNewsMedia, setIsUploadingNewsMedia] = useState(false);
  const [newsFormError, setNewsFormError] = useState<string | null>(null);

  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<PartnerItem | null>(null);
  const [isPartnerNew, setIsPartnerNew] = useState(false);
  const [isSavingPartner, setIsSavingPartner] = useState(false);
  const [partnerFormError, setPartnerFormError] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setErrorBanner(null);
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  const showError = (msg: string) => {
    setFeedbackMessage(null);
    setErrorBanner(msg);
  };

  // ----------------------------------------------------
  // Auth handlers
  // ----------------------------------------------------
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      await login(authEmail, authPassword);
      setAuthPassword('');
    } catch (err: any) {
      setAuthError(err.message || 'Échec de la connexion.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // Protected Lists Fetching
  // ----------------------------------------------------
  const fetchDonations = async () => {
    if (!token) return;
    setLoadingList(true);
    try {
      const res = await fetch('/api/donations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        logout();
        return;
      }
      if (res.ok) setDonationsList(await res.json());
    } catch {
      showError('Impossible de charger la liste des dons.');
    } finally {
      setLoadingList(false);
    }
  };

  const fetchContacts = async () => {
    if (!token) return;
    setLoadingList(true);
    try {
      const res = await fetch('/api/contact', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        logout();
        return;
      }
      if (res.ok) setContactsList(await res.json());
    } catch {
      showError('Impossible de charger les messages de contact.');
    } finally {
      setLoadingList(false);
    }
  };

  // ----------------------------------------------------
  // Project Form Handling
  // ----------------------------------------------------
  const handleOpenProjectModal = (proj?: Project) => {
    setProjectFormError(null);
    if (proj) {
      setIsProjectNew(false);
      setEditingProject({
        ...proj,
        media: proj.media ? [...proj.media] : [],
      });
    } else {
      setIsProjectNew(true);
      setEditingProject({
        slug: 'nouveau-projet-' + Date.now().toString().slice(-4),
        title: '',
        summary: '',
        description: '',
        objectives: [''],
        results: [''],
        zones: ['Atlantique'],
        beneficiaries: 'Élèves et jeunes en milieu rural',
        partners: ['Comité de parents'],
        status: 'en-cours',
        category: 'education',
        categoryLabel: 'Éducation & Appui',
        date: new Date().toISOString().slice(0, 10),
        displayDate: 'En cours',
        coverImage: '',
        media: [],
      });
    }
    setProjectModalOpen(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.title.trim() || isUploadingProjectMedia) return;

    setProjectFormError(null);
    setIsSavingProject(true);
    try {
      if (isProjectNew) {
        await addProject(editingProject);
        showFeedback(`Nouveau projet « ${editingProject.title} » enregistré dans Neon DB.`);
      } else {
        await updateProject(editingProject.slug, editingProject);
        showFeedback(`Projet « ${editingProject.title} » mis à jour avec succès.`);
      }
      setProjectModalOpen(false);
      setEditingProject(null);
    } catch (err: any) {
      setProjectFormError(err.message || "Erreur lors de l'enregistrement du projet.");
    } finally {
      setIsSavingProject(false);
    }
  };

  const handleDeleteProject = (slug: string, title: string) => {
    setConfirmDialog({
      title: 'Supprimer le projet',
      message: `Confirmez-vous la suppression définitive du projet « ${title} » ?`,
      confirmLabel: 'Supprimer',
      onConfirm: async () => {
        try {
          await deleteProject(slug);
          showFeedback(`Projet « ${title} » supprimé.`);
        } catch (err: any) {
          showError(err.message || 'Erreur lors de la suppression.');
        }
      },
    });
  };

  // ----------------------------------------------------
  // News Form Handling
  // ----------------------------------------------------
  const handleOpenNewsModal = (item?: NewsItem) => {
    setNewsFormError(null);
    if (item) {
      setIsNewsNew(false);
      setEditingNews({
        ...item,
        media: item.media ? [...item.media] : [],
      });
    } else {
      setIsNewsNew(true);
      setEditingNews({
        slug: 'actualite-' + Date.now().toString().slice(-4),
        title: '',
        excerpt: '',
        content: '',
        date: new Date().toISOString().slice(0, 10),
        displayDate: new Date().toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        category: 'Terrain',
        status: 'en-cours',
        coverImage: '',
        readingTime: '3 min',
        media: [],
      });
    }
    setNewsModalOpen(true);
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNews || !editingNews.title.trim() || isUploadingNewsMedia) return;

    setNewsFormError(null);
    setIsSavingNews(true);
    try {
      if (isNewsNew) {
        await addNews(editingNews);
        showFeedback(`Nouvelle actualité « ${editingNews.title} » publiée dans Neon DB.`);
      } else {
        await updateNews(editingNews.slug, editingNews);
        showFeedback(`Actualité « ${editingNews.title} » mise à jour avec succès.`);
      }
      setNewsModalOpen(false);
      setEditingNews(null);
    } catch (err: any) {
      setNewsFormError(err.message || "Erreur lors de l'enregistrement de l'actualité.");
    } finally {
      setIsSavingNews(false);
    }
  };

  const handleDeleteNews = (slug: string, title: string) => {
    setConfirmDialog({
      title: "Supprimer l'actualité",
      message: `Confirmez-vous la suppression de l'actualité « ${title} » ?`,
      confirmLabel: 'Supprimer',
      onConfirm: async () => {
        try {
          await deleteNews(slug);
          showFeedback(`Actualité « ${title} » supprimée.`);
        } catch (err: any) {
          showError(err.message || 'Erreur lors de la suppression.');
        }
      },
    });
  };

  // ----------------------------------------------------
  // Partner Form Handling
  // ----------------------------------------------------
  const handleOpenPartnerModal = (item?: PartnerItem) => {
    setPartnerFormError(null);
    if (item) {
      setIsPartnerNew(false);
      setEditingPartner(item);
    } else {
      setIsPartnerNew(true);
      setEditingPartner({
        id: 'partenaire-' + Date.now().toString().slice(-4),
        name: '',
        acronym: '',
        category: 'Technique',
        location: 'Bénin',
        description: '',
        websiteUrl: 'https://',
      });
    }
    setPartnerModalOpen(true);
  };

  const handleSavePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPartner || !editingPartner.name.trim()) return;

    setPartnerFormError(null);
    setIsSavingPartner(true);
    try {
      if (isPartnerNew) {
        await addPartner(editingPartner);
        showFeedback(`Partenaire « ${editingPartner.name} » ajouté avec succès.`);
      } else {
        await updatePartner(editingPartner.id, editingPartner);
        showFeedback(`Partenaire « ${editingPartner.name} » mis à jour.`);
      }
      setPartnerModalOpen(false);
      setEditingPartner(null);
    } catch (err: any) {
      setPartnerFormError(err.message || "Erreur lors de l'enregistrement du partenaire.");
    } finally {
      setIsSavingPartner(false);
    }
  };

  const handleDeletePartner = (id: string, name: string) => {
    setConfirmDialog({
      title: 'Supprimer le partenaire',
      message: `Confirmez-vous la suppression du partenaire « ${name} » ?`,
      confirmLabel: 'Supprimer',
      onConfirm: async () => {
        try {
          await deletePartner(id);
          showFeedback(`Partenaire « ${name} » retiré.`);
        } catch (err: any) {
          showError(err.message || 'Erreur lors de la suppression.');
        }
      },
    });
  };

  const handleResetData = () => {
    setConfirmDialog({
      title: 'Réinitialiser le cache local',
      message:
        'Voulez-vous vider le cache local et recharger les données depuis la base Neon PostgreSQL ?',
      confirmLabel: 'Réinitialiser',
      onConfirm: async () => {
        resetToDefaults();
        await refreshFromDatabase();
        showFeedback('Cache local réinitialisé et synchronisé.');
      },
    });
  };

  // =========================================================================
  // AUTHENTICATION GATE (Always shown when unauthenticated on /admin)
  // =========================================================================
  if (!isAuthenticated) {
    return (
      <div className="py-12 sm:py-16 bg-[#F7F7F5] min-h-[82vh] flex items-center justify-center px-4">
        <div className="bg-white border border-[#E5E5E5] rounded-xl max-w-md w-full p-7 sm:p-8 shadow-sm">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-full bg-[#1B2A5E] text-[#F2E3C6] flex items-center justify-center mb-4 shadow-xs">
              <Lock size={24} />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#1B2A5E] bg-[#F2E3C6] px-2.5 py-0.5 rounded-[4px] mb-2">
              ONG ProGen Bénin
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1B2A5E]">
              Connexion Administrateur
            </h1>
            <p className="text-xs sm:text-sm text-[#4A4A4A] mt-1.5 leading-relaxed">
              Veuillez saisir votre email et votre mot de passe pour accéder à la console de gestion.
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-[6px] text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                Adresse email *
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="admin@progenbenin.org"
                className="w-full bg-white border border-[#E5E5E5] rounded-[6px] px-3 py-2.5 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                Mot de passe *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-white border border-[#E5E5E5] rounded-[6px] pl-3 pr-10 py-2.5 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#1B2A5E]"
                  aria-label="Afficher ou masquer le mot de passe"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-2.5 bg-[#1B2A5E] hover:bg-[#131F45] text-white font-bold text-sm rounded-[6px] transition-colors disabled:opacity-50"
            >
              {authSubmitting ? 'Vérification...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E5E5E5] text-center">
            <Link to="/" className="text-xs font-semibold text-[#1B2A5E] hover:underline">
              ← Retourner sur le site public
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED ADMIN CONSOLE
  // =========================================================================
  return (
    <div className="py-8 bg-[#F7F7F5] min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Console */}
        <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-6 mb-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#1B2A5E] uppercase tracking-wider mb-1">
              <Shield size={16} />
              <span>Console d'administration officielle</span>
              {adminUser && (
                <span className="ml-1 px-2 py-0.5 text-[10px] font-semibold bg-[#F2E3C6] text-[#1B2A5E] rounded-[3px] normal-case tracking-normal">
                  {adminUser.email}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-[#1B2A5E]">
              Gestion des contenus — ProGen Bénin
            </h1>
            <p className="text-xs text-[#4A4A4A] mt-0.5">
              Ajoutez, modifiez ou supprimez des projets, des actualités, des images et des cahiers des charges PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetData}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-600 bg-[#F7F7F5] hover:bg-[#EAEAEA] border border-[#E5E5E5] rounded-[4px] transition-colors"
              title="Vider le cache local et recharger depuis Neon DB"
            >
              <RotateCcw size={14} />
              <span>Actualiser le cache</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors"
            >
              <ExternalLink size={14} />
              <span>Voir le site</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-[4px] transition-colors"
            >
              <LogOut size={14} />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Feedback / Error Alerts */}
        {feedbackMessage && (
          <div className="mb-6 p-4 bg-[#E7F3EC] border border-[#2E7D5B]/30 rounded-[4px] flex items-center gap-3 text-xs sm:text-sm text-[#2E7D5B] font-medium">
            <CheckCircle2 size={18} />
            <span>{feedbackMessage}</span>
          </div>
        )}

        {errorBanner && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-[4px] flex items-center justify-between gap-3 text-xs sm:text-sm text-rose-800 font-medium">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} className="text-rose-600 shrink-0" />
              <span>{errorBanner}</span>
            </div>
            <button type="button" onClick={() => setErrorBanner(null)}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* Neon Database Status Banner */}
        <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-4 mb-6 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                {dbStatus.connected ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </>
                ) : (
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                )}
              </span>
              <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-[#1B2A5E]">
                <Database size={16} className="text-[#1B2A5E]" />
                <span>
                  {dbStatus.connected ? 'Base Neon PostgreSQL connectée' : 'Connexion Neon en cours...'}
                </span>
              </div>
            </div>

            {dbStatus.connected && (
              <span className="text-[11px] font-mono text-stone-500 bg-[#F7F7F5] px-2 py-0.5 rounded-[4px] border border-[#E5E5E5]">
                {dbStatus.database || 'neondb'} {dbStatus.latencyMs ? `(${dbStatus.latencyMs} ms)` : ''}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => refreshFromDatabase()}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B2A5E] bg-[#F2E3C6] hover:bg-[#e6d4b4] rounded-[4px] transition-colors disabled:opacity-50"
          >
            <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
            <span>{isSyncing ? 'Synchronisation...' : 'Synchroniser avec Neon'}</span>
          </button>
        </div>

        {/* Counter KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-[#4A4A4A] block">Total Projets</span>
              <strong className="text-2xl font-bold text-[#1B2A5E]">{projects.length}</strong>
            </div>
            <div className="p-2.5 rounded-full bg-[#F2E3C6]/60 text-[#1B2A5E]">
              <Layers size={20} />
            </div>
          </div>

          <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-[#4A4A4A] block">Total Actualités</span>
              <strong className="text-2xl font-bold text-[#1B2A5E]">{news.length}</strong>
            </div>
            <div className="p-2.5 rounded-full bg-[#E8F0F8] text-[#2E6DA4]">
              <Newspaper size={20} />
            </div>
          </div>

          <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-[#4A4A4A] block">Total Partenaires</span>
              <strong className="text-2xl font-bold text-[#1B2A5E]">{partners.length}</strong>
            </div>
            <div className="p-2.5 rounded-full bg-[#E7F3EC] text-[#2E7D5B]">
              <Handshake size={20} />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto border-b border-[#E5E5E5] mb-6 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'projects'
                ? 'border-[#1B2A5E] text-[#1B2A5E]'
                : 'border-transparent text-stone-500 hover:text-[#1B2A5E]'
            }`}
          >
            <Layers size={16} />
            <span>Projets & Programmes ({projects.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('news')}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'news'
                ? 'border-[#1B2A5E] text-[#1B2A5E]'
                : 'border-transparent text-stone-500 hover:text-[#1B2A5E]'
            }`}
          >
            <Newspaper size={16} />
            <span>Actualités & Réalisations ({news.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('partners')}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'partners'
                ? 'border-[#1B2A5E] text-[#1B2A5E]'
                : 'border-transparent text-stone-500 hover:text-[#1B2A5E]'
            }`}
          >
            <Handshake size={16} />
            <span>Partenaires ({partners.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('donations');
              fetchDonations();
            }}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'donations'
                ? 'border-[#1B2A5E] text-[#1B2A5E]'
                : 'border-transparent text-stone-500 hover:text-[#1B2A5E]'
            }`}
          >
            <Heart size={16} />
            <span>Dons reçus</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('contacts');
              fetchContacts();
            }}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'contacts'
                ? 'border-[#1B2A5E] text-[#1B2A5E]'
                : 'border-transparent text-stone-500 hover:text-[#1B2A5E]'
            }`}
          >
            <Mail size={16} />
            <span>Messages Contact</span>
          </button>
        </div>

        {/* TAB 1: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#1B2A5E]">Liste des Projets</h3>
                <p className="text-xs text-[#4A4A4A]">
                  Gérez les projets affichés dans la section d'accueil et le catalogue complet.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenProjectModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors"
              >
                <Plus size={16} />
                <span>Nouveau projet</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#F7F7F5] border-b border-[#E5E5E5] text-[#1B2A5E] uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Projet</th>
                    <th className="py-3 px-4">Statut</th>
                    <th className="py-3 px-4">Domaine</th>
                    <th className="py-3 px-4">Période</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {projects.map((proj) => (
                    <tr key={proj.slug} className="hover:bg-[#F7F7F5]/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveAssetUrl(proj.coverImage)}
                            alt={proj.title}
                            className="w-12 h-9 rounded-[4px] object-cover border border-[#E5E5E5] shrink-0"
                          />
                          <div>
                            <strong className="block text-[#1B2A5E] font-bold text-sm">
                              {proj.title}
                            </strong>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] text-stone-500 font-mono">
                                /{proj.slug}
                              </span>
                              {proj.media && proj.media.length > 0 && (
                                <span className="inline-flex items-center gap-1 text-[10px] text-[#1B2A5E] bg-[#F2E3C6] font-semibold px-1.5 py-0.2 rounded-[3px]">
                                  <Paperclip size={10} />
                                  {proj.media.length} média{proj.media.length > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={proj.status} />
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs text-[#1A1A1A] font-medium">
                          {proj.categoryLabel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-500">{proj.displayDate}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/projets/${proj.slug}`}
                            className="p-1.5 text-stone-500 hover:text-[#1B2A5E] rounded-xs"
                            title="Voir la page du projet"
                          >
                            <ExternalLink size={15} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleOpenProjectModal(proj)}
                            className="p-1.5 text-stone-500 hover:text-[#1B2A5E] rounded-xs"
                            title="Modifier ce projet"
                          >
                            <Edit size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(proj.slug, proj.title)}
                            className="p-1.5 text-red-500 hover:text-red-700 rounded-xs"
                            title="Supprimer ce projet"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: NEWS */}
        {activeTab === 'news' && (
          <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#1B2A5E]">
                  Liste des Actualités & Réalisations
                </h3>
                <p className="text-xs text-[#4A4A4A]">
                  Gérez les communiqués, comptes-rendus de terrain et bilans d'ateliers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenNewsModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors"
              >
                <Plus size={16} />
                <span>Nouvelle actualité</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#F7F7F5] border-b border-[#E5E5E5] text-[#1B2A5E] uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Titre</th>
                    <th className="py-3 px-4">Catégorie</th>
                    <th className="py-3 px-4">Statut</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {news.map((item) => (
                    <tr key={item.slug} className="hover:bg-[#F7F7F5]/50 transition-colors">
                      <td className="py-3 px-4 max-w-md">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveAssetUrl(item.coverImage)}
                            alt={item.title}
                            className="w-12 h-9 rounded-[4px] object-cover border border-[#E5E5E5] shrink-0"
                          />
                          <div className="min-w-0">
                            <strong className="block text-[#1B2A5E] font-bold text-sm truncate">
                              {item.title}
                            </strong>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] text-stone-500 font-mono">
                                /{item.slug}
                              </span>
                              {item.media && item.media.length > 0 && (
                                <span className="inline-flex items-center gap-1 text-[10px] text-[#1B2A5E] bg-[#F2E3C6] font-semibold px-1.5 py-0.2 rounded-[3px]">
                                  <Paperclip size={10} />
                                  {item.media.length} média{item.media.length > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs font-semibold text-stone-600 uppercase">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-500">{item.displayDate}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/actualites/${item.slug}`}
                            className="p-1.5 text-stone-500 hover:text-[#1B2A5E] rounded-xs"
                            title="Voir l'article"
                          >
                            <ExternalLink size={15} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleOpenNewsModal(item)}
                            className="p-1.5 text-stone-500 hover:text-[#1B2A5E] rounded-xs"
                            title="Modifier cette actualité"
                          >
                            <Edit size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNews(item.slug, item.title)}
                            className="p-1.5 text-red-500 hover:text-red-700 rounded-xs"
                            title="Supprimer cette actualité"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: PARTNERS */}
        {activeTab === 'partners' && (
          <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#1B2A5E]">Liste des Partenaires</h3>
                <p className="text-xs text-[#4A4A4A]">
                  Gérez les institutions partenaires et leurs liens web officiels.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenPartnerModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors"
              >
                <Plus size={16} />
                <span>Nouveau partenaire</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#F7F7F5] border-b border-[#E5E5E5] text-[#1B2A5E] uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Partenaire & Sigle</th>
                    <th className="py-3 px-4">Catégorie</th>
                    <th className="py-3 px-4">Localisation</th>
                    <th className="py-3 px-4">Site Web</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {partners.map((part) => (
                    <tr key={part.id} className="hover:bg-[#F7F7F5]/50 transition-colors">
                      <td className="py-3 px-4">
                        <strong className="block text-[#1B2A5E] font-bold text-sm">
                          {part.name}
                        </strong>
                        {part.acronym && (
                          <span className="text-[11px] text-[#1B2A5E] font-semibold bg-[#F2E3C6]/60 px-1.5 py-0.5 rounded-[2px]">
                            {part.acronym}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs font-semibold text-stone-600">
                          {part.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4A4A4A]">{part.location}</td>
                      <td className="py-3 px-4 text-xs text-[#1B2A5E]">
                        <a
                          href={part.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:underline flex items-center gap-1"
                        >
                          <span className="truncate max-w-[160px]">{part.websiteUrl}</span>
                          <ExternalLink size={12} />
                        </a>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenPartnerModal(part)}
                            className="p-1.5 text-stone-500 hover:text-[#1B2A5E] rounded-xs"
                            title="Modifier ce partenaire"
                          >
                            <Edit size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePartner(part.id, part.name)}
                            className="p-1.5 text-red-500 hover:text-red-700 rounded-xs"
                            title="Supprimer ce partenaire"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: DONATIONS */}
        {activeTab === 'donations' && (
          <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#1B2A5E]">
                  Promesses de Dons (Neon PostgreSQL)
                </h3>
                <p className="text-xs text-[#4A4A4A]">
                  Intentions de soutien financier et en nature enregistrées en base sécurisée.
                </p>
              </div>
              <button
                type="button"
                onClick={fetchDonations}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B2A5E] bg-[#F2E3C6] hover:bg-[#e6d4b4] rounded-[4px] transition-colors"
              >
                <RefreshCw size={14} className={loadingList ? 'animate-spin' : ''} />
                <span>Actualiser les dons</span>
              </button>
            </div>

            {loadingList ? (
              <div className="py-12 text-center text-sm text-stone-500">
                Chargement des dons depuis Neon DB...
              </div>
            ) : donationsList.length === 0 ? (
              <div className="py-12 text-center text-sm text-stone-500">
                Aucune promesse de don enregistrée pour le moment.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F7F7F5] border-b border-[#E5E5E5] text-[#1B2A5E] uppercase text-[11px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Donateur</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Montant / Matériel</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    {donationsList.map((d) => (
                      <tr key={d.id} className="hover:bg-[#F7F7F5]/50 transition-colors">
                        <td className="py-3 px-4">
                          <strong className="block text-[#1B2A5E] font-bold text-sm">
                            {d.is_anonymous ? 'Anonyme' : d.donor_name || 'Non spécifié'}
                          </strong>
                          {d.organization && (
                            <span className="text-[11px] text-stone-500">{d.organization}</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-xs uppercase font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-[3px]">
                            {d.donation_type}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-[#1A1A1A]">
                          {d.amount
                            ? `${Number(d.amount).toLocaleString('fr-FR')} ${d.currency || 'XOF'}`
                            : d.in_kind_category || 'En nature'}
                        </td>
                        <td className="py-3 px-4 text-xs text-stone-600">
                          <div>{d.email}</div>
                          {d.phone && <div className="text-[11px] text-stone-400">{d.phone}</div>}
                        </td>
                        <td className="py-3 px-4 text-xs text-stone-500">
                          {d.created_at ? new Date(d.created_at).toLocaleDateString('fr-FR') : '-'}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-block px-2 py-0.5 text-[11px] font-bold rounded-[3px] bg-amber-50 text-amber-800 border border-amber-200">
                            {d.status || 'en_attente'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: CONTACTS */}
        {activeTab === 'contacts' && (
          <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#1B2A5E]">
                  Messages de Contact (Neon PostgreSQL)
                </h3>
                <p className="text-xs text-[#4A4A4A]">
                  Messages reçus depuis le formulaire de contact institutionnel.
                </p>
              </div>
              <button
                type="button"
                onClick={fetchContacts}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B2A5E] bg-[#F2E3C6] hover:bg-[#e6d4b4] rounded-[4px] transition-colors"
              >
                <RefreshCw size={14} className={loadingList ? 'animate-spin' : ''} />
                <span>Actualiser les messages</span>
              </button>
            </div>

            {loadingList ? (
              <div className="py-12 text-center text-sm text-stone-500">
                Chargement des messages depuis Neon DB...
              </div>
            ) : contactsList.length === 0 ? (
              <div className="py-12 text-center text-sm text-stone-500">
                Aucun message reçu pour le moment.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F7F7F5] border-b border-[#E5E5E5] text-[#1B2A5E] uppercase text-[11px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Expéditeur</th>
                      <th className="py-3 px-4">Sujet</th>
                      <th className="py-3 px-4">Message</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    {contactsList.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F7F7F5]/50 transition-colors">
                        <td className="py-3 px-4">
                          <strong className="block text-[#1B2A5E] font-bold text-sm">
                            {c.name}
                          </strong>
                          <span className="text-xs text-stone-500">{c.email}</span>
                          {c.phone && <div className="text-[11px] text-stone-400">{c.phone}</div>}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#1A1A1A]">
                          {c.subject || 'Général'}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#4A4A4A] max-w-md">
                          <p className="line-clamp-2">{c.message}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-stone-500 whitespace-nowrap">
                          {c.created_at ? new Date(c.created_at).toLocaleDateString('fr-FR') : '-'}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-block px-2 py-0.5 text-[11px] font-bold rounded-[3px] bg-blue-50 text-blue-800 border border-blue-200">
                            {c.status || 'nouveau'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL CONFIRMATION */}
      {/* ========================================================================= */}
      {confirmDialog && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-[8px] max-w-md w-full p-6 shadow-xl">
            <h3 className="text-base font-bold text-[#1B2A5E] mb-2">{confirmDialog.title}</h3>
            <p className="text-sm text-[#4A4A4A] mb-6">{confirmDialog.message}</p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 border border-[#E5E5E5] rounded-[4px] text-xs font-semibold text-[#4A4A4A] hover:bg-stone-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  await fn();
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-[4px] text-xs font-bold"
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL / FORMULAIRE PROJET */}
      {/* ========================================================================= */}
      {projectModalOpen && editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-white rounded-[6px] max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5] mb-5">
              <h3 className="text-lg font-bold text-[#1B2A5E]">
                {isProjectNew ? 'Créer un nouveau projet' : 'Modifier le projet'}
              </h3>
              <button
                type="button"
                onClick={() => setProjectModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X size={20} />
              </button>
            </div>

            {projectFormError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-[6px] text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle size={16} className="text-rose-600 shrink-0" />
                <span>{projectFormError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProject} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">
                    Titre du projet *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProject.title}
                    onChange={(e) =>
                      setEditingProject((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">
                    Identifiant URL (slug) *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!isProjectNew}
                    value={editingProject.slug}
                    onChange={(e) =>
                      setEditingProject((prev) => (prev ? { ...prev, slug: e.target.value } : prev))
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden font-mono disabled:bg-stone-100 disabled:text-stone-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Statut</label>
                  <select
                    value={editingProject.status}
                    onChange={(e) =>
                      setEditingProject((prev) =>
                        prev ? { ...prev, status: e.target.value as ProjectStatus } : prev
                      )
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  >
                    <option value="en-cours">En cours</option>
                    <option value="termine">Terminé</option>
                    <option value="a-venir">À venir</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Domaine</label>
                  <select
                    value={editingProject.category}
                    onChange={(e) => {
                      const cat = e.target.value as Project['category'];
                      const labels: Record<string, string> = {
                        education: 'Éducation & Appui',
                        stem: 'Filles & STEM',
                        numerique: 'Compétences numériques',
                        entrepreneuriat: 'Entrepreneuriat',
                        inclusion: 'Inclusion & Handicap',
                        communaute: 'Solidarité Communautaire',
                      };
                      setEditingProject((prev) =>
                        prev
                          ? {
                              ...prev,
                              category: cat,
                              categoryLabel: labels[cat] || 'Général',
                            }
                          : prev
                      );
                    }}
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  >
                    <option value="education">Éducation</option>
                    <option value="stem">STEM</option>
                    <option value="numerique">Numérique</option>
                    <option value="entrepreneuriat">Entrepreneuriat</option>
                    <option value="inclusion">Inclusion</option>
                    <option value="communaute">Communauté</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Période / Date</label>
                  <input
                    type="text"
                    value={editingProject.displayDate}
                    onChange={(e) =>
                      setEditingProject((prev) =>
                        prev ? { ...prev, displayDate: e.target.value } : prev
                      )
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">
                  Résumé (visible sur page détail)
                </label>
                <textarea
                  rows={2}
                  value={editingProject.summary}
                  onChange={(e) =>
                    setEditingProject((prev) => (prev ? { ...prev, summary: e.target.value } : prev))
                  }
                  className="w-full bg-white border border-[#E5E5E5] rounded-[4px] p-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">
                  Description détaillée
                </label>
                <textarea
                  rows={4}
                  value={editingProject.description}
                  onChange={(e) =>
                    setEditingProject((prev) =>
                      prev ? { ...prev, description: e.target.value } : prev
                    )
                  }
                  className="w-full bg-white border border-[#E5E5E5] rounded-[4px] p-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">
                    Zones (séparées par virgules)
                  </label>
                  <input
                    type="text"
                    value={editingProject.zones.join(', ')}
                    onChange={(e) =>
                      setEditingProject((prev) =>
                        prev
                          ? {
                              ...prev,
                              zones: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                          : prev
                      )
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Public cible</label>
                  <input
                    type="text"
                    value={editingProject.beneficiaries}
                    onChange={(e) =>
                      setEditingProject((prev) =>
                        prev ? { ...prev, beneficiaries: e.target.value } : prev
                      )
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Aperçu couverture actuelle */}
              <div className="p-3 bg-[#F7F7F5] border border-[#E5E5E5] rounded-[8px] flex items-center gap-3">
                {editingProject.coverImage ? (
                  <img
                    src={resolveAssetUrl(editingProject.coverImage)}
                    alt="Aperçu couverture"
                    className="w-20 h-14 rounded-[6px] object-cover border border-[#E5E5E5] shrink-0"
                  />
                ) : (
                  <div className="w-20 h-14 rounded-[6px] bg-stone-200 flex items-center justify-center text-stone-500 shrink-0">
                    <ImageIcon size={20} />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1B2A5E]">Image principale du projet</p>
                  <p className="text-[11px] text-stone-500">
                    {editingProject.coverImage
                      ? 'Cette image sera affichée sur la carte et en en-tête du projet.'
                      : 'Ajoutez une image ci-dessous : la première photo téléversée deviendra automatiquement l’image principale.'}
                  </p>
                </div>
              </div>

              {/* SECTION: MÉDIAS ET DOCUMENTS */}
              <MediaUploadSection
                media={editingProject.media || []}
                onUploadingChange={setIsUploadingProjectMedia}
                onChange={(updatedMedia, nextCoverUrl) =>
                  setEditingProject((prev) => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      media: updatedMedia,
                      ...(nextCoverUrl !== undefined ? { coverImage: nextCoverUrl } : {}),
                    };
                  })
                }
              />

              <div className="pt-3 border-t border-[#E5E5E5] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="px-4 py-2 border border-[#E5E5E5] rounded-[4px] text-xs font-semibold text-[#4A4A4A] hover:bg-stone-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSavingProject || isUploadingProjectMedia}
                  className="px-5 py-2 bg-[#1B2A5E] hover:bg-[#131F45] text-white rounded-[4px] text-xs font-bold disabled:opacity-50"
                >
                  {isUploadingProjectMedia
                    ? 'Envoi des fichiers...'
                    : isSavingProject
                    ? 'Enregistrement...'
                    : 'Enregistrer le projet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL / FORMULAIRE ACTUALITÉ */}
      {/* ========================================================================= */}
      {newsModalOpen && editingNews && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-white rounded-[6px] max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5] mb-5">
              <h3 className="text-lg font-bold text-[#1B2A5E]">
                {isNewsNew ? 'Publier une nouvelle actualité' : "Modifier l'actualité"}
              </h3>
              <button
                type="button"
                onClick={() => setNewsModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X size={20} />
              </button>
            </div>

            {newsFormError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-[6px] text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle size={16} className="text-rose-600 shrink-0" />
                <span>{newsFormError}</span>
              </div>
            )}

            <form onSubmit={handleSaveNews} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">
                    Titre de l'article *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingNews.title}
                    onChange={(e) =>
                      setEditingNews((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">
                    Identifiant URL (slug) *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!isNewsNew}
                    value={editingNews.slug}
                    onChange={(e) =>
                      setEditingNews((prev) => (prev ? { ...prev, slug: e.target.value } : prev))
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden font-mono disabled:bg-stone-100 disabled:text-stone-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Catégorie</label>
                  <select
                    value={editingNews.category}
                    onChange={(e) =>
                      setEditingNews((prev) =>
                        prev ? { ...prev, category: e.target.value as NewsItem['category'] } : prev
                      )
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  >
                    <option value="Terrain">Terrain</option>
                    <option value="Communiqué">Communiqué</option>
                    <option value="Éducation">Éducation</option>
                    <option value="Filles & STEM">Filles & STEM</option>
                    <option value="Inclusion">Inclusion</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Statut</label>
                  <select
                    value={editingNews.status}
                    onChange={(e) =>
                      setEditingNews((prev) =>
                        prev ? { ...prev, status: e.target.value as NewsStatus } : prev
                      )
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  >
                    <option value="en-cours">En cours</option>
                    <option value="termine">Terminé</option>
                    <option value="a-venir">À venir</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Date d'affichage</label>
                  <input
                    type="text"
                    value={editingNews.displayDate}
                    onChange={(e) =>
                      setEditingNews((prev) =>
                        prev ? { ...prev, displayDate: e.target.value } : prev
                      )
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">
                  Chapeau / Extrait introductif
                </label>
                <textarea
                  rows={2}
                  value={editingNews.excerpt}
                  onChange={(e) =>
                    setEditingNews((prev) => (prev ? { ...prev, excerpt: e.target.value } : prev))
                  }
                  className="w-full bg-white border border-[#E5E5E5] rounded-[4px] p-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">
                  Contenu complet de l'article
                </label>
                <textarea
                  rows={5}
                  value={editingNews.content}
                  onChange={(e) =>
                    setEditingNews((prev) => (prev ? { ...prev, content: e.target.value } : prev))
                  }
                  className="w-full bg-white border border-[#E5E5E5] rounded-[4px] p-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                />
              </div>

              {/* Aperçu couverture actuelle */}
              <div className="p-3 bg-[#F7F7F5] border border-[#E5E5E5] rounded-[8px] flex items-center gap-3">
                {editingNews.coverImage ? (
                  <img
                    src={resolveAssetUrl(editingNews.coverImage)}
                    alt="Aperçu couverture"
                    className="w-20 h-14 rounded-[6px] object-cover border border-[#E5E5E5] shrink-0"
                  />
                ) : (
                  <div className="w-20 h-14 rounded-[6px] bg-stone-200 flex items-center justify-center text-stone-500 shrink-0">
                    <ImageIcon size={20} />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1B2A5E]">Image principale de l'article</p>
                  <p className="text-[11px] text-stone-500">
                    {editingNews.coverImage
                      ? "Cette image apparaîtra sur la carte d'actualité et en haut de l'article."
                      : "Téléversez une ou plusieurs photos ci-dessous : la première deviendra l'image de couverture."}
                  </p>
                </div>
              </div>

              {/* SECTION: MÉDIAS ET DOCUMENTS */}
              <MediaUploadSection
                media={editingNews.media || []}
                onUploadingChange={setIsUploadingNewsMedia}
                onChange={(updatedMedia, nextCoverUrl) =>
                  setEditingNews((prev) => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      media: updatedMedia,
                      ...(nextCoverUrl !== undefined ? { coverImage: nextCoverUrl } : {}),
                    };
                  })
                }
              />

              <div className="pt-3 border-t border-[#E5E5E5] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setNewsModalOpen(false)}
                  className="px-4 py-2 border border-[#E5E5E5] rounded-[4px] text-xs font-semibold text-[#4A4A4A] hover:bg-stone-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSavingNews || isUploadingNewsMedia}
                  className="px-5 py-2 bg-[#1B2A5E] hover:bg-[#131F45] text-white rounded-[4px] text-xs font-bold disabled:opacity-50"
                >
                  {isUploadingNewsMedia
                    ? 'Envoi des fichiers...'
                    : isSavingNews
                    ? 'Enregistrement...'
                    : "Enregistrer l'article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL / FORMULAIRE PARTENAIRE */}
      {/* ========================================================================= */}
      {partnerModalOpen && editingPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-white rounded-[6px] max-w-lg w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5] mb-5">
              <h3 className="text-lg font-bold text-[#1B2A5E]">
                {isPartnerNew ? 'Ajouter un partenaire' : 'Modifier le partenaire'}
              </h3>
              <button
                type="button"
                onClick={() => setPartnerModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X size={20} />
              </button>
            </div>

            {partnerFormError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-[6px] text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle size={16} className="text-rose-600 shrink-0" />
                <span>{partnerFormError}</span>
              </div>
            )}

            <form onSubmit={handleSavePartner} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">
                  Nom officiel de l'organisation *
                </label>
                <input
                  type="text"
                  required
                  value={editingPartner.name}
                  onChange={(e) =>
                    setEditingPartner((prev) => (prev ? { ...prev, name: e.target.value } : prev))
                  }
                  placeholder="Ex. Mairie d'Abomey-Calavi"
                  className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">
                    Sigle / Acronyme
                  </label>
                  <input
                    type="text"
                    value={editingPartner.acronym || ''}
                    onChange={(e) =>
                      setEditingPartner((prev) =>
                        prev ? { ...prev, acronym: e.target.value } : prev
                      )
                    }
                    placeholder="Ex. CPS, IBE"
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Catégorie</label>
                  <select
                    value={editingPartner.category}
                    onChange={(e) =>
                      setEditingPartner((prev) =>
                        prev
                          ? { ...prev, category: e.target.value as PartnerItem['category'] }
                          : prev
                      )
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  >
                    <option value="Technique">Technique</option>
                    <option value="Institutionnel">Institutionnel</option>
                    <option value="Éducatif">Éducatif</option>
                    <option value="Spécialisé">Spécialisé</option>
                    <option value="International">International</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">
                  Site web officiel (URL externe cliquable) *
                </label>
                <input
                  type="url"
                  required
                  value={editingPartner.websiteUrl}
                  onChange={(e) =>
                    setEditingPartner((prev) =>
                      prev ? { ...prev, websiteUrl: e.target.value } : prev
                    )
                  }
                  placeholder="https://partenaire.org"
                  className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">Localisation</label>
                <input
                  type="text"
                  value={editingPartner.location}
                  onChange={(e) =>
                    setEditingPartner((prev) =>
                      prev ? { ...prev, location: e.target.value } : prev
                    )
                  }
                  placeholder="Bénin, Zou, etc."
                  className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">
                  Brève description du partenariat
                </label>
                <textarea
                  rows={2}
                  value={editingPartner.description}
                  onChange={(e) =>
                    setEditingPartner((prev) =>
                      prev ? { ...prev, description: e.target.value } : prev
                    )
                  }
                  className="w-full bg-white border border-[#E5E5E5] rounded-[4px] p-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                />
              </div>

              <div className="pt-3 border-t border-[#E5E5E5] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPartnerModalOpen(false)}
                  className="px-4 py-2 border border-[#E5E5E5] rounded-[4px] text-xs font-semibold text-[#4A4A4A] hover:bg-stone-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSavingPartner}
                  className="px-5 py-2 bg-[#1B2A5E] hover:bg-[#131F45] text-white rounded-[4px] text-xs font-bold disabled:opacity-50"
                >
                  {isSavingPartner ? 'Enregistrement...' : 'Enregistrer le partenaire'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
