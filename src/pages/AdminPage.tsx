import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Edit,
  ExternalLink,
  RotateCcw,
  CheckCircle2,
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
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { Project, ProjectStatus } from '../data/projects';
import { NewsItem, NewsStatus } from '../data/news';
import { PartnerItem } from '../data/partners';
import { StatusBadge } from '../components/common/StatusBadge';
import { siteImages } from '../assets/images';
import { MediaUploadSection } from '../components/admin/MediaUploadSection';

export const AdminPage: React.FC = () => {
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

  const [activeTab, setActiveTab] = useState<'projects' | 'news' | 'partners' | 'donations' | 'contacts'>('projects');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [donationsList, setDonationsList] = useState<any[]>([]);
  const [contactsList, setContactsList] = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const fetchDonations = async () => {
    setLoadingList(true);
    try {
      const res = await fetch('/api/donations');
      if (res.ok) setDonationsList(await res.json());
    } catch {
      // ignore
    } finally {
      setLoadingList(false);
    }
  };

  const fetchContacts = async () => {
    setLoadingList(true);
    try {
      const res = await fetch('/api/contact');
      if (res.ok) setContactsList(await res.json());
    } catch {
      // ignore
    } finally {
      setLoadingList(false);
    }
  };

  const showFeedback = (msg: string) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  // Modals state
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);

  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<PartnerItem | null>(null);

  // ----------------------------------------------------
  // Project Form Handling
  // ----------------------------------------------------
  const handleOpenProjectModal = (proj?: Project) => {
    if (proj) {
      setEditingProject({
        ...proj,
        media: proj.media ? [...proj.media] : [],
      });
    } else {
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
        categoryLabel: 'Éducation',
        date: new Date().toISOString().slice(0, 10),
        displayDate: 'En cours',
        coverImage: siteImages.hero,
        media: [],
      });
    }
    setProjectModalOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.title.trim()) return;

    const existing = projects.some((p) => p.slug === editingProject.slug);
    if (existing) {
      updateProject(editingProject.slug, editingProject);
      showFeedback(`Projet « ${editingProject.title} » mis à jour avec succès.`);
    } else {
      addProject(editingProject);
      showFeedback(`Nouveau projet « ${editingProject.title} » ajouté avec succès.`);
    }
    setProjectModalOpen(false);
    setEditingProject(null);
  };

  const handleDeleteProject = (slug: string, title: string) => {
    if (window.confirm(`Confirmez-vous la suppression du projet « ${title} » ?`)) {
      deleteProject(slug);
      showFeedback(`Projet « ${title} » supprimé.`);
    }
  };

  // ----------------------------------------------------
  // News Form Handling
  // ----------------------------------------------------
  const handleOpenNewsModal = (item?: NewsItem) => {
    if (item) {
      setEditingNews({
        ...item,
        media: item.media ? [...item.media] : [],
      });
    } else {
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
        coverImage: siteImages.hero,
        readingTime: '3 min',
        media: [],
      });
    }
    setNewsModalOpen(true);
  };

  const handleSaveNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNews || !editingNews.title.trim()) return;

    const existing = news.some((n) => n.slug === editingNews.slug);
    if (existing) {
      updateNews(editingNews.slug, editingNews);
      showFeedback(`Actualité « ${editingNews.title} » mise à jour avec succès.`);
    } else {
      addNews(editingNews);
      showFeedback(`Nouvelle actualité « ${editingNews.title} » publiée avec succès.`);
    }
    setNewsModalOpen(false);
    setEditingNews(null);
  };

  const handleDeleteNews = (slug: string, title: string) => {
    if (window.confirm(`Confirmez-vous la suppression de l'actualité « ${title} » ?`)) {
      deleteNews(slug);
      showFeedback(`Actualité « ${title} » supprimée.`);
    }
  };

  // ----------------------------------------------------
  // Partner Form Handling
  // ----------------------------------------------------
  const handleOpenPartnerModal = (item?: PartnerItem) => {
    if (item) {
      setEditingPartner(item);
    } else {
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

  const handleSavePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPartner || !editingPartner.name.trim()) return;

    const existing = partners.some((p) => p.id === editingPartner.id);
    if (existing) {
      updatePartner(editingPartner.id, editingPartner);
      showFeedback(`Partenaire « ${editingPartner.name} » mis à jour.`);
    } else {
      addPartner(editingPartner);
      showFeedback(`Partenaire « ${editingPartner.name} » ajouté avec succès.`);
    }
    setPartnerModalOpen(false);
    setEditingPartner(null);
  };

  const handleDeletePartner = (id: string, name: string) => {
    if (window.confirm(`Confirmez-vous la suppression du partenaire « ${name} » ?`)) {
      deletePartner(id);
      showFeedback(`Partenaire « ${name} » retiré.`);
    }
  };

  const handleResetData = () => {
    if (
      window.confirm(
        'Voulez-vous réinitialiser toutes les données aux valeurs par défaut de l’ONG ? Toutes les modifications locales seront remplacées.'
      )
    ) {
      resetToDefaults();
      showFeedback('Données réinitialisées avec succès aux valeurs d’origine.');
    }
  };

  return (
    <div className="py-8 bg-[#F7F7F5] min-h-[85vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Console */}
        <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-6 mb-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#1B2A5E] uppercase tracking-wider mb-1">
              <Shield size={16} />
              <span>Console d'administration officielle</span>
            </div>
            <h1 className="text-2xl font-bold text-[#1B2A5E]">
              Gestion des contenus — ProGen Bénin
            </h1>
            <p className="text-xs text-[#4A4A4A] mt-0.5">
              Ajoutez, modifiez ou supprimez des projets, des actualités et des partenaires. Les changements sont immédiatement actifs sur tout le site.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-600 bg-[#F7F7F5] hover:bg-[#EAEAEA] border border-[#E5E5E5] rounded-[4px] transition-colors"
              title="Restaurer la liste initiale de projets et actualités"
            >
              <RotateCcw size={14} />
              <span>Réinitialiser par défaut</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors"
            >
              <ExternalLink size={14} />
              <span>Voir le site</span>
            </Link>
          </div>
        </div>

        {/* Feedback Alert Toast */}
        {feedbackMessage && (
          <div className="mb-6 p-4 bg-[#E7F3EC] border border-[#2E7D5B]/30 rounded-[4px] flex items-center gap-3 text-xs sm:text-sm text-[#2E7D5B] font-medium animate-in fade-in">
            <CheckCircle2 size={18} />
            <span>{feedbackMessage}</span>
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
            title="Recharger toutes les données depuis le serveur Neon"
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
        <div className="flex border-b border-[#E5E5E5] mb-6 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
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
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'news'
                ? 'border-[#1B2A5E] text-[#1B2A5E]'
                : 'border-transparent text-stone-500 hover:text-[#1B2A5E]'
            }`}
          >
            <Newspaper size={16} />
            <span>Actualités & Communiqués ({news.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('partners')}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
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
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'donations'
                ? 'border-[#1B2A5E] text-[#1B2A5E]'
                : 'border-transparent text-stone-500 hover:text-[#1B2A5E]'
            }`}
          >
            <Heart size={16} />
            <span>Dons reçus (Neon DB)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('contacts');
              fetchContacts();
            }}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'contacts'
                ? 'border-[#1B2A5E] text-[#1B2A5E]'
                : 'border-transparent text-stone-500 hover:text-[#1B2A5E]'
            }`}
          >
            <Mail size={16} />
            <span>Messages Contact (Neon DB)</span>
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
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={proj.status} />
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs text-[#1A1A1A] font-medium">
                          {proj.categoryLabel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-500">
                        {proj.displayDate}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/projets/${proj.slug}`}
                            target="_blank"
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
                <h3 className="text-lg font-bold text-[#1B2A5E]">Liste des Actualités</h3>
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
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs font-semibold text-stone-600 uppercase">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-500">
                        {item.displayDate}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/actualites/${item.slug}`}
                            target="_blank"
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
                      <td className="py-3 px-4 text-xs text-[#4A4A4A]">
                        {part.location}
                      </td>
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

        {/* TAB 4: DONATIONS (NEON DB) */}
        {activeTab === 'donations' && (
          <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#1B2A5E]">Promesses de Dons (Neon PostgreSQL)</h3>
                <p className="text-xs text-[#4A4A4A]">
                  Consultez les intentions de soutien financier et en nature enregistrées directement dans la table <code>donations</code>.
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
                Aucune promesse de don pour le moment dans la table <code>donations</code>.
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
                          {d.amount ? `${Number(d.amount).toLocaleString('fr-FR')} ${d.currency || 'XOF'}` : d.in_kind_category || 'En nature'}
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

        {/* TAB 5: CONTACTS (NEON DB) */}
        {activeTab === 'contacts' && (
          <div className="bg-white border border-[#E5E5E5] rounded-[6px] p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#1B2A5E]">Messages de Contact (Neon PostgreSQL)</h3>
                <p className="text-xs text-[#4A4A4A]">
                  Consultez les messages reçus depuis le formulaire de contact, stockés dans <code>contact_messages</code>.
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
                Aucun message pour le moment dans la table <code>contact_messages</code>.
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
      {/* MODAL / FORMULAIRE PROJET */}
      {/* ========================================================================= */}
      {projectModalOpen && editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-white rounded-[6px] max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5] mb-5">
              <h3 className="text-lg font-bold text-[#1B2A5E]">
                {projects.some((p) => p.slug === editingProject.slug)
                  ? 'Modifier le projet'
                  : 'Créer un nouveau projet'}
              </h3>
              <button
                type="button"
                onClick={() => setProjectModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X size={20} />
              </button>
            </div>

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
                    onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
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
                    value={editingProject.slug}
                    onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Statut</label>
                  <select
                    value={editingProject.status}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        status: e.target.value as ProjectStatus,
                      })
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
                      const cat = e.target.value as any;
                      const labels: Record<string, string> = {
                        education: 'Éducation & Appui',
                        stem: 'Filles & STEM',
                        numerique: 'Compétences numériques',
                        entrepreneuriat: 'Entrepreneuriat',
                        inclusion: 'Inclusion & Handicap',
                        communaute: 'Solidarité Communautaire',
                      };
                      setEditingProject({
                        ...editingProject,
                        category: cat,
                        categoryLabel: labels[cat] || 'Général',
                      });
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
                      setEditingProject({ ...editingProject, displayDate: e.target.value })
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
                  onChange={(e) => setEditingProject({ ...editingProject, summary: e.target.value })}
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
                    setEditingProject({ ...editingProject, description: e.target.value })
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
                      setEditingProject({
                        ...editingProject,
                        zones: e.target.value.split(',').map((s) => s.trim()),
                      })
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
                      setEditingProject({ ...editingProject, beneficiaries: e.target.value })
                    }
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  />
                </div>
              </div>

              {/* SECTION: MÉDIAS ET DOCUMENTS */}
              <MediaUploadSection
                media={editingProject.media || []}
                onChange={(updatedMedia) =>
                  setEditingProject({ ...editingProject, media: updatedMedia })
                }
                onSetAsCover={(url) =>
                  setEditingProject({ ...editingProject, coverImage: url })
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
                  className="px-5 py-2 bg-[#1B2A5E] hover:bg-[#131F45] text-white rounded-[4px] text-xs font-bold"
                >
                  Enregistrer le projet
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
                {news.some((n) => n.slug === editingNews.slug)
                  ? "Modifier l'actualité"
                  : 'Publier une nouvelle actualité'}
              </h3>
              <button
                type="button"
                onClick={() => setNewsModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X size={20} />
              </button>
            </div>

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
                    onChange={(e) => setEditingNews({ ...editingNews, title: e.target.value })}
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
                    value={editingNews.slug}
                    onChange={(e) => setEditingNews({ ...editingNews, slug: e.target.value })}
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Catégorie</label>
                  <select
                    value={editingNews.category}
                    onChange={(e) =>
                      setEditingNews({ ...editingNews, category: e.target.value as any })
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
                      setEditingNews({ ...editingNews, status: e.target.value as NewsStatus })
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
                    onChange={(e) => setEditingNews({ ...editingNews, displayDate: e.target.value })}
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
                  onChange={(e) => setEditingNews({ ...editingNews, excerpt: e.target.value })}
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
                  onChange={(e) => setEditingNews({ ...editingNews, content: e.target.value })}
                  className="w-full bg-white border border-[#E5E5E5] rounded-[4px] p-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                />
              </div>

              {/* SECTION: MÉDIAS ET DOCUMENTS */}
              <MediaUploadSection
                media={editingNews.media || []}
                onChange={(updatedMedia) =>
                  setEditingNews({ ...editingNews, media: updatedMedia })
                }
                onSetAsCover={(url) =>
                  setEditingNews({ ...editingNews, coverImage: url })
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
                  className="px-5 py-2 bg-[#1B2A5E] hover:bg-[#131F45] text-white rounded-[4px] text-xs font-bold"
                >
                  Enregistrer l'article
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
                {partners.some((p) => p.id === editingPartner.id)
                  ? 'Modifier le partenaire'
                  : 'Ajouter un partenaire'}
              </h3>
              <button
                type="button"
                onClick={() => setPartnerModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSavePartner} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">
                  Nom officiel de l'organisation *
                </label>
                <input
                  type="text"
                  required
                  value={editingPartner.name}
                  onChange={(e) => setEditingPartner({ ...editingPartner, name: e.target.value })}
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
                    onChange={(e) => setEditingPartner({ ...editingPartner, acronym: e.target.value })}
                    placeholder="Ex. CPS, IBE"
                    className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Catégorie</label>
                  <select
                    value={editingPartner.category}
                    onChange={(e) =>
                      setEditingPartner({ ...editingPartner, category: e.target.value as any })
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
                    setEditingPartner({ ...editingPartner, websiteUrl: e.target.value })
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
                    setEditingPartner({ ...editingPartner, location: e.target.value })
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
                    setEditingPartner({ ...editingPartner, description: e.target.value })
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
                  className="px-5 py-2 bg-[#1B2A5E] hover:bg-[#131F45] text-white rounded-[4px] text-xs font-bold"
                >
                  Enregistrer le partenaire
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
