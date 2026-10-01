import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '../common/Logo';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'Accueil', to: '/' },
    { label: 'Actualités', to: '/actualites' },
    { label: 'À propos', to: '/a-propos' },
    { label: 'Projets', to: '/projets' },
    { label: 'Soutenir', to: '/soutenir' },
    { label: 'Partenaires', to: '/partenaires' },
    { label: 'Contacts', to: '/contacts' },
  ];

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[#E5E5E5] shadow-xs">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo Zone */}
          <div className="shrink-0 flex items-center">
            <Logo variant="dark" />
          </div>

          {/* Desktop Navigation Links (exact order 1 to 7) */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {navLinks.map((link) => {
              const isActive =
                link.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(link.to);

              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={`py-1 transition-colors relative hover:text-[#1B2A5E] ${
                    isActive
                      ? 'text-[#1B2A5E] font-bold after:absolute after:bottom-[-4px] after:left-0 after:right-0 after:h-[2px] after:bg-[#1B2A5E]'
                      : 'text-[#4A4A4A]'
                  }`}
                >
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Primary Action Button & Admin */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              to="/admin"
              className="p-2 text-stone-500 hover:text-[#1B2A5E] hover:bg-[#F7F7F5] rounded-[4px] transition-colors"
              title="Console d'administration"
              aria-label="Console d'administration"
            >
              <span className="sr-only">Administration</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </Link>
            <Link
              to="/soutenir#faire-un-don"
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors shadow-xs whitespace-nowrap"
            >
              Faire un don
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/soutenir#faire-un-don"
              className="sm:hidden px-3 py-1.5 text-xs font-semibold text-white bg-[#1B2A5E] rounded-[4px]"
            >
              Don
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#1B2A5E] hover:bg-[#F7F7F5] rounded-[4px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#1B2A5E]"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu de navigation'}
            >
              {mobileMenuOpen ? <X size={22} strokeWidth={1.75} /> : <Menu size={22} strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5E5E5] bg-white px-4 pt-3 pb-6 shadow-md">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const isActive =
                link.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(link.to);

              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMenu}
                  className={`px-3 py-2.5 text-base rounded-[4px] transition-colors ${
                    isActive
                      ? 'bg-[#F2E3C6]/50 text-[#1B2A5E] font-bold'
                      : 'text-[#1A1A1A] hover:bg-[#F7F7F5]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-4 mt-2 border-t border-[#E5E5E5]">
              <Link
                to="/soutenir#faire-un-don"
                onClick={closeMenu}
                className="w-full inline-flex items-center justify-center px-4 py-3 text-base font-semibold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors"
              >
                Faire un don
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
