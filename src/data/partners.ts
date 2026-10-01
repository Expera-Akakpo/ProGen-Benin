export interface PartnerItem {
  id: string;
  name: string;
  category: 'Technique' | 'Institutionnel' | 'Éducatif' | 'Spécialisé' | 'International';
  description: string;
  location: string;
  websiteUrl: string;
  logoUrl?: string;
  acronym?: string;
}

export const partnersList: PartnerItem[] = [
  {
    id: 'institut-beninvi',
    name: 'Institut Beninvi Éducation',
    acronym: 'IBE',
    category: 'Spécialisé',
    description: 'Partenaire clé pour l\'inclusion scolaire des enfants malvoyants, non-voyants et à besoins spécifiques.',
    location: 'Bénin',
    websiteUrl: 'https://beninvi.org',
  },
  {
    id: 'ceg-assanlin',
    name: 'CEG Assanlin (Za-Kpota)',
    acronym: 'CEG-AK',
    category: 'Éducatif',
    description: 'Établissement pilote pour le programme ECPS de persévérance scolaire et maintien des filles au collège.',
    location: 'Zou, Bénin',
    websiteUrl: 'https://education.gouv.bj',
  },
  {
    id: 'ceg-tindji',
    name: 'CEG Tindji',
    acronym: 'CEG-T',
    category: 'Éducatif',
    description: 'Collège partenaire des ateliers d\'employabilité, d\'orientation civique et de renforcement de l\'anglais.',
    location: 'Zou, Bénin',
    websiteUrl: 'https://education.gouv.bj',
  },
  {
    id: 'cps-calavi',
    name: 'Centres de Promotion Sociale (CPS)',
    acronym: 'CPS',
    category: 'Institutionnel',
    description: 'Collaboration étroite pour l\'identification et le suivi des enfants vulnérables et orphelins parrainés.',
    location: 'Atlantique & Zou, Bénin',
    websiteUrl: 'https://affaires-sociales.gouv.bj',
  },
  {
    id: 'volontariat-international',
    name: 'Réseaux de Volontariat Panafricain & Solidaire',
    acronym: 'RVP',
    category: 'International',
    description: 'Coordination d\'échanges culturels, de volontourisme et d\'appui bénévole Sud-Sud (Projet Pont des Deux Rives).',
    location: 'International & Régional',
    websiteUrl: 'https://volontariat.org',
  },
  {
    id: 'collectivites-locales',
    name: 'Communes & Collectivités Territoriales',
    acronym: 'CCT',
    category: 'Institutionnel',
    description: 'Concertation locale pour les journées citoyennes d\'assainissement (JIV) et l\'amélioration du cadre scolaire.',
    location: 'Bénin',
    websiteUrl: 'https://decentralisation.gouv.bj',
  },
];

export const collaborationTypes = [
  {
    title: 'ONG & Associations Locales',
    description: 'Mutualisation des ressources de terrain, co-organisation d\'actions de sensibilisation et relai d\'impact dans les villages.',
  },
  {
    title: 'Écoles, CEG & Directions Départementales',
    description: 'Intervention directe au cœur des établissements scolaires pour renforcer la persévérance, les STEM et l\'appui pédagogique.',
  },
  {
    title: 'Communes & Collectivités Locales',
    description: 'Appui institutionnel, facilitation logistique et ancrage territorial pérenne des projets d\'assainissement et d\'éducation.',
  },
  {
    title: 'Instituts Spécialisés & Éducation Inclusive',
    description: 'Expertise pédagogique pour l\'accueil et l\'intégration des enfants en situation de handicap (ex. Institut Beninvi Éducation).',
  },
  {
    title: 'Partenaires Internationaux & Volontariat',
    description: 'Programmes conjoints de volontourisme solidaire, mécénat de compétences et appui financier pour étendre nos zones d\'action.',
  },
];
