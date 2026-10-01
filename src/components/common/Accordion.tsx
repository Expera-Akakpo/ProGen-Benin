import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionItem {
  id: string;
  number?: string;
  title: string;
  description: string;
  actions: string[];
  impactOrObjective?: string;
}

interface AccordionProps {
  items: AccordionItem[];
  defaultOpenIndex?: number;
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  items,
  defaultOpenIndex = 0,
  className = '',
}) => {
  const [openIndices, setOpenIndices] = useState<number[]>([defaultOpenIndex]);

  const toggle = (index: number) => {
    if (openIndices.includes(index)) {
      setOpenIndices(openIndices.filter((i) => i !== index));
    } else {
      setOpenIndices([...openIndices, index]);
    }
  };

  return (
    <div className={`divide-y divide-[#E5E5E5] border-y border-[#E5E5E5] ${className}`}>
      {items.map((item, index) => {
        const isOpen = openIndices.includes(index);
        return (
          <div key={item.id} id={`domaine-${item.id}`} className="py-4 scroll-mt-24">
            <button
              type="button"
              onClick={() => toggle(index)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between text-left py-2 gap-4 group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#1B2A5E]"
            >
              <div className="flex items-center gap-3">
                {item.number && (
                  <span className="text-xs font-bold text-[#1B2A5E] bg-[#F2E3C6] px-2 py-0.5 rounded-[4px] tabular-nums shrink-0">
                    {item.number}
                  </span>
                )}
                <h3 className="text-base sm:text-lg font-bold text-[#1B2A5E] group-hover:text-[#131F45] transition-colors">
                  {item.title}
                </h3>
              </div>
              <ChevronDown
                size={18}
                strokeWidth={1.75}
                className={`text-[#1B2A5E] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {isOpen && (
              <div className="pt-3 pb-2 pl-0 sm:pl-9 pr-2">
                <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed mb-4">
                  {item.description}
                </p>

                {item.actions && item.actions.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                      Nos actions concrètes :
                    </h4>
                    <ul className="space-y-2">
                      {item.actions.map((act, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-[#1A1A1A]">
                          <span className="text-[#1B2A5E] font-bold select-none leading-tight" aria-hidden="true">
                            •
                          </span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.impactOrObjective && (
                  <div className="bg-[#F7F7F5] border-l-2 border-[#1B2A5E] p-3 rounded-r-lg">
                    <p className="text-xs sm:text-sm font-semibold text-[#1B2A5E] italic">
                      {item.impactOrObjective}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
