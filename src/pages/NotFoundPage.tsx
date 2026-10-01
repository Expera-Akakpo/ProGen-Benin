import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="py-24 bg-white min-h-[60vh] flex items-center justify-center">
      <div className="max-w-md mx-auto px-4 text-center space-y-4">
        <span className="text-4xl font-extrabold text-[#1B2A5E] tracking-tight">404</span>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">Page introuvable</h1>
        <p className="text-sm text-[#4A4A4A] leading-relaxed">
          La page que vous recherchez n'existe pas ou a été déplacée. Veuillez utiliser la navigation principale ou revenir à la page d'accueil.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-block px-6 py-2.5 bg-[#1B2A5E] hover:bg-[#131F45] text-white text-sm font-semibold rounded-[4px] transition-colors"
          >
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
};
