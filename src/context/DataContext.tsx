import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Project, projectsData } from '../data/projects';
import { NewsItem, newsData } from '../data/news';
import { PartnerItem, partnersList } from '../data/partners';
import { useAuth } from './AuthContext';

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

function safeSetCache(key: string, value: unknown) {
  try {
    const serialized = JSON.stringify(value);
    if (serialized.length < 2_000_000) {
      localStorage.setItem(key, serialized);
    }
  } catch {
    // Ignore cache quota errors cleanly
  }
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, logout } = useAuth();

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
          safeSetCache(STORAGE_KEYS.PROJECTS, dbProjects);
        }
      }

      if (newsRes && newsRes.ok) {
        const dbNews = await newsRes.json();
        if (Array.isArray(dbNews) && dbNews.length > 0) {
          setNews(dbNews);
          safeSetCache(STORAGE_KEYS.NEWS, dbNews);
        }
      }

      if (partRes && partRes.ok) {
        const dbPartners = await partRes.json();
        if (Array.isArray(dbPartners) && dbPartners.length > 0) {
          setPartners(dbPartners);
          safeSetCache(STORAGE_KEYS.PARTNERS, dbPartners);
        }
      }
    } catch (err) {
      console.warn('Neon DB sync failed, operating with local cache', err);
    } finally {
      setIsSyncing(false);
    }
  }, [checkHealth]);

  useEffect(() => {
    refreshFromDatabase();
  }, [refreshFromDatabase]);

  useEffect(() => {
    safeSetCache(STORAGE_KEYS.PROJECTS, projects);
  }, [projects]);

  useEffect(() => {
    safeSetCache(STORAGE_KEYS.NEWS, news);
  }, [news]);

  useEffect(() => {
    safeSetCache(STORAGE_KEYS.PARTNERS, partners);
  }, [partners]);

  const authFetch = async (url: string, options: RequestInit = {}) => {
    if (!token) {
      throw new Error('Session administrateur requise. Veuillez vous connecter.');
    }
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string> | undefined),
      Authorization: `Bearer ${token}`,
    };
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      logout();
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || 'Votre session a expiré. Veuillez vous reconnecter.');
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `Erreur serveur (HTTP ${res.status})`);
    }
    return res.json();
  };

  // ----------------------------------------------------
  // Project Actions (Authenticated Sync with Neon)
  // ----------------------------------------------------
  const addProject = async (project: Project) => {
    const saved = await authFetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    });
    setProjects((prev) => [saved, ...prev.filter((p) => p.slug !== saved.slug)]);
    await refreshFromDatabase();
  };

  const updateProject = async (slug: string, updated: Partial<Project>) => {
    const saved = await authFetch(`/api/projects/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
    setProjects((prev) => prev.map((p) => (p.slug === slug ? saved : p)));
    await refreshFromDatabase();
  };

  const deleteProject = async (slug: string) => {
    await authFetch(`/api/projects/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    setProjects((prev) => prev.filter((p) => p.slug !== slug));
    await refreshFromDatabase();
  };

  // ----------------------------------------------------
  // News Actions (Authenticated Sync with Neon)
  // ----------------------------------------------------
  const addNews = async (newsItem: NewsItem) => {
    const saved = await authFetch('/api/news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newsItem),
    });
    setNews((prev) => [saved, ...prev.filter((n) => n.slug !== saved.slug)]);
    await refreshFromDatabase();
  };

  const updateNews = async (slug: string, updated: Partial<NewsItem>) => {
    const saved = await authFetch(`/api/news/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
    setNews((prev) => prev.map((n) => (n.slug === slug ? saved : n)));
    await refreshFromDatabase();
  };

  const deleteNews = async (slug: string) => {
    await authFetch(`/api/news/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    setNews((prev) => prev.filter((n) => n.slug !== slug));
    await refreshFromDatabase();
  };

  // ----------------------------------------------------
  // Partner Actions (Authenticated Sync with Neon)
  // ----------------------------------------------------
  const addPartner = async (partner: PartnerItem) => {
    const saved = await authFetch('/api/partners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partner),
    });
    setPartners((prev) => [...prev, saved]);
    await refreshFromDatabase();
  };

  const updatePartner = async (id: string, updated: Partial<PartnerItem>) => {
    const saved = await authFetch(`/api/partners/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
    setPartners((prev) => prev.map((item) => (item.id === id ? saved : item)));
    await refreshFromDatabase();
  };

  const deletePartner = async (id: string) => {
    await authFetch(`/api/partners/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    setPartners((prev) => prev.filter((item) => item.id !== id));
    await refreshFromDatabase();
  };

  const resetToDefaults = () => {
    setProjects(projectsData);
    setNews(newsData);
    setPartners(partnersList);
    try {
      localStorage.removeItem(STORAGE_KEYS.PROJECTS);
      localStorage.removeItem(STORAGE_KEYS.NEWS);
      localStorage.removeItem(STORAGE_KEYS.PARTNERS);
    } catch {
      // ignore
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
