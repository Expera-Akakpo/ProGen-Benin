import React from 'react';

interface SectionTitleProps {
  kicker?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({
  kicker,
  title,
  description,
  align = 'left',
  className = '',
}) => {
  const isCenter = align === 'center';

  return (
    <div className={`mb-8 sm:mb-12 ${isCenter ? 'text-center mx-auto max-w-2xl' : 'max-w-3xl'} ${className}`}>
      {kicker && (
        <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#1B2A5E]/80 mb-2">
          {kicker}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2A5E] leading-tight">
        {title}
      </h2>
      <div
        className={`w-12 h-1 bg-[#F2E3C6] mt-3 mb-4 rounded-xs ${
          isCenter ? 'mx-auto' : ''
        }`}
      />
      {description && (
        <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
};
