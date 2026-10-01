import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { siteImages } from '../../assets/images';

interface HeroSlide {
  id: string;
  image: string;
  imageAlt: string;
  title: string;
  highlight: string;
  subtitle: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
}

export const Hero: React.FC = () => {
  const slides: HeroSlide[] = [
    {
      id: 'slide-education',
      image: siteImages.hero,
      imageAlt: 'Élèves et enseignant dans une classe rurale au Bénin',
      title: 'Chaque enfant ',
      highlight: 'apprend.',
      subtitle:
        "ProGen Bénin œuvre pour l'éducation, le leadership et l'autonomisation des filles, des jeunes et des communautés rurales au Bénin.",
      primaryButtonText: 'Découvrir nos projets',
      primaryButtonLink: '/projets',
      secondaryButtonText: 'Nous soutenir',
      secondaryButtonLink: '/soutenir',
    },
    {
      id: 'slide-jeunesse',
      image: siteImages.stem,
      imageAlt: 'Jeunes filles béninoises participant à un atelier STEM et numérique',
      title: 'Chaque jeune ',
      highlight: 'innove.',
      subtitle:
        'Nous développons des programmes en STEM, numérique et entrepreneuriat pour préparer la nouvelle génération à devenir actrice du changement.',
      primaryButtonText: 'Voir nos programmes',
      primaryButtonLink: '/projets',
      secondaryButtonText: 'Nous soutenir',
      secondaryButtonLink: '/soutenir',
    },
    {
      id: 'slide-femmes',
      image: siteImages.hygiene,
      imageAlt: "Femmes et adolescentes lors d'un atelier d'autonomisation et couture au Bénin",
      title: 'Chaque femme ',
      highlight: "s'élève.",
      subtitle:
        "De l'alphabétisation à l'entrepreneuriat, nous accompagnons les femmes rurales vers l'autonomie et la résilience communautaire.",
      primaryButtonText: 'Découvrir nos actions',
      primaryButtonLink: '/projets',
      secondaryButtonText: 'Nous soutenir',
      secondaryButtonLink: '/soutenir',
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  // Automatic fade rotation every 7 seconds (6 to 8 seconds range)
  useEffect(() => {
    if (isPaused) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      nextSlide();
    }, 7000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, nextSlide]);

  return (
    <section
      className="relative min-h-[60vh] lg:min-h-[70vh] flex items-center py-20 sm:py-24 lg:py-32 overflow-hidden bg-[#1B2A5E]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="Présentation des piliers de l'ONG ProGen Bénin"
    >
      {/* Slides with Cross-Fade Transition */}
      {slides.map((slide, index) => {
        const isActive = index === currentIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* Background Image corresponding to the slide theme */}
            <img
              src={slide.image}
              alt={slide.imageAlt}
              loading={index === 0 ? 'eager' : 'lazy'}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />

            {/* Light Dark Overlay (40% opacity maximum to keep photo visible while ensuring high text readability) */}
            <div className="absolute inset-0 bg-black/40" />

            {/* Text Container Aligned to the Left */}
            <div className="relative z-10 h-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center">
              <div className="max-w-[700px] text-left space-y-6">
                {/* H1 Main Title */}
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-[1.15] tracking-tight">
                  {slide.title}
                  <span className="text-[#F2E3C6]">{slide.highlight}</span>
                </h1>

                {/* Subtitle */}
                <p className="text-lg md:text-xl text-white/95 leading-relaxed max-w-[650px]">
                  {slide.subtitle}
                </p>

                {/* Two buttons side by side */}
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  {/* Button 1: Filled beige with navy text */}
                  <Link
                    to={slide.primaryButtonLink}
                    className="px-6 py-3 text-base font-bold bg-[#F2E3C6] text-[#1B2A5E] hover:bg-[#e7d5b1] rounded-xl transition-colors shadow-xs"
                  >
                    {slide.primaryButtonText}
                  </Link>

                  {/* Button 2: Thin white border outline with white text */}
                  <Link
                    to={slide.secondaryButtonLink}
                    className="px-6 py-3 text-base font-semibold text-white border border-white hover:bg-white/10 rounded-xl transition-colors"
                  >
                    {slide.secondaryButtonText}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Discrete Pagination Dots Centered at the Bottom */}
      <div className="absolute bottom-6 sm:bottom-8 left-0 right-0 z-20 flex items-center justify-center gap-3">
        {slides.map((s, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`Aller au slide ${idx + 1} : ${s.title}${s.highlight}`}
              className={`transition-all duration-300 rounded-full cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white ${
                isActive
                  ? 'w-3 h-3 bg-white scale-110 shadow-xs'
                  : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
};
