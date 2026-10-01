import React from 'react';

export interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

interface FilterBarProps {
  options: FilterOption[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
  ariaLabel?: string;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  options,
  activeId,
  onChange,
  className = '',
  ariaLabel = 'Filtrer les éléments',
}) => {
  return (
    <div
      role="toolbar"
      aria-label={ariaLabel}
      className={`flex flex-wrap items-center gap-1.5 p-1 bg-[#F7F7F5] rounded-md border border-[#E5E5E5] w-fit ${className}`}
    >
      {options.map((opt) => {
        const isActive = opt.id === activeId;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-[4px] transition-colors whitespace-nowrap focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#1B2A5E] ${
              isActive
                ? 'bg-[#1B2A5E] text-white shadow-xs font-semibold'
                : 'text-[#4A4A4A] hover:text-[#1B2A5E] hover:bg-[#EAEAEA]'
            }`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                className={`ml-1.5 text-xs tabular-nums ${
                  isActive ? 'text-[#F2E3C6]' : 'text-stone-500'
                }`}
              >
                ({opt.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
