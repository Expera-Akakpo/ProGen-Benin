import React from 'react';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SectionTitle } from '../components/common/SectionTitle';
import { ContactForm } from '../components/contact/ContactForm';
import { FacebookIcon, WhatsAppIcon, LinkedInIcon, InstagramIcon } from '../components/common/SocialIcons';

export const ContactsPage: React.FC = () => {
  return (
    <div className="py-8 bg-white min-h-[70vh]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Contacts' }]} />

        {/* Title Header */}
        <div className="mt-4 mb-10 max-w-3xl">
          <SectionTitle
            kicker="Écoute & Proximité"
            title="Nous contacter"
            description="Une question sur nos actions, un projet de partenariat ou le désir de vous engager à nos côtés ? Notre équipe se tient à votre entière disposition."
          />
        </div>

        {/* Two Columns: Coordinates (Left) + Contact Form (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-14">
          {/* Colonne gauche — Coordonnées */}
          <div className="lg:col-span-5 bg-[#F7F7F5] border border-[#E5E5E5] rounded-xl p-6 sm:p-8 space-y-6 shadow-xs">
            <h3 className="text-xl font-bold text-[#1B2A5E] border-b border-[#E5E5E5] pb-3">
              Coordonnées officielles
            </h3>

            <div className="space-y-4 text-xs sm:text-sm text-[#1A1A1A]">
              <div>
                <strong className="block text-[#1B2A5E] font-semibold mb-1">
                  Siège national de l'ONG :
                </strong>
                <p className="text-[#4A4A4A] leading-relaxed">
                  Arconville Lot 643, Parcelle K-A2
                  <br />
                  Commune d'ABOMEY-CALAVI, République du Bénin
                </p>
              </div>

              <div>
                <strong className="block text-[#1B2A5E] font-semibold mb-1">
                  Boîte postale :
                </strong>
                <p className="text-[#4A4A4A]">BP 1272 Abomey-Calavi</p>
              </div>

              <div>
                <strong className="block text-[#1B2A5E] font-semibold mb-1">
                  Lignes téléphoniques :
                </strong>
                <p className="text-[#4A4A4A]">
                  Secrétariat :{' '}
                  <a href="tel:+22969740000" className="text-[#1B2A5E] font-medium underline">
                    (+229) 69-74-00-00
                  </a>
                  <br />
                  Coordination de terrain :{' '}
                  <a href="tel:+22997525168" className="text-[#1B2A5E] font-medium underline">
                    (+229) 97-52-51-68
                  </a>
                </p>
              </div>

              <div>
                <strong className="block text-[#1B2A5E] font-semibold mb-1">
                  Courrier électronique :
                </strong>
                <p className="text-[#4A4A4A]">
                  <a href="mailto:contact@progenbenin.org" className="text-[#1B2A5E] font-medium underline break-all">
                    contact@progenbenin.org
                  </a>
                </p>
              </div>

              <div>
                <strong className="block text-[#1B2A5E] font-semibold mb-1">
                  Horaires d'ouverture des bureaux :
                </strong>
                <p className="text-[#4A4A4A]">
                  Lundi au Vendredi : 08h00 – 17h00 (heure de Cotonou, GMT+1)
                  <br />
                  Accueil sur rendez-vous les samedis matin.
                </p>
              </div>

              <div>
                <strong className="block text-[#1B2A5E] font-semibold mb-1">
                  Enregistrement préfectoral :
                </strong>
                <p className="font-mono text-xs text-[#1B2A5E] bg-white p-2 rounded-[3px] border border-[#E5E5E5]">
                  N° 2022/3357/DEP-LIT/SG/SAG-Assoc
                </p>
              </div>

              <div className="pt-2 border-t border-[#E5E5E5]">
                <strong className="block text-[#1B2A5E] font-semibold mb-2">
                  Réseaux sociaux & Messagerie directe :
                </strong>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 p-2 bg-white border border-[#E5E5E5] rounded-[4px] text-[#1B2A5E] hover:bg-[#F2E3C6]/50 transition-colors"
                  >
                    <FacebookIcon size={16} />
                    <span>Facebook</span>
                  </a>
                  <a
                    href="https://wa.me/22969740000"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 p-2 bg-white border border-[#E5E5E5] rounded-[4px] text-[#1B2A5E] hover:bg-[#F2E3C6]/50 transition-colors"
                  >
                    <WhatsAppIcon size={16} />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 p-2 bg-white border border-[#E5E5E5] rounded-[4px] text-[#1B2A5E] hover:bg-[#F2E3C6]/50 transition-colors"
                  >
                    <LinkedInIcon size={16} />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 p-2 bg-white border border-[#E5E5E5] rounded-[4px] text-[#1B2A5E] hover:bg-[#F2E3C6]/50 transition-colors"
                  >
                    <InstagramIcon size={16} />
                    <span>Instagram</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Colonne droite — Formulaire de contact */}
          <div className="lg:col-span-7 bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 shadow-xs">
            <h3 className="text-xl font-bold text-[#1B2A5E] mb-2">
              Envoyez-nous un message
            </h3>
            <p className="text-xs sm:text-sm text-[#4A4A4A] mb-6">
              Remplissez les informations ci-dessous. Nous vous répondrons sous 24 à 48 heures ouvrées.
            </p>
            <ContactForm />
          </div>
        </div>

        {/* Sous le formulaire — Carte de localisation */}
        <section className="mb-14">
          <div className="border border-[#E5E5E5] rounded-xl overflow-hidden bg-[#F7F7F5] shadow-xs">
            <div className="p-4 bg-white border-b border-[#E5E5E5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <strong className="text-sm text-[#1B2A5E] font-bold block">
                  Localisation du siège · Abomey-Calavi, Bénin
                </strong>
                <span className="text-xs text-[#4A4A4A]">
                  Arconville Lot 643, Parcelle K-A2, Abomey-Calavi
                </span>
              </div>
              <a
                href="https://maps.google.com/?q=Abomey-Calavi+Benin"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-[#1B2A5E] hover:underline"
              >
                Ouvrir dans Google Maps →
              </a>
            </div>
            {/* Embed Map with discreet filter */}
            <div className="w-full h-[300px] relative bg-stone-200">
              <iframe
                title="Carte localisation siège ProGen Bénin"
                src="https://maps.google.com/maps?q=Abomey-Calavi,%20Benin&t=&z=13&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0, filter: 'grayscale(30%) contrast(95%)' }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>

        {/* Section « Bénévolat » */}
        <section className="p-6 sm:p-10 bg-[#F2E3C6] border border-[#d9c49a] rounded-xl shadow-xs">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B2A5E] block">
              Engagement citoyen
            </span>
            <h3 className="text-2xl font-bold text-[#1B2A5E]">
              Rejoindre notre équipe de bénévoles
            </h3>
            <p className="text-sm sm:text-base text-[#1A1A1A] leading-relaxed">
              Vous avez un peu de temps et l'envie de vous rendre utile auprès de la jeunesse béninoise ? ProGen Bénin accueille tout au long de l'année des volontaires enthousiastes pour ses diverses missions de terrain :
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-[#1A1A1A] pt-2">
              <div className="flex items-center gap-2">
                <span className="text-[#1B2A5E] font-bold">•</span>
                <span>Animation d'ateliers pédagogiques et jeux d'éveil</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#1B2A5E] font-bold">•</span>
                <span>Accompagnement scolaire et cours d'anglais</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#1B2A5E] font-bold">•</span>
                <span>Mentorat et encadrement des clubs Filles & STEM</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#1B2A5E] font-bold">•</span>
                <span>Appui logistique lors des journées de distribution</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#1B2A5E] font-bold">•</span>
                <span>Communication, photographie et relations médias</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#1B2A5E] font-bold">•</span>
                <span>Traduction de supports et montage de projets</span>
              </div>
            </div>
            <div className="pt-3">
              <p className="text-xs text-[#4A4A4A]">
                Sélectionnez l'objet « Bénévolat » dans le formulaire ci-dessus pour nous soumettre votre profil.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
