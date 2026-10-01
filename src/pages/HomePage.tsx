import React from 'react';
import { Link } from 'react-router-dom';
import { Hero } from '../components/home/Hero';
import { SectionTitle } from '../components/common/SectionTitle';
import { ProjectCard } from '../components/projects/ProjectCard';
import { NewsCard } from '../components/news/NewsCard';
import { ProgramCard } from '../components/programs/ProgramCard';
import { StatBlock } from '../components/common/StatBlock';
import { PartnerCard } from '../components/partners/PartnerCard';
import { useData } from '../context/DataContext';
import { interventionDomains } from '../data/programs';
import { impactStats } from '../data/stats';

export const HomePage: React.FC = () => {
  const { projects, news, partners } = useData();

  // 3 featured projects from dynamic context
  const featuredProjects = projects.slice(0, 3);
  // 3 latest news from dynamic context
  const latestNews = news.slice(0, 3);
  // 6 partners for the home page showcase
  const showcasePartners = partners.slice(0, 6);

  return (
    <div>
      {/* 1. SECTION HERO (Sobre, institutionnelle et professionnelle) */}
      <Hero />

      {/* 2. QUI SOMMES-NOUS (Fond Blanc) */}
      <section className="py-14 sm:py-18 bg-white border-b border-[#E5E5E5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <SectionTitle
              kicker="Présentation de l'organisation"
              title="Une action de proximité ancrée dans les terroirs du Bénin"
            />
            <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed mb-6">
              ProGen Bénin est une organisation engagée dans la promotion de l'éducation, du leadership et de l'autonomisation des filles, des jeunes et des communautés rurales au Bénin. Nous développons des programmes innovants qui renforcent les compétences essentielles : STEM, numérique, entrepreneuriat, inclusion et résilience communautaire.
            </p>
            <div>
              <Link
                to="/a-propos"
                className="inline-flex items-center text-sm font-bold text-[#1B2A5E] hover:underline"
              >
                <span>En savoir plus sur notre mission et notre vision</span>
                <span className="ml-1 text-base" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. NOS DOMAINES D'INTERVENTION (Fond Beige) */}
      <section className="py-14 sm:py-20 bg-[#F2E3C6] border-b border-[#d9c49a]/60">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            kicker="Piliers d'intervention"
            title="Nos domaines d'action prioritaires"
            description="Six axes stratégiques complémentaires conçus pour apporter des réponses concrètes et durables aux défis éducatifs et sociaux en milieu rural."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {interventionDomains.map((program) => (
              <ProgramCard key={program.id} program={program} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. NOS CHIFFRES (Fond Bleu Marine, chiffres en beige) */}
      <section className="py-14 sm:py-18 bg-[#1B2A5E] text-white border-b border-[#131F45]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-left">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#F2E3C6] block mb-2">
              Impact & Résultats mesurables
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Notre impact sur le terrain
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 divide-y sm:divide-y-0 sm:divide-x divide-white/15">
            {impactStats.map((stat, idx) => (
              <div key={stat.id} className={idx > 0 ? 'sm:pl-6 pt-6 sm:pt-0' : ''}>
                <StatBlock stat={stat} theme="dark" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PROJETS À LA UNE (Fond Blanc) */}
      <section className="py-14 sm:py-20 bg-white border-b border-[#E5E5E5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <SectionTitle
              kicker="Actions en cours & programmes phares"
              title="Projets à la une"
              description="Découvrez quelques-unes de nos réalisations directes auprès des élèves, jeunes filles et communautés."
              className="mb-0"
            />
            <Link
              to="/projets"
              className="inline-flex items-center text-sm font-bold text-[#1B2A5E] hover:underline whitespace-nowrap self-start sm:self-auto"
            >
              <span>Voir tous les projets</span>
              <span className="ml-1 text-base" aria-hidden="true">
                →
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. DERNIÈRES ACTUALITÉS (Fond Gris Clair) */}
      <section className="py-14 sm:py-20 bg-[#F7F7F5] border-b border-[#E5E5E5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <SectionTitle
              kicker="Vie de l'organisation"
              title="Dernières actualités"
              description="Informations de terrain, bilans d'ateliers et communiqués officiels."
              className="mb-0"
            />
            <Link
              to="/actualites"
              className="inline-flex items-center text-sm font-bold text-[#1B2A5E] hover:underline whitespace-nowrap self-start sm:self-auto"
            >
              <span>Toutes les actualités</span>
              <span className="ml-1 text-base" aria-hidden="true">
                →
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestNews.map((n) => (
              <NewsCard key={n.slug} news={n} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. SOUTENEZ PROGEN BÉNIN (Fond Beige) */}
      <section className="py-14 sm:py-18 bg-[#F2E3C6] border-b border-[#d9c49a]/60">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B2A5E]/80 block mb-2">
              Solidarité & Mobilisation
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2A5E] mb-4">
              Soutenez l'action de ProGen Bénin
            </h2>
            <p className="text-base text-[#4A4A4A] leading-relaxed mb-6">
              Votre générosité permet de financer les kits scolaires, d'organiser les ateliers STEM et de couture, et de garantir le parrainage d'enfants en situation de grande précarité. Chaque don, qu'il soit financier ou en matériel didactique, a un impact direct sur le terrain.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/soutenir#faire-un-don"
                className="px-6 py-3 text-sm sm:text-base font-bold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors shadow-xs"
              >
                Faire un don financier
              </Link>
              <Link
                to="/soutenir#faire-un-don"
                className="px-6 py-3 text-sm sm:text-base font-semibold text-[#1B2A5E] bg-white border border-[#1B2A5E] hover:bg-stone-50 rounded-[4px] transition-colors"
              >
                Faire un don en nature
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. BANDEAU PARTENAIRES (Bas de page, cliquable avec logos) */}
      <section className="py-12 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-1">
              Écosystème & Partenariats
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-[#1B2A5E]">
              Ils collaborent avec ProGen Bénin
            </h3>
            <p className="text-xs text-[#4A4A4A] mt-1">
              Cliquez sur un partenaire pour visiter son site officiel.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {showcasePartners.map((partner) => (
              <PartnerCard key={partner.id} partner={partner} />
            ))}
          </div>

          <div className="text-center mt-8">
            <Link
              to="/partenaires"
              className="text-xs sm:text-sm font-bold text-[#1B2A5E] hover:underline"
            >
              Découvrir l'ensemble de nos partenariats et typologies de collaboration →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
