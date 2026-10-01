import React from 'react';
import { StatItem } from '../../data/stats';

interface StatBlockProps {
  stat: StatItem;
  theme?: 'dark' | 'light'; // dark = navy bg with beige figures, light = white bg
}

export const StatBlock: React.FC<StatBlockProps> = ({ stat, theme = 'dark' }) => {
  const isDark = theme === 'dark';

  return (
    <div className="flex flex-col text-left py-2">
      <span
        className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight tabular-nums mb-2 ${
          isDark ? 'text-[#F2E3C6]' : 'text-[#1B2A5E]'
        }`}
      >
        {stat.figure}
      </span>
      <p
        className={`text-sm sm:text-base font-semibold leading-snug ${
          isDark ? 'text-white' : 'text-[#1A1A1A]'
        }`}
      >
        {stat.label}
      </p>
      {stat.detail && (
        <span
          className={`text-xs mt-1.5 leading-normal ${
            isDark ? 'text-[#F2E3C6]/80' : 'text-[#4A4A4A]'
          }`}
        >
          {stat.detail}
        </span>
      )}
    </div>
  );
};
