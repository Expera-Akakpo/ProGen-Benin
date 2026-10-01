export interface StatItem {
  id: string;
  figure: string;
  label: string;
  detail?: string;
}

export const impactStats: StatItem[] = [
  {
    id: 'beneficiaires',
    figure: '+10 000',
    label: 'Enfants et adolescents bénéficiaires directs',
    detail: 'À travers nos programmes scolaires et communautaires',
  },
  {
    id: 'kits',
    figure: '+1 500',
    label: 'Enfants dotés de kits scolaires',
    detail: 'Programme Back to School dans les zones rurales vulnérables',
  },
  {
    id: 'lca-filles',
    figure: '+20',
    label: 'Jeunes filles formées à la confection',
    detail: 'Fabrication artisanale de serviettes hygiéniques réutilisables (LCA)',
  },
  {
    id: 'sensibilisation',
    figure: '+1 000',
    label: 'Élèves sensibilisés à la santé menstruelle',
    detail: 'Dans les départements du Zou, Couffo et Borgou',
  },
];
