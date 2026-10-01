import React from 'react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className = '' }) => {
  return (
    <nav aria-label="Fil d'Ariane" className={`py-3 text-sm text-[#4A4A4A] ${className}`}>
      <ol className="flex items-center flex-wrap gap-2">
        <li>
          <Link to="/" className="text-[#1B2A5E] hover:underline transition-colors font-medium">
            Accueil
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-2">
              <span className="text-stone-400 select-none" aria-hidden="true">
                /
              </span>
              {isLast || !item.to ? (
                <span className="text-[#1A1A1A] font-medium truncate max-w-[280px] sm:max-w-md" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="text-[#1B2A5E] hover:underline transition-colors">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
