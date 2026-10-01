import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Heart } from 'lucide-react';

export const FloatingDonateButton: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleClick = () => {
    if (location.pathname === '/soutenir') {
      const el = document.getElementById('faire-un-don');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate('/soutenir#faire-un-don');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        type="button"
        onClick={handleClick}
        aria-label="Faire un don à ProGen Bénin"
        title="Faire un don"
        className="group relative flex items-center justify-center w-14 h-14 sm:w-15 sm:h-15 bg-[#1B2A5E] hover:bg-[#131F45] text-[#F2E3C6] rounded-full shadow-xl hover:shadow-2xl border-2 border-[#F2E3C6] transition-all duration-300 cursor-pointer focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-[#F2E3C6]/60 active:scale-95"
      >
        {/* Subtle decorative pulsing ring */}
        <span className="absolute -inset-1 rounded-full bg-[#F2E3C6]/20 animate-ping opacity-75 pointer-events-none" />

        {/* Heart Icon centered - only the heart icon */}
        <Heart
          size={24}
          className="fill-[#F2E3C6] stroke-[#F2E3C6] transition-transform duration-300 group-hover:scale-115"
        />

        {/* Accessible tooltip on hover */}
        <span className="absolute right-full mr-3 px-3 py-1.5 bg-[#131F45] text-white text-xs font-semibold rounded-[4px] shadow-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap hidden sm:block">
          Faire un don
        </span>
      </button>
    </div>
  );
};

