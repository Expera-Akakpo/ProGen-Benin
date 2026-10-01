import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SectionTitle } from '../components/common/SectionTitle';
import { DonationForm } from '../components/donation/DonationForm';

export const DonatePage: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#faire-un-don') {
      const el = document.getElementById('faire-un-don');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [location]);

  return (
    <div className="py-8 bg-white min-h-[70vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Soutenir' }]} />

        {/* Introduction Header */}
        <div className="mt-4 mb-10 max-w-3xl">
          <SectionTitle
            kicker="Agir avec nous"
            title="Soutenir ProGen Bénin"
            description="Votre soutien permet à ProGen Bénin d'offrir à chaque enfant, chaque jeune et chaque femme les outils concrets pour apprendre, entreprendre et devenir acteur du changement dans sa communauté."
          />
          <div>
            <Link
              to="/a-propos"
              className="text-xs sm:text-sm font-semibold text-[#1B2A5E] hover:underline"
            >
              Pourquoi soutenir notre démarche ? Découvrir notre approche →
            </Link>
          </div>
        </div>

        {/* Two Visible Pillars Side by Side (Desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Pillar 1: Don Financier */}
          <div className="p-6 sm:p-8 bg-[#F7F7F5] border border-[#E5E5E5] rounded-xl shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-3 h-3 rounded-full bg-[#1B2A5E]" aria-hidden="true" />
                <h3 className="text-xl font-bold text-[#1B2A5E]">Don financier</h3>
              </div>
              <p className="text-sm text-[#4A4A4A] leading-relaxed mb-4">
                Contribuez ponctuellement ou mensuellement pour financer les kits scolaires, équiper les ateliers STEM et former les jeunes filles en milieu rural.
              </p>
              <ul className="text-xs text-[#1A1A1A] space-y-2 mb-6">
                <li className="flex items-center gap-2">
                  <span className="text-[#1B2A5E] font-bold">•</span>
                  <span><strong>5 000 FCFA :</strong> un kit scolaire complet pour un écolier de brousse</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#1B2A5E] font-bold">•</span>
                  <span><strong>25 000 FCFA :</strong> formation d'une fille aux serviettes lavables (LCA)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#1B2A5E] font-bold">•</span>
                  <span><strong>50 000 FCFA :</strong> appui mensuel au parrainage d'un orphelin</span>
                </li>
              </ul>
            </div>
            <a
              href="#faire-un-don"
              className="inline-block text-center px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-lg transition-colors"
            >
              Remplir le formulaire financier ↓
            </a>
          </div>

          {/* Pillar 2: Don en nature */}
          <div className="p-6 sm:p-8 bg-[#F2E3C6] border border-[#d9c49a] rounded-xl shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-3 h-3 rounded-full bg-[#1B2A5E]" aria-hidden="true" />
                <h3 className="text-xl font-bold text-[#1B2A5E]">Don en nature</h3>
              </div>
              <p className="text-sm text-[#4A4A4A] leading-relaxed mb-4">
                Offrez du matériel, des fournitures ou des services professionnels pour renforcer l'équipement de nos centres et des écoles partenaires.
              </p>
              <ul className="text-xs text-[#1A1A1A] space-y-2 mb-6">
                <li className="flex items-center gap-2">
                  <span className="text-[#1B2A5E] font-bold">•</span>
                  <span>Manuels scolaires, dictionnaires et livres de jeunesse</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#1B2A5E] font-bold">•</span>
                  <span>Ordinateurs portables reconditionnés, tablettes éducatives</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#1B2A5E] font-bold">•</span>
                  <span>Tissus en coton, mercerie, machines à coudre artisanales</span>
                </li>
              </ul>
            </div>
            <a
              href="#faire-un-don"
              className="inline-block text-center px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1B2A5E] bg-white border border-[#1B2A5E] hover:bg-stone-50 rounded-lg transition-colors"
            >
              Proposer un don en nature ↓
            </a>
          </div>
        </div>

        {/* Comprehensive Form Section */}
        <div className="mb-16">
          <div className="mb-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-1">
              Formulaire officiel
            </span>
            <h2 className="text-2xl font-bold text-[#1B2A5E]">
              Formulaire de promesse de don
            </h2>
            <p className="text-xs sm:text-sm text-[#4A4A4A] mt-1">
              Sélectionnez vos options ci-dessous. Le formulaire s'adapte automatiquement à votre choix.
            </p>
          </div>

          <DonationForm />
        </div>

        {/* 5.2 — Autres façons de soutenir */}
        <div className="pt-10 border-t border-[#E5E5E5] mb-12">
          <h3 className="text-xl font-bold text-[#1B2A5E] mb-6">
            Autres façons de vous engager
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-white border border-[#E5E5E5] rounded-xl space-y-2 shadow-xs">
              <h4 className="font-bold text-[#1B2A5E]">Devenir bénévole</h4>
              <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                Apportez vos compétences en animation scolaire, mentorat STEM, logistique ou communication de terrain.
              </p>
              <div className="pt-2">
                <Link
                  to="/contacts"
                  className="text-xs font-bold text-[#1B2A5E] hover:underline"
                >
                  Rejoindre l'équipe bénévole →
                </Link>
              </div>
            </div>

            <div className="p-5 bg-white border border-[#E5E5E5] rounded-xl space-y-2 shadow-xs">
              <h4 className="font-bold text-[#1B2A5E]">Devenir partenaire</h4>
              <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                Vous représentez une entreprise, une fondation ou une ONG ? Co-construisons des programmes durables.
              </p>
              <div className="pt-2">
                <Link
                  to="/partenaires"
                  className="text-xs font-bold text-[#1B2A5E] hover:underline"
                >
                  Découvrir nos partenariats →
                </Link>
              </div>
            </div>

            <div className="p-5 bg-white border border-[#E5E5E5] rounded-xl space-y-2 shadow-xs">
              <h4 className="font-bold text-[#1B2A5E]">Parrainer un enfant</h4>
              <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                Prenez en charge l'année scolaire et le soutien alimentaire d'un élève orphelin ou vulnérable.
              </p>
              <div className="pt-2">
                <Link
                  to="/projets/parrainage"
                  className="text-xs font-bold text-[#1B2A5E] hover:underline"
                >
                  Programme de parrainage →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 5.3 — Transparence */}
        <div className="p-6 bg-[#F7F7F5] border border-[#E5E5E5] rounded-[6px] text-xs sm:text-sm text-[#4A4A4A] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            <strong className="text-[#1A1A1A]">Transparence et responsabilité :</strong> Chaque don est utilisé de manière responsable et scrupuleusement documenté dans nos rapports d'activité financiers et moraux.
          </p>
          <Link
            to="/actualites"
            className="text-xs font-bold text-[#1B2A5E] hover:underline whitespace-nowrap"
          >
            Consulter les comptes-rendus de terrain →
          </Link>
        </div>
      </div>
    </div>
  );
};
