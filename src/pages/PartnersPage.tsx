import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SectionTitle } from '../components/common/SectionTitle';
import { PartnerCard } from '../components/partners/PartnerCard';
import { useData } from '../context/DataContext';
import { collaborationTypes } from '../data/partners';

export const PartnersPage: React.FC = () => {
  const { partners } = useData();

  const [partnerFormSubmitted, setPartnerFormSubmitted] = useState(false);
  const [partnerFormData, setPartnerFormData] = useState({
    name: '',
    org: '',
    email: '',
    type: 'Partenariat technique',
    message: '',
  });

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerFormData.name || !partnerFormData.email) return;
    setPartnerFormSubmitted(true);
  };

  return (
    <div className="py-8 bg-white min-h-[70vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Partenaires' }]} />

        {/* Title & Introduction */}
        <div className="mt-4 mb-10 max-w-3xl">
          <SectionTitle
            kicker="Réseau & Alliances stratégiques"
            title="Nos partenaires"
            description="ProGen Bénin collabore avec des institutions locales et internationales pour renforcer l'impact de ses actions et co-construire des solutions durables avec les communautés."
          />
        </div>

        {/* Section 1 — Partenaires techniques et financiers (avec logos et liens cliquables) */}
        <section className="mb-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h3 className="text-xl font-bold text-[#1B2A5E]">
                Partenaires techniques, institutionnels et associatifs
              </h3>
              <p className="text-xs text-[#4A4A4A] mt-0.5">
                Cliquez sur une carte pour accéder au site web officiel de l'organisation.
              </p>
            </div>
            <span className="text-xs font-semibold text-stone-500 bg-[#F7F7F5] px-2.5 py-1 rounded-[4px] self-start sm:self-auto">
              {partners.length} partenaires engagés
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {partners.map((partner) => (
              <PartnerCard key={partner.id} partner={partner} />
            ))}
          </div>
        </section>

        {/* Section 2 — Types de collaboration */}
        <section className="mb-14 p-6 sm:p-10 bg-[#F7F7F5] border border-[#E5E5E5] rounded-[6px]">
          <h3 className="text-xl font-bold text-[#1B2A5E] mb-2">
            Modalités et typologies de collaboration
          </h3>
          <p className="text-sm text-[#4A4A4A] mb-8 max-w-2xl">
            Nos partenariats s'adaptent à vos objectifs institutionnels, qu'il s'agisse de co-financement de projets, de déploiement technique dans les écoles ou de programmes d'engagement civique.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collaborationTypes.map((type, idx) => (
              <div key={idx} className="p-5 bg-white border border-[#E5E5E5] rounded-[4px] space-y-2">
                <span className="text-xs font-bold text-[#1B2A5E] bg-[#F2E3C6]/60 px-2 py-0.5 rounded-[3px]">
                  0{idx + 1}
                </span>
                <h4 className="font-bold text-[#1B2A5E] text-base pt-1">
                  {type.title}
                </h4>
                <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                  {type.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3 — Devenir partenaire */}
        <section className="p-6 sm:p-10 bg-[#F2E3C6] border border-[#d9c49a] rounded-[6px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1B2A5E] block">
                Rejoindre notre réseau
              </span>
              <h3 className="text-2xl font-bold text-[#1B2A5E]">
                Vous souhaitez collaborer avec ProGen Bénin ?
              </h3>
              <p className="text-sm sm:text-base text-[#1A1A1A] leading-relaxed">
                Vous êtes une organisation non gouvernementale, une entreprise, une école, une commune ou une institution internationale et vous souhaitez développer un projet commun ?
              </p>
              <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                Notre secrétariat exécutif est à votre écoute pour concevoir un protocole d'accord adapté et mesurable.
              </p>
              <div className="pt-2">
                <Link
                  to="/contacts"
                  className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors"
                >
                  Nous contacter via notre formulaire général
                </Link>
              </div>
            </div>

            {/* Formulaire court de prise de contact partenariat */}
            <div className="lg:col-span-6 bg-white p-6 rounded-[6px] border border-[#d9c49a]/80 shadow-xs">
              <h4 className="text-base font-bold text-[#1B2A5E] mb-4">
                Demande de prise de contact Partenariat
              </h4>

              {partnerFormSubmitted ? (
                <div className="p-4 bg-[#E7F3EC] border border-[#2E7D5B]/30 rounded-[4px] text-xs sm:text-sm text-[#1A1A1A] space-y-2">
                  <strong className="text-[#2E7D5B] block">Demande envoyée !</strong>
                  <p>
                    Merci {partnerFormData.name}. Notre responsable des partenariats reviendra vers vous à l'adresse <strong>{partnerFormData.email}</strong> dans un délai de 48 heures.
                  </p>
                </div>
              ) : (
                <form onSubmit={handlePartnerSubmit} className="space-y-3 text-xs sm:text-sm">
                  <div>
                    <label className="block font-semibold text-[#1A1A1A] mb-1">
                      Votre nom et fonction *
                    </label>
                    <input
                      type="text"
                      required
                      value={partnerFormData.name}
                      onChange={(e) => setPartnerFormData({ ...partnerFormData, name: e.target.value })}
                      placeholder="Nom, Prénom et Titre"
                      className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-1.5 text-xs text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#1A1A1A] mb-1">
                      Organisation / Entreprise *
                    </label>
                    <input
                      type="text"
                      required
                      value={partnerFormData.org}
                      onChange={(e) => setPartnerFormData({ ...partnerFormData, org: e.target.value })}
                      placeholder="Nom de votre structure"
                      className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-1.5 text-xs text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#1A1A1A] mb-1">
                      Adresse e-mail professionnelle *
                    </label>
                    <input
                      type="email"
                      required
                      value={partnerFormData.email}
                      onChange={(e) => setPartnerFormData({ ...partnerFormData, email: e.target.value })}
                      placeholder="contact@organisation.org"
                      className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-1.5 text-xs text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#1A1A1A] mb-1">
                      Type de collaboration envisagé
                    </label>
                    <select
                      value={partnerFormData.type}
                      onChange={(e) => setPartnerFormData({ ...partnerFormData, type: e.target.value })}
                      className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-1.5 text-xs text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                    >
                      <option value="Partenariat technique">Partenariat technique (écoles, formation)</option>
                      <option value="Financement / Mécénat">Financement / Mécénat d'entreprise</option>
                      <option value="Éducation & Inclusion">Programme spécialisé (handicap, inclusion)</option>
                      <option value="Volontariat international">Volontariat et échange solidaire</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#1A1A1A] mb-1">
                      Message / Brève description
                    </label>
                    <textarea
                      rows={2}
                      value={partnerFormData.message}
                      onChange={(e) => setPartnerFormData({ ...partnerFormData, message: e.target.value })}
                      placeholder="Votre idée de projet ou proposition..."
                      className="w-full bg-white border border-[#E5E5E5] rounded-[4px] p-2 text-xs text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 px-4 text-xs font-semibold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors"
                  >
                    Transmettre notre proposition
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
