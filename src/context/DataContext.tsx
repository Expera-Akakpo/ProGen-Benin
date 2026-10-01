import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Project, projectsData } from '../data/projects';
import { NewsItem, newsData } from '../data/news';
import { PartnerItem, partnersList } from '../data/partners';

export interface DbStatus {
  connected: boolean;
  database?: string;
  latencyMs?: number;
  serverTime?: string;
  error?: string;
}

interface DataContextType {
  projects: Project[];
  news: NewsItem[];
  partners: PartnerItem[];
  dbStatus: DbStatus;
  isSyncing: boolean;

  // Projects CRUD
  addProject: (project: Project) => Promise<void>;
  updateProject: (slug: string, updated: Partial<Project>) => Promise<void>;
  deleteProject: (slug: string) => Promise<void>;

  // News CRUD
  addNews: (newsItem: NewsItem) => Promise<void>;
  updateNews: (slug: string, updated: Partial<NewsItem>) => Promise<void>;
  deleteNews: (slug: string) => Promise<void>;

  // Partners CRUD
  addPartner: (partner: PartnerItem) => Promise<void>;
  updatePartner: (id: string, updated: Partial<PartnerItem>) => Promise<void>;
  deletePartner: (id: string) => Promise<void>;

  // Reset & Refresh
  refreshFromDatabase: () => Promise<void>;
  resetToDefaults: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PROJECTS: 'progen_projects_v2',
  NEWS: 'progen_news_v2',
  PARTNERS: 'progen_partners_v2',
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return projectsData;
  });

  const [news, setNews] = useState<NewsItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.NEWS);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return newsData;
  });

  const [partners, setPartners] = useState<PartnerItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PARTNERS);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return partnersList;
  });

  const [dbStatus, setDbStatus] = useState<DbStatus>({ connected: false });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Check Neon DB Connection Health
  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        setDbStatus({
          connected: Boolean(data.connected),
          database: data.database,
          latencyMs: data.latencyMs,
          serverTime: data.serverTime,
        });
      } else {
        setDbStatus({ connected: false, error: `HTTP ${res.status}` });
      }
    } catch (e: any) {
      setDbStatus({ connected: false, error: e.message || 'Non connecté' });
    }
  }, []);

  // Fetch all from Neon DB
  const refreshFromDatabase = useCallback(async () => {
    setIsSyncing(true);
    try {
      await checkHealth();

      const [projRes, newsRes, partRes] = await Promise.all([
        fetch('/api/projects').catch(() => null),
        fetch('/api/news').catch(() => null),
        fetch('/api/partners').catch(() => null),
      ]);

      if (projRes && projRes.ok) {
        const dbProjects = await projRes.json();
        if (Array.isArray(dbProjects) && dbProjects.length > 0) {
          setProjects(dbProjects);
          localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(dbProjects));
        }
      }

      if (newsRes && newsRes.ok) {
        const dbNews = await newsRes.json();
        if (Array.isArray(dbNews) && dbNews.length > 0) {
          setNews(dbNews);
          localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(dbNews));
        }
      }

      if (partRes && partRes.ok) {
        const dbPartners = await partRes.json();
        if (Array.isArray(dbPartners) && dbPartners.length > 0) {
          setPartners(dbPartners);
          localStorage.setItem(STORAGE_KEYS.PARTNERS, JSON.stringify(dbPartners));
        }
      }
    } catch (err) {
      console.warn('Neon DB sync failed, operating with local cache', err);
    } finally {
      setIsSyncing(false);
    }
  }, [checkHealth]);

  // Initial load
  useEffect(() => {
    refreshFromDatabase();
  }, [refreshFromDatabase]);

  // Save to localStorage when state changes as fallback
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    } catch (e) {
      console.warn('Failed to save projects to localStorage', e);
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(news));
    } catch (e) {
      console.warn('Failed to save news to localStorage', e);
    }
  }, [news]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PARTNERS, JSON.stringify(partners));
    } catch (e) {
      console.warn('Failed to save partners to localStorage', e);
    }
  }, [partners]);

  // ----------------------------------------------------
  // Project Actions (Sync with Neon)
  // ----------------------------------------------------
  const addProject = async (project: Project) => {
    setProjects((prev) => [project, ...prev]);
    try {
      await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project),
      });
      refreshFromDatabase();
    } catch (err) {
      console.error('Failed to sync new project to Neon DB', err);
    }
  };

  const updateProject = async (slug: string, updated: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) => (p.slug === slug ? { ...p, ...updated } : p))
    );
    try {
      await fetch(`/api/projects/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      refreshFromDatabase();
    } catch (err) {
      console.error('Failed to sync updated project to Neon DB', err);
    }
  };

  const deleteProject = async (slug: string) => {
    setProjects((prev) => prev.filter((p) => p.slug !== slug));
    try {
      await fetch(`/api/projects/${slug}`, { method: 'DELETE' });
      refreshFromDatabase();
    } catch (err) {
      console.error('Failed to delete project on Neon DB', err);
    }
  };

  // ----------------------------------------------------
  // News Actions (Sync with Neon)
  // ----------------------------------------------------
  const addNews = async (newsItem: NewsItem) => {
    setNews((prev) => [newsItem, ...prev]);
    try {
      await fetch('/api/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newsItem),
      });
      refreshFromDatabase();
    } catch (err) {
      console.error('Failed to sync new article to Neon DB', err);
    }
  };

  const updateNews = async (slug: string, updated: Partial<NewsItem>) => {
    setNews((prev) =>
      prev.map((n) => (n.slug === slug ? { ...n, ...updated } : n))
    );
    try {
      await fetch(`/api/news/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      refreshFromDatabase();
    } catch (err) {
      console.error('Failed to sync updated article to Neon DB', err);
    }
  };

  const deleteNews = async (slug: string) => {
    setNews((prev) => prev.filter((n) => n.slug !== slug));
    try {
      await fetch(`/api/news/${slug}`, { method: 'DELETE' });
      refreshFromDatabase();
    } catch (err) {
      console.error('Failed to delete article on Neon DB', err);
    }
  };

  // ----------------------------------------------------
  // Partner Actions (Sync with Neon)
  // ----------------------------------------------------
  const addPartner = async (partner: PartnerItem) => {
    setPartners((prev) => [...prev, partner]);
    try {
      await fetch('/api/partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partner),
      });
      refreshFromDatabase();
    } catch (err) {
      console.error('Failed to sync partner to Neon DB', err);
    }
  };

  const updatePartner = async (id: string, updated: Partial<PartnerItem>) => {
    setPartners((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );
    try {
      await fetch(`/api/partners/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      refreshFromDatabase();
    } catch (err) {
      console.error('Failed to sync updated partner to Neon DB', err);
    }
  };

  const deletePartner = async (id: string) => {
    setPartners((prev) => prev.filter((item) => item.id !== id));
    try {
      await fetch(`/api/partners/${id}`, { method: 'DELETE' });
      refreshFromDatabase();
    } catch (err) {
      console.error('Failed to delete partner on Neon DB', err);
    }
  };

  // Reset helper
  const resetToDefaults = () => {
    if (
      window.confirm(
        'Voulez-vous réinitialiser les données locales par défaut de ProGen Bénin ?'
      )
    ) {
      setProjects(projectsData);
      setNews(newsData);
      setPartners(partnersList);
      localStorage.removeItem(STORAGE_KEYS.PROJECTS);
      localStorage.removeItem(STORAGE_KEYS.NEWS);
      localStorage.removeItem(STORAGE_KEYS.PARTNERS);
    }
  };

  return (
    <DataContext.Provider
      value={{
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
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
