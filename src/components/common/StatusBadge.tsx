import React from 'react';
import { ProjectStatus } from '../../data/projects';

interface StatusBadgeProps {
  status: ProjectStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  let label = 'En cours';
  let colorClasses = 'bg-[#E8F0F8] text-[#2E6DA4]';

  switch (status) {
    case 'termine':
      label = 'Terminé';
      colorClasses = 'bg-[#E7F3EC] text-[#2E7D5B]';
      break;
    case 'a-venir':
      label = 'À venir';
      colorClasses = 'bg-[#FBF0E2] text-[#C97A2B]';
      break;
    case 'en-cours':
    default:
      label = 'En cours';
      colorClasses = 'bg-[#E8F0F8] text-[#2E6DA4]';
      break;
  }

  return (
    <span
      className={`inline-block text-[11px] font-semibold uppercase tracking-[0.05em] px-2.5 py-1 rounded-[4px] leading-none whitespace-nowrap ${colorClasses} ${className}`}
    >
      {label}
    </span>
  );
};
