import React from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SectionTitle } from '../components/common/SectionTitle';
import { Accordion } from '../components/common/Accordion';
import { interventionDomains } from '../data/programs';
import { siteImages } from '../assets/images';

export const AboutPage: React.FC = () => {
  const accordionItems = interventionDomains.map((d) => ({
    id: d.id,
    number: d.number,
    title: d.title,
    description: d.fullDescription,
    actions: d.actions,
    impactOrObjective: d.impactOrObjective,
  }));

  const zones = [
    { name: 'Littoral', focus: 'Formations numériques, bourses scolaires & plaidoyer' },
    { name: 'Atlantique', focus: 'Siège social (Abomey-Calavi), Ganvié, Ouidah, parrainage' },
    { name: 'Borgou', focus: 'Écoles rurales, santé menstruelle & kits scolaires' },
    { name: 'Zou', focus: 'Ateliers LCA, CEG Assanlin, CEG Tindji, persévérance scolaire' },
    { name: 'Couffo', focus: 'Hygiène menstruelle, accès aux fournitures & appui communautaire' },
  ];

  return (
    <div className="py-8 bg-white min-h-[70vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'À propos' }]} />

        {/* Header Title */}
        <div className="mt-4 mb-10">
          <SectionTitle
            kicker="Histoire & Valeurs fondatrices"
            title="À propos de ProGen Bénin"
            description="Prochaine Génération Bénin : bâtir un avenir équitable par l'éducation, le leadership et l'autonomisation."
          />
        </div>

        {/* Bloc 1 — Qui nous sommes */}
        <section className="mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4 text-base sm:text-lg text-[#1A1A1A] leading-relaxed">
              <h3 className="text-xl font-bold text-[#1B2A5E]">Qui nous sommes</h3>
              <p>
                ProGen Bénin est une organisation dédiée à l'éducation, au leadership et à l'autonomisation des filles, des jeunes et des communautés rurales. Nous croyons que chaque enfant, chaque femme et chaque jeune possède un potentiel capable de transformer sa vie et sa communauté lorsque les bonnes opportunités lui sont offertes.
              </p>
              <p>
                Née d'une vision profondément ancrée dans l'équité et l'innovation sociale, ProGen Bénin développe des programmes qui renforcent les compétences essentielles : STEM, numérique, entrepreneuriat, inclusion, développement personnel et mobilisation communautaire. Nous intervenons dans les écoles rurales, accompagnons les enseignants, formons les jeunes filles, soutenons les femmes et engageons les communautés autour de solutions locales, durables et sensibles au genre.
              </p>
              <p>
                Notre travail repose sur une approche participative, inclusive et orientée impact. En collaborant avec des partenaires nationaux et internationaux, nous contribuons à bâtir un Bénin où l'éducation devient un levier de résilience, d'opportunités et de leadership pour tous.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[6px] overflow-hidden border border-[#E5E5E5] bg-[#F7F7F5] shadow-xs">
                <img
                  src={siteImages.community}
                  alt="Équipe et volontaires de ProGen Bénin en échange communautaire"
                  className="w-full aspect-4/3 object-cover"
                />
                <div className="p-4 bg-white border-t border-[#E5E5E5] text-xs text-[#4A4A4A]">
                  <strong className="block text-[#1B2A5E] font-semibold mb-0.5">Présence de terrain :</strong>
                  Des actions concertées avec les familles et les directions d'école pour garantir l'impact pérenne de chaque initiative.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bloc 2 & 3 — Vision & Mission */}
        <section className="mb-14 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Bloc 2 — Notre vision (encadré beige) */}
          <div className="p-6 sm:p-8 bg-[#F2E3C6] border border-[#d9c49a] rounded-xl shadow-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1B2A5E] block mb-2">
              Notre vision
            </span>
            <blockquote className="text-lg sm:text-xl font-bold text-[#1B2A5E] leading-snug">
              « Un pays où chaque enfant apprend, chaque jeune innove et chaque femme s'élève pour devenir actrice du changement. »
            </blockquote>
          </div>

          {/* Bloc 3 — Notre mission */}
          <div className="p-6 sm:p-8 bg-[#F7F7F5] border border-[#E5E5E5] rounded-xl shadow-xs">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1B2A5E] block mb-2">
              Notre mission
            </span>
            <p className="text-base sm:text-lg text-[#1A1A1A] leading-relaxed">
              Créer des opportunités équitables pour chaque enfant, chaque jeune et chaque femme, en offrant des outils concrets pour apprendre, entreprendre et devenir acteur du changement dans sa communauté.
            </p>
          </div>
        </section>

        {/* Bloc 4 — Notre approche */}
        <section className="mb-14 bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 shadow-xs">
          <h3 className="text-xl font-bold text-[#1B2A5E] mb-4">Notre approche</h3>
          <p className="text-sm sm:text-base text-[#4A4A4A] mb-6">
            Pour maximiser l'efficacité de nos interventions, notre démarche repose sur 4 piliers méthodologiques fondamentaux :
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-[#F7F7F5] rounded-lg border-l-3 border-[#1B2A5E]">
              <strong className="block text-sm font-bold text-[#1B2A5E] mb-1">
                Pédagogie inclusive et sensible au genre
              </strong>
              <p className="text-xs sm:text-sm text-[#4A4A4A]">
                Déconstruire les stéréotypes, encourager l'expression des filles et adapter les rythmes aux apprenants à besoins spécifiques.
              </p>
            </div>
            <div className="p-4 bg-[#F7F7F5] rounded-lg border-l-3 border-[#1B2A5E]">
              <strong className="block text-sm font-bold text-[#1B2A5E] mb-1">
                Interventions en écoles et zones enclavées
              </strong>
              <p className="text-xs sm:text-sm text-[#4A4A4A]">
                Prioriser les collèges de brousse et les zones lacustres ou rurales où l'offre d'encadrement périscolaire est faible.
              </p>
            </div>
            <div className="p-4 bg-[#F7F7F5] rounded-lg border-l-3 border-[#1B2A5E]">
              <strong className="block text-sm font-bold text-[#1B2A5E] mb-1">
                Formations pratiques et professionnalisantes
              </strong>
              <p className="text-xs sm:text-sm text-[#4A4A4A]">
                Transmettre des compétences techniques immédiatement applicables (couture LCA, codage STEM, bureautique, gestion de projet).
              </p>
            </div>
            <div className="p-4 bg-[#F7F7F5] rounded-lg border-l-3 border-[#1B2A5E]">
              <strong className="block text-sm font-bold text-[#1B2A5E] mb-1">
                Mobilisation centrée sur le local et le durable
              </strong>
              <p className="text-xs sm:text-sm text-[#4A4A4A]">
                Co-construire avec les chefs de village, les comités de parents et les mairies pour que les acquis subsistent dans le temps.
              </p>
            </div>
          </div>
        </section>

        {/* Bloc 5 — Nos engagements */}
        <section className="mb-14 p-6 sm:p-8 bg-[#1B2A5E] text-white rounded-xl shadow-xs">
          <h3 className="text-xl font-bold text-[#F2E3C6] mb-3">Nos engagements institutionnels</h3>
          <p className="text-base text-stone-200 leading-relaxed max-w-3xl">
            ProGen Bénin collabore avec des partenaires nationaux et internationaux pour étendre son impact, renforcer les capacités locales et inspirer une nouvelle génération de leaders engagés pour un Bénin plus équitable, plus innovant et plus résilient.
          </p>
        </section>

        {/* Bloc 6 — Nos 6 domaines d'intervention (Accordéon détaillé) */}
        <section className="mb-14">
          <div className="mb-6">
            <SectionTitle
              kicker="Architecture des programmes"
              title="Détail de nos domaines d'intervention"
              description="Explorez les objectifs, actions et retombées concrètes de chacun de nos programmes opérationnels."
            />
          </div>
          <Accordion items={accordionItems} defaultOpenIndex={0} />
        </section>

        {/* Bloc 7 — Zones d'intervention */}
        <section className="mb-14 p-6 sm:p-8 bg-[#F7F7F5] border border-[#E5E5E5] rounded-xl shadow-xs">
          <h3 className="text-xl font-bold text-[#1B2A5E] mb-2">Zones d'intervention</h3>
          <p className="text-sm text-[#4A4A4A] mb-5">
            Présence nationale avec une concentration active sur cinq départements stratégiques du Bénin :
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {zones.map((z) => (
              <div
                key={z.name}
                className="p-3.5 bg-white border border-[#E5E5E5] rounded-lg"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1B2A5E]" aria-hidden="true" />
                  <strong className="text-sm font-bold text-[#1B2A5E]">{z.name}</strong>
                </div>
                <p className="text-xs text-[#4A4A4A]">{z.focus}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bloc 8 — Informations légales (encadré discret) */}
        <section className="p-5 bg-white border border-[#E5E5E5] rounded-xl text-xs text-[#4A4A4A] space-y-1 shadow-xs">
          <strong className="text-[#1A1A1A] block font-semibold">Mentions administratives officielles :</strong>
          <p>
            Organisation non gouvernementale : <strong>Prochaine Génération Bénin (ProGen Bénin)</strong>
          </p>
          <p>
            Reconnue officiellement sous le numéro : <strong>n°2022/3357/DEP-LIT/SG/SAG-Assoc</strong>
          </p>
          <p>
            Siège statutaire : <strong>Arconville Lot 643, Parcelle K-A2, ABOMEY-CALAVI, République du Bénin</strong> — BP 1272 Abomey-Calavi.
          </p>
          <div className="pt-2">
            <Link to="/contacts" className="text-[#1B2A5E] font-semibold underline">
              Prendre contact avec l'administration de l'ONG →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
