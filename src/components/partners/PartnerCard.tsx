import React from 'react';
import { ExternalLink } from 'lucide-react';
import { PartnerItem } from '../../data/partners';

interface PartnerCardProps {
  partner: PartnerItem;
  className?: string;
}

export const PartnerCard: React.FC<PartnerCardProps> = ({ partner, className = '' }) => {
  return (
    <a
      href={partner.websiteUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative p-6 bg-white border border-[#E5E5E5] rounded-xl transition-all duration-200 hover:border-[#1B2A5E] hover:shadow-md flex flex-col justify-between focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#1B2A5E] ${className}`}
      aria-label={`Visiter le site web de ${partner.name} (ouvre dans un nouvel onglet)`}
    >
      <div>
        {/* Header with stylized Emblem / Logo */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="w-14 h-14 rounded-lg bg-[#F7F7F5] border border-[#E5E5E5] flex items-center justify-center p-2 group-hover:bg-[#F2E3C6]/40 transition-colors">
            {partner.logoUrl ? (
              <img
                src={partner.logoUrl}
                alt={partner.name}
                className="max-h-full max-w-full object-contain filter grayscale group-hover:grayscale-0 transition-all"
              />
            ) : (
              <div className="text-center">
                <span className="font-extrabold text-sm tracking-tight text-[#1B2A5E]">
                  {partner.acronym || partner.name.slice(0, 3).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-600 bg-[#F7F7F5] px-2.5 py-1 rounded-[3px]">
            {partner.category}
          </span>
        </div>

        {/* Name */}
        <h4 className="text-base sm:text-lg font-bold text-[#1B2A5E] group-hover:text-[#131F45] mb-2 leading-snug">
          {partner.name}
        </h4>

        {/* Description */}
        <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed mb-4">
          {partner.description}
        </p>
      </div>

      {/* External Link indication */}
      <div className="pt-3 border-t border-[#F0F0F0] flex items-center justify-between text-xs text-[#1B2A5E] font-medium">
        <span className="text-stone-500">{partner.location}</span>
        <span className="inline-flex items-center gap-1 font-semibold group-hover:underline">
          <span>Visiter le site</span>
          <ExternalLink size={13} className="shrink-0" />
        </span>
      </div>
    </a>
  );
};
