import React from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark'; // 'light' for dark background, 'dark' for light background
  layout?: 'horizontal' | 'vertical';
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  variant = 'dark',
  layout = 'horizontal',
  showTagline = false,
}) => {
  const isLight = variant === 'light';
  const isVertical = layout === 'vertical';

  return (
    <Link
      to="/"
      className={`inline-flex ${
        isVertical ? 'flex-col items-center text-center' : 'items-center'
      } gap-3 group transition-opacity hover:opacity-95 ${className}`}
      aria-label="Accueil ProGen Bénin"
    >
      {/* Official Circular Medallion */}
      <div
        className={`relative ${
          isVertical ? 'w-16 h-16' : 'w-11 h-11'
        } shrink-0 rounded-full overflow-hidden border-2 border-[#1A1A1A] shadow-xs bg-[#F2E3C6]`}
      >
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Warm Beige Circle Background */}
          <circle cx="100" cy="100" r="95" fill="#F2E3C6" />
          
          {/* Navy Blue Adult Hand */}
          <path
            d="M 64 162 C 60 148, 58 135, 56 122 C 54 116, 42 110, 40 102 C 38 94, 46 92, 54 99 C 60 104, 68 114, 71 114 C 71 105, 68 76, 71 62 C 73 53, 81 54, 82 63 C 84 76, 85 95, 87 97 C 88 95, 93 57, 98 47 C 101 40, 109 41, 109 50 C 110 65, 110 88, 112 92 C 114 90, 120 60, 126 53 C 131 47, 137 51, 137 60 C 136 78, 132 99, 133 103 C 136 98, 142 81, 149 80 C 156 79, 159 87, 156 97 C 151 112, 140 133, 134 150 C 126 168, 102 178, 79 174 Z"
            fill="#1B2A5E"
          />

          {/* Pure White Child Hand */}
          <path
            d="M 86 166 C 84 156, 83 148, 81 140 C 79 135, 71 131, 70 125 C 69 120, 74 119, 79 123 C 83 126, 88 133, 90 133 C 90 127, 88 108, 90 99 C 91 93, 97 94, 98 100 C 99 108, 100 121, 101 122 C 102 121, 105 96, 108 89 C 110 84, 115 85, 115 91 C 116 101, 116 116, 117 119 C 118 118, 122 98, 126 93 C 129 89, 133 92, 133 98 C 132 110, 130 124, 131 127 C 133 123, 137 112, 142 111 C 146 110, 148 115, 146 122 C 143 132, 136 146, 132 157 C 127 169, 111 176, 96 173 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      {/* Official Brand Typography: ProGen Bénin */}
      <div className={`flex flex-col ${isVertical ? 'items-center' : 'leading-tight'}`}>
        <span
          className={`font-black tracking-tight ${
            isVertical ? 'text-xl' : 'text-lg md:text-xl'
          } font-sans ${isLight ? 'text-white' : 'text-[#1A1A1A]'}`}
        >
          ProGen <span className={isLight ? 'text-[#F2E3C6]' : 'text-[#1A1A1A]'}>Bénin</span>
        </span>
        {showTagline && (
          <span
            className={`text-xs tracking-wider uppercase font-medium mt-0.5 ${
              isLight ? 'text-[#F2E3C6]/90' : 'text-[#4A4A4A]'
            }`}
          >
            Éduquer · Autonomiser · Transformer
          </span>
        )}
      </div>
    </Link>
  );
};
