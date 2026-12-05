import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { ScrollToTop } from './components/common/ScrollToTop';
import { SeoManager } from './components/common/SeoManager';
import { FloatingDonateButton } from './components/common/FloatingDonateButton';
import { HomePage } from './pages/HomePage';
import { NewsPage } from './pages/NewsPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { AboutPage } from './pages/AboutPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { DonatePage } from './pages/DonatePage';
import { PartnersPage } from './pages/PartnersPage';
import { ContactsPage } from './pages/ContactsPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <BrowserRouter>
          <ScrollToTop />
          <SeoManager />
          <div className="flex flex-col min-h-screen bg-white text-[#1A1A1A] relative">
            <Header />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/actualites" element={<NewsPage />} />
                <Route path="/actualites/:slug" element={<NewsDetailPage />} />
                <Route path="/a-propos" element={<AboutPage />} />
                <Route path="/projets" element={<ProjectsPage />} />
                <Route path="/projets/:slug" element={<ProjectDetailPage />} />
                <Route path="/soutenir" element={<DonatePage />} />
                <Route path="/partenaires" element={<PartnersPage />} />
                <Route path="/contacts" element={<ContactsPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/espace-admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />

            {/* Floating Donate Bubble visible across all pages */}
            <FloatingDonateButton />
          </div>
        </BrowserRouter>
      </DataProvider>
    </AuthProvider>
  );
}
