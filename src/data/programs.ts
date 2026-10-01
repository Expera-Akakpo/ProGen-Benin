export interface ProgramDomain {
  id: string;
  slug: string;
  number: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  actions: string[];
  impactOrObjective: string;
}

export const interventionDomains: ProgramDomain[] = [
  {
    id: 'education',
    slug: 'education-et-appui-scolaire',
    number: '01',
    title: 'Programmes d\'éducation et d\'appui scolaire',
    shortDescription: 'Amélioration de la qualité de l\'éducation et accès équitable des enfants — en particulier des filles — à un apprentissage de qualité.',
    fullDescription: 'ProGen Bénin intervient dans les écoles rurales pour améliorer la qualité de l\'éducation et renforcer l\'accès des enfants — en particulier des filles — à un apprentissage équitable.',
    actions: [
      'Renforcement des compétences fondamentales (lecture, calcul, expression écrite et orale)',
      'Ateliers de motivation scolaire, confiance en soi et développement personnel pour les élèves',
      'Accompagnement pédagogique et formation continue des enseignants en milieu rural',
      'Sensibilisation active des parents et comités de gestion sur la valeur de la scolarisation durable'
    ],
    impactOrObjective: 'Impact : Des écoles mieux accompagnées, des élèves plus motivés et des enseignants mieux outillés.'
  },
  {
    id: 'stem',
    slug: 'filles-et-stem',
    number: '02',
    title: 'Programme Filles & STEM',
    shortDescription: 'Ouverture des filières scientifiques, technologiques et du codage aux jeunes filles rurales pour briser les stéréotypes.',
    fullDescription: 'Un programme phare qui ouvre les portes des sciences et du numérique aux jeunes filles rurales pour encourager leur orientation vers les filières d\'avenir.',
    actions: [
      'Initiation pratique à la robotique éducative, au codage et aux sciences expérimentales',
      'Animation de clubs STEM interactifs au sein des collèges et lycées ruraux',
      'Mentorat de proximité avec des femmes scientifiques et ingénieures modèles',
      'Ateliers d\'orientation sur les carrières scientifiques, technologiques et mathématiques'
    ],
    impactOrObjective: 'Objectif : Réduire les inégalités de genre dans les filières scientifiques et encourager une nouvelle génération de filles innovatrices.'
  },
  {
    id: 'numerique',
    slug: 'competences-numeriques',
    number: '03',
    title: 'Compétences numériques pour jeunes et femmes',
    shortDescription: 'Formations pratiques au digital, bureautique, e-commerce et utilisation des outils collaboratifs.',
    fullDescription: 'Modules ciblés permettant aux jeunes et aux femmes d\'exploiter les opportunités du monde numérique pour leur émancipation professionnelle.',
    actions: [
      'Formation aux outils de bureautique et plateformes de travail collaboratif',
      'Sensibilisation à l\'hygiène et à la sécurité numérique (protection des données)',
      'Initiation à l\'e-commerce, au marketing digital et à la gestion de micro-activités',
      'Utilisation pratique des plateformes en ligne pour la recherche d\'opportunités et le travail indépendant'
    ],
    impactOrObjective: 'Résultat : Des jeunes et des femmes capables d\'utiliser le digital pour créer, entreprendre et accéder à de nouveaux marchés.'
  },
  {
    id: 'entrepreneuriat',
    slug: 'entrepreneuriat-social-leadership',
    number: '04',
    title: 'Entrepreneuriat social & leadership communautaire',
    shortDescription: 'Coaching pour la création de micro-entreprises locales et appui aux initiatives durables.',
    fullDescription: 'Autonomiser les acteurs locaux en stimulant l\'esprit d\'entreprise et le sens des responsabilités collectives au service du développement local.',
    actions: [
      'Formations intensives en leadership communautaire, gestion de projet et innovation sociale',
      'Coaching personnalisé pour la structuration et la création de micro-entreprises viables',
      'Appui technique à la mise en œuvre de solutions locales (agriculture durable, valorisation d\'énergie, artisanat, services)',
      'Mobilisation et concertation communautaire autour de projets collectifs durables'
    ],
    impactOrObjective: 'Vision : Des communautés rurales autonomes, résilientes et capables de porter leur propre développement économique.'
  },
  {
    id: 'inclusion',
    slug: 'inclusion-et-education-speciale',
    number: '05',
    title: 'Inclusion & éducation spéciale',
    shortDescription: 'Plaidoyer et actions concrètes pour que chaque enfant à besoins spécifiques trouve sa place dans le système éducatif.',
    fullDescription: 'ProGen Bénin agit pour une école véritablement inclusive, où le handicap ne constitue plus une barrière à l\'instruction et à l\'épanouissement.',
    actions: [
      'Sensibilisation approfondie des enseignants, des camarades et des parents aux différents types de handicaps',
      'Adaptation pédagogique simple, accessible et bienveillante en salle de classe',
      'Accompagnement des établissements scolaires pour une meilleure prise en charge matérielle et humaine',
      'Plaidoyer actif pour l\'éducation inclusive auprès des autorités éducatives locales et nationales'
    ],
    impactOrObjective: 'Ambition : Un système éducatif béninois inclusif où aucun enfant n\'est laissé de côté.'
  },
  {
    id: 'communaute',
    slug: 'projets-communautaires-partenariats',
    number: '06',
    title: 'Projets communautaires & partenariats',
    shortDescription: 'Campagnes de sensibilisation, journées de salubrité et programmes conjoints avec les collectivités et ONG.',
    fullDescription: 'Construire des passerelles solides entre acteurs éducatifs, citoyens, municipalités et partenaires techniques pour un impact démultiplié.',
    actions: [
      'Campagnes de sensibilisation de masse (santé sexuelle et reproductive, hygiène, préservation de l\'environnement, droits des filles)',
      'Organisation de journées communautaires de mobilisation citoyenne et de salubrité',
      'Conception et exécution de programmes conjoints avec les ONG locales, écoles, mairies et partenaires techniques'
    ],
    impactOrObjective: 'Approche : Co-construire des solutions durables avec les communautés locales et les partenaires institutionnels.'
  }
];
