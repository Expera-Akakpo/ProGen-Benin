import React from 'react';
import { Link } from 'react-router-dom';
import { ProgramDomain } from '../../data/programs';

interface ProgramCardProps {
  program: ProgramDomain;
  className?: string;
}

export const ProgramCard: React.FC<ProgramCardProps> = ({ program, className = '' }) => {
  return (
    <article
      className={`group bg-white border border-[#E5E5E5] rounded-xl p-6 flex flex-col transition-all duration-200 hover:border-[#1B2A5E]/40 hover:shadow-md ${className}`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-[#1B2A5E] bg-[#F2E3C6]/60 px-2.5 py-1 rounded-md tabular-nums">
          {program.number}
        </span>
        <span className="text-xs text-stone-600 font-medium">Domaine clé</span>
      </div>

      <h3 className="text-lg font-bold text-[#1B2A5E] group-hover:text-[#131F45] leading-snug mb-3">
        {program.title}
      </h3>

      <p className="text-sm text-[#4A4A4A] leading-relaxed mb-5">
        {program.shortDescription}
      </p>

      <div className="mt-auto pt-2">
        <Link
          to={`/a-propos#domaine-${program.id}`}
          className="inline-flex items-center text-sm font-semibold text-[#1B2A5E] hover:underline"
        >
          <span>Découvrir les actions</span>
          <span className="ml-1 text-base leading-none" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </article>
  );
};
