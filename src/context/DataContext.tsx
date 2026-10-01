import React, { createContext, useContext, useState, useEffect } from 'react';
import { Project, projectsData } from '../data/projects';
import { NewsItem, newsData } from '../data/news';
import { PartnerItem, partnersList } from '../data/partners';

interface DataContextType {
  projects: Project[];
  news: NewsItem[];
  partners: PartnerItem[];

  // Projects CRUD
  addProject: (project: Project) => void;
  updateProject: (slug: string, updated: Partial<Project>) => void;
  deleteProject: (slug: string) => void;

  // News CRUD
  addNews: (newsItem: NewsItem) => void;
  updateNews: (slug: string, updated: Partial<NewsItem>) => void;
  deleteNews: (slug: string) => void;

  // Partners CRUD
  addPartner: (partner: PartnerItem) => void;
  updatePartner: (id: string, updated: Partial<PartnerItem>) => void;
  deletePartner: (id: string) => void;

  // Reset
  resetToDefaults: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PROJECTS: 'progen_projects_v1',
  NEWS: 'progen_news_v1',
  PARTNERS: 'progen_partners_v1',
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

  // Save to localStorage when state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    } catch (e) {
      console.error('Failed to save projects to localStorage', e);
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(news));
    } catch (e) {
      console.error('Failed to save news to localStorage', e);
    }
  }, [news]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PARTNERS, JSON.stringify(partners));
    } catch (e) {
      console.error('Failed to save partners to localStorage', e);
    }
  }, [partners]);

  // Project Actions
  const addProject = (project: Project) => {
    setProjects((prev) => [project, ...prev]);
  };

  const updateProject = (slug: string, updated: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) => (p.slug === slug ? { ...p, ...updated } : p))
    );
  };

  const deleteProject = (slug: string) => {
    setProjects((prev) => prev.filter((p) => p.slug !== slug));
  };

  // News Actions
  const addNews = (newsItem: NewsItem) => {
    setNews((prev) => [newsItem, ...prev]);
  };

  const updateNews = (slug: string, updated: Partial<NewsItem>) => {
    setNews((prev) =>
      prev.map((n) => (n.slug === slug ? { ...n, ...updated } : n))
    );
  };

  const deleteNews = (slug: string) => {
    setNews((prev) => prev.filter((n) => n.slug !== slug));
  };

  // Partner Actions
  const addPartner = (partner: PartnerItem) => {
    setPartners((prev) => [...prev, partner]);
  };

  const updatePartner = (id: string, updated: Partial<PartnerItem>) => {
    setPartners((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );
  };

  const deletePartner = (id: string) => {
    setPartners((prev) => prev.filter((item) => item.id !== id));
  };

  // Reset helper
  const resetToDefaults = () => {
    localStorage.removeItem(STORAGE_KEYS.PROJECTS);
    localStorage.removeItem(STORAGE_KEYS.NEWS);
    localStorage.removeItem(STORAGE_KEYS.PARTNERS);
    setProjects(projectsData);
    setNews(newsData);
    setPartners(partnersList);
  };

  return (
    <DataContext.Provider
      value={{
        projects,
        news,
        partners,
        addProject,
        updateProject,
        deleteProject,
        addNews,
        updateNews,
        deleteNews,
        addPartner,
        updatePartner,
        deletePartner,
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
