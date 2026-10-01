import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { FacebookIcon, WhatsAppIcon, LinkedInIcon, InstagramIcon } from '../common/SocialIcons';
import { ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#1B2A5E] text-white border-t-4 border-[#F2E3C6]">
      {/* Main Footer Columns */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Colonne 1 : Identité & Baseline */}
          <div className="space-y-4">
            <Logo variant="light" showTagline={true} />
            <p className="text-xs sm:text-sm text-stone-200 leading-relaxed pt-2">
              Organisation non gouvernementale dédiée à l'éducation, au leadership et à l'autonomisation durable des filles, des jeunes et des terroirs ruraux au Bénin.
            </p>
            <div className="pt-1">
              <span className="inline-block text-xs bg-[#131F45] text-[#F2E3C6] px-2.5 py-1 rounded-[4px] border border-[#F2E3C6]/20">
                Zones : Littoral · Atlantique · Borgou · Zou · Couffo
              </span>
            </div>
          </div>

          {/* Colonne 2 : Plan du site (7 pages) */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#F2E3C6] mb-4 pb-2 border-b border-white/10">
              Plan du site
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-200">
              <li>
                <Link to="/" className="hover:text-[#F2E3C6] transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/actualites" className="hover:text-[#F2E3C6] transition-colors">
                  Actualités
                </Link>
              </li>
              <li>
                <Link to="/a-propos" className="hover:text-[#F2E3C6] transition-colors">
                  À propos
                </Link>
              </li>
              <li>
                <Link to="/projets" className="hover:text-[#F2E3C6] transition-colors">
                  Projets
                </Link>
              </li>
              <li>
                <Link to="/soutenir" className="hover:text-[#F2E3C6] transition-colors">
                  Soutenir & Dons
                </Link>
              </li>
              <li>
                <Link to="/partenaires" className="hover:text-[#F2E3C6] transition-colors">
                  Partenaires
                </Link>
              </li>
              <li>
                <Link to="/contacts" className="hover:text-[#F2E3C6] transition-colors">
                  Contacts
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 3 : Coordonnées */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#F2E3C6] mb-4 pb-2 border-b border-white/10">
              Coordonnées
            </h4>
            <ul className="space-y-3 text-xs sm:text-sm text-stone-200">
              <li>
                <strong className="block text-white font-medium">Siège social :</strong>
                <span>Arconville Lot 643, Parcelle K-A2, ABOMEY-CALAVI, Bénin</span>
              </li>
              <li>
                <strong className="block text-white font-medium">Boîte Postale :</strong>
                <span>BP 1272 Abomey-Calavi</span>
              </li>
              <li>
                <strong className="block text-white font-medium">Téléphones :</strong>
                <a href="tel:+22969740000" className="hover:text-[#F2E3C6] block">
                  (+229) 69-74-00-00
                </a>
                <a href="tel:+22997525168" className="hover:text-[#F2E3C6] block">
                  (+229) 97-52-51-68
                </a>
              </li>
              <li>
                <strong className="block text-white font-medium">Courriel :</strong>
                <a href="mailto:contact@progenbenin.org" className="hover:text-[#F2E3C6] break-all">
                  contact@progenbenin.org
                </a>
              </li>
            </ul>
          </div>

          {/* Colonne 4 : Reconnaissance & Réseaux Sociaux avec Icônes */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#F2E3C6] mb-4 pb-2 border-b border-white/10">
              Reconnaissance & Réseaux
            </h4>
            <div className="space-y-4 text-xs sm:text-sm text-stone-200">
              <div>
                <strong className="block text-white font-medium">Statut officiel :</strong>
                <p className="text-xs text-stone-300 leading-normal">
                  Prochaine Génération Bénin (ProGen Bénin), enregistrée sous le :
                </p>
                <p className="font-mono text-xs text-[#F2E3C6] mt-1 bg-[#131F45] px-2 py-1 rounded-[3px] border border-white/10">
                  n°2022/3357/DEP-LIT/SG/SAG-Assoc
                </p>
              </div>

              {/* Réseaux sociaux avec logos/icônes */}
              <div className="pt-2">
                <strong className="block text-white font-medium mb-2.5">Nous suivre & Échanger :</strong>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 p-1.5 rounded-[4px] bg-[#131F45] hover:bg-[#F2E3C6] hover:text-[#1B2A5E] transition-colors"
                  >
                    <FacebookIcon size={16} />
                    <span>Facebook</span>
                  </a>
                  <a
                    href="https://wa.me/22969740000"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 p-1.5 rounded-[4px] bg-[#131F45] hover:bg-[#F2E3C6] hover:text-[#1B2A5E] transition-colors"
                  >
                    <WhatsAppIcon size={16} />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 p-1.5 rounded-[4px] bg-[#131F45] hover:bg-[#F2E3C6] hover:text-[#1B2A5E] transition-colors"
                  >
                    <LinkedInIcon size={16} />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 p-1.5 rounded-[4px] bg-[#131F45] hover:bg-[#F2E3C6] hover:text-[#1B2A5E] transition-colors"
                  >
                    <InstagramIcon size={16} />
                    <span>Instagram</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar with Admin access link */}
      <div className="bg-[#131F45] border-t border-white/10 py-5">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-300">
          <p>© 2026 ProGen Bénin — Tous droits réservés.</p>
          
          <div className="flex items-center gap-4 text-xs text-stone-300">
            <span>Éduquer</span>
            <span aria-hidden="true">·</span>
            <span>Autonomiser</span>
            <span aria-hidden="true">·</span>
            <span>Transformer</span>
            <span aria-hidden="true">·</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-[#F2E3C6] hover:underline font-medium"
              title="Accès réservé aux administrateurs de l'ONG"
            >
              <ShieldCheck size={14} />
              <span>Console Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
