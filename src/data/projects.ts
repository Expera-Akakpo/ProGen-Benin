import { siteImages } from '../assets/images';
import { MediaItem } from '../types/media';

export type ProjectStatus = 'en-cours' | 'termine' | 'a-venir';

export interface Project {
  slug: string;
  title: string;
  summary: string;
  description: string;
  objectives: string[];
  results: string[];
  zones: string[];
  beneficiaries: string;
  partners: string[];
  status: ProjectStatus;
  category: 'education' | 'stem' | 'numerique' | 'entrepreneuriat' | 'inclusion' | 'communaute';
  categoryLabel: string;
  date: string;
  displayDate: string;
  coverImage: string;
  gallery?: string[];
  media?: MediaItem[];
}

export const projectsData: Project[] = [
  {
    slug: 'lca-libre-confortable-autonome',
    title: 'LCA — Libre, Confortable et Autonome',
    summary: 'Formation à la confection artisanale de serviettes hygiéniques lavables et sensibilisation à la santé menstruelle pour briser le tabou et le décrochage scolaire des filles.',
    description: `Le projet LCA (Libre, Confortable et Autonome) est une réponse concrète à l'une des causes majeures d'absentéisme et d'abandon scolaire chez les adolescentes en milieu rural : la précarité menstruelle et le manque d'informations fiables sur la santé sexuelle et reproductive.\n\nArticulé en deux volets indissociables, le programme combine des sessions pratiques de confection de serviettes hygiéniques réutilisables, économiques et écologiques, avec des ateliers d'éducation à l'hygiène intime, à la puberté et aux droits reproductifs.\n\nEn formant les jeunes filles aux techniques de couture artisanale et en dotant les établissements d'espaces de discussion bienveillants, ProGen Bénin restaure la dignité et l'assurance des élèves au quotidien.`,
    objectives: [
      'Former les jeunes filles scolarisées et déscolarisées à la confection autonome de serviettes réutilisables à moindre coût.',
      'Sensibiliser les élèves, parents et enseignants à la gestion saine et sans tabou de l\'hygiène menstruelle en milieu scolaire.',
      'Réduire significativement le taux d\'absentéisme mensuel récurrent des filles au collège.',
      'Créer des noyaux communautaires de pairs-éducatrices capables de relayer les bonnes pratiques dans leurs villages.'
    ],
    results: [
      '+20 jeunes filles formées et certifiées dans la fabrication de kits d\'hygiène réutilisables.',
      '+1 000 élèves collégiens et collégiennes sensibilisés aux réalités de la santé menstruelle.',
      'Réduction notable de l\'absentéisme des filles durant leurs règles dans les collèges ciblés.',
      'Adhésion forte des associations de parents d\'élèves et des comités de gestion des établissements.'
    ],
    zones: ['Zou', 'Couffo', 'Borgou'],
    beneficiaries: 'Jeunes filles adolescentes, élèves des collèges ruraux et mères de famille',
    partners: ['Collèges d\'Enseignement Général (CEG)', 'Centres de Promotion Sociale (CPS)', 'Comités de parents'],
    status: 'en-cours',
    category: 'education',
    categoryLabel: 'Éducation & Santé',
    date: '2025-10-15',
    displayDate: 'Octobre 2025 – En cours',
    coverImage: siteImages.hygiene,
    media: [
      {
        id: 'lca-media-1',
        name: 'atelier_couture_serviettes.jpg',
        size: 2450000,
        formattedSize: '2,4 Mo',
        type: 'image',
        mimeType: 'image/jpeg',
        mediaCategory: 'galerie',
        caption: 'Session pratique de découpe et de couture des tissus lavables',
        url: siteImages.hygiene,
      },
      {
        id: 'lca-media-2',
        name: 'sensibilisation_collegiennes.jpg',
        size: 1980000,
        formattedSize: '1,9 Mo',
        type: 'image',
        mimeType: 'image/jpeg',
        mediaCategory: 'galerie',
        caption: 'Cercle d\'échanges sur l\'hygiène et la santé menstruelle',
        url: siteImages.hero,
      },
      {
        id: 'lca-media-3',
        name: 'Guide_Technique_Confection_LCA.pdf',
        size: 1845000,
        formattedSize: '1,8 Mo',
        type: 'document',
        mimeType: 'application/pdf',
        mediaCategory: 'document',
        caption: 'Guide technique illustré de fabrication des serviettes hygiéniques réutilisables',
        url: '#guide-lca',
      },
      {
        id: 'lca-media-4',
        name: 'Rapport_Impact_Terrain_Zou_Couffo_2025.pdf',
        size: 3200000,
        formattedSize: '3,2 Mo',
        type: 'document',
        mimeType: 'application/pdf',
        mediaCategory: 'document',
        caption: 'Bilan d\'évaluation de la fréquentation scolaire et retours d\'expérience',
        url: '#rapport-lca',
      },
      {
        id: 'lca-media-5',
        name: 'Temoignages_Eleves_Atelier_LCA.mp4',
        size: 14500000,
        formattedSize: '14,5 Mo',
        type: 'video',
        mimeType: 'video/mp4',
        mediaCategory: 'video',
        caption: 'Reportage terrain : la parole aux bénéficiaires et aux mères de famille',
        url: '',
      },
    ],
  },
  {
    slug: 'parrainage',
    title: 'Parrainage d\'enfants vulnérables',
    summary: 'Prise en charge intégrale de la scolarité, du soutien alimentaire (petits déjeuners), de la santé et des besoins essentiels des enfants démunis.',
    description: `Le programme de parrainage de ProGen Bénin assure un bouclier protecteur aux enfants les plus vulnérables issus de milieux défavorisés ou orphelins. Il garantit que chaque enfant parrainé bénéficie d'un suivi scolaire rigoureux, d'un accès garanti aux soins de santé primaires et d'un petit-déjeuner nutritif quotidien indispensable à sa concentration.\n\nChaque parrain ou marraine reçoit des nouvelles régulières, les bulletins scolaires et des rapports d'évolution de l'enfant dans un cadre de totale transparence et de respect de l'intimité de la famille.`,
    objectives: [
      'Prendre en charge l\'intégralité des frais scolaires, fournitures et uniformes d\'enfants en situation de grande précarité.',
      'Garantir un appui nutritionnel journalier pour favoriser l\'assiduité et les facultés cognitives en classe.',
      'Assurer un suivi médical régulier et une couverture des soins d\'urgence.',
      'Offrir un accompagnement psychologique et tutorat hebdomadaire personnalisé.'
    ],
    results: [
      '100% de maintien scolaire chez les enfants actuellement pris en charge dans le programme.',
      'Amélioration notable des résultats académiques et passage en classe supérieure régulier.',
      'Suivi médical à jour pour l\'ensemble des enfants suivis avec carnet de santé individualisé.'
    ],
    zones: ['Atlantique', 'Littoral', 'Zou'],
    beneficiaries: 'Enfants orphelins, enfants issus de familles monoparentales très démunies',
    partners: ['Centres d\'accueil', 'Directions d\'écoles primaires publiques', 'Donateurs particuliers'],
    status: 'en-cours',
    category: 'education',
    categoryLabel: 'Éducation & Parrainage',
    date: '2025-09-01',
    displayDate: 'Septembre 2025 – En cours',
    coverImage: siteImages.hero,
  },
  {
    slug: 'millennium-school',
    title: 'Millennium School',
    summary: 'Amélioration globale de la qualité de l\'enseignement en milieu rural par la dotation en matériel didactique et le renforcement pédagogique des instituteurs.',
    description: `Millennium School est une initiative globale de transformation des écoles primaires rurales. Constatant le manque criant de supports didactiques, de bibliothèques scolaires et d'opportunités de formation continue pour les maîtres d'école en brousse, ProGen Bénin co-construit un cadre d'apprentissage moderne et motivant.\n\nLe programme introduit des approches pédagogiques actives, des coins lecture enrichis et des ateliers méthodologiques entre enseignants pour susciter l'envie d'apprendre chez chaque écolier.`,
    objectives: [
      'Doter les écoles rurales en supports didactiques modernes, livres de jeunesse et cartes pédagogiques.',
      'Former les enseignants aux méthodes d\'apprentissage participatif et à la pédagogie différenciée.',
      'Créer des environnements de classe stimulants, sécurisants et propices à la réussite.',
      'Sensibiliser les comités locaux à la maintenance et à la valorisation du patrimoine scolaire.'
    ],
    results: [
      'Plusieurs écoles primaires publiques dotées en coins bibliothèques et malles pédagogiques.',
      'Dizaines d\'enseignants initiés aux méthodologies participatives et au soutien individualisé.',
      'Hausse sensible du taux de réussite aux examens scolaires de fin de cycle primaire.'
    ],
    zones: ['Atlantique', 'Zou', 'Borgou'],
    beneficiaries: 'Élèves du primaire, corps enseignant rural, directeurs d\'écoles',
    partners: ['Circonscriptions Scolaires', 'Associations de Parents d\'Élèves (APE)'],
    status: 'en-cours',
    category: 'education',
    categoryLabel: 'Appui Scolaire',
    date: '2025-08-20',
    displayDate: 'Année 2025-2026',
    coverImage: siteImages.hero,
  },
  {
    slug: 'enfance-epanouie',
    title: 'Enfance Épanouie',
    summary: 'Journée récréative et éducative annuelle avec dons de fournitures, jouets et kits d\'éveil aux enfants vulnérables à Ganvié, Ouidah et Savi.',
    description: `Initiative solidaire emblématique organisée chaque fin d'année, Enfance Épanouie apporte la joie, l'émerveillement et l'espoir aux enfants vivant dans des conditions d'isolement ou de grande précarité.\n\nDe la cité lacustre de Ganvié aux villages de Savi et d'Amoulehoué, l'équipe et les volontaires de ProGen Bénin déploient des ateliers de contes, des animations théâtrales, des jeux collectifs et distribuent des kits d'éveil, vêtements et jouets éducatifs.`,
    objectives: [
      'Favoriser le bien-être émotionnel et l\'épanouissement des enfants issus de milieux défavorisés ou orphelins.',
      'Distribuer des fournitures scolaires, jouets d\'éveil et denrées nutritives adaptées.',
      'Créer des moments forts de cohésion sociale et d\'écoute bienveillante avec les familles.',
      'Identifier des enfants nécessitant un parrainage d\'urgence pour la rentrée suivante.'
    ],
    results: [
      '+800 enfants touchés lors des éditions successives à Ganvié, Ouidah, Maternité Savi et Amoulehoué.',
      'Sourires, convivialité et kits distribués en direct aux enfants et mamans vulnérables.',
      'Mobilisation de dizaines de bénévoles et donateurs locaux solidaires.'
    ],
    zones: ['Atlantique', 'Littoral'],
    beneficiaries: 'Enfants des localités lacustres et rurales, nourrissons et mamans en maternité',
    partners: ['Leaders communautaires locaux', 'Maternité de Savi', 'Collectifs de bénévoles'],
    status: 'termine',
    category: 'communaute',
    categoryLabel: 'Solidarité Communautaire',
    date: '2025-12-23',
    displayDate: 'Décembre 2025 (Édition terminée)',
    coverImage: siteImages.community,
  },
  {
    slug: 'back-to-school',
    title: 'Back to School',
    summary: 'Campagne annuelle de rentrée pour doter +1 500 enfants issus de familles à faible revenu de sacs, cahiers et fournitures complètes.',
    description: `La rentrée des classes représente chaque année une angoisse financière majeure pour les parents démunis, poussant parfois des familles à ne scolariser qu'un enfant sur deux. La campagne Back to School lève cet obstacle en fournissant des kits scolaires complets et adaptés au programme béninois.\n\nChaque kit contient un sac d'école robuste, des cahiers, stylos, règles, trousses et manuels essentiels, permettant à l'enfant d'aborder la rentrée avec sérénité, fierté et égalité des chances.`,
    objectives: [
      'Garantir une rentrée équitable et digne pour plus de 1 500 écoliers défavorisés.',
      'Prévenir l\'abandon scolaire dès les premières semaines de l\'année académique.',
      'Alléger la charge financière des familles vulnérables en zone rurale.',
      'Sensibiliser les chefs de village à la scolarisation effective de toutes les petites filles.'
    ],
    results: [
      '+1 500 enfants déjà bénéficiaires lors des précédentes éditions.',
      'Objectif 2026 : Extension vers de nouveaux hameaux isolés dans le Couffo et le Borgou.',
      'Réduction directe du taux de non-scolarisation à la rentrée dans les zones appuyées.'
    ],
    zones: ['Littoral', 'Atlantique', 'Zou', 'Couffo', 'Borgou'],
    beneficiaries: 'Élèves du primaire et premier cycle secondaire issus de ménages à très faible revenu',
    partners: ['Donateurs particuliers', 'Entreprises mécènes', 'Écoles partenaires'],
    status: 'a-venir',
    category: 'education',
    categoryLabel: 'Fournitures & Rentrée',
    date: '2026-08-15',
    displayDate: 'Rentrée 2026 – À venir',
    coverImage: siteImages.hero,
  },
  {
    slug: 'english-as-a-game',
    title: 'English as a Game',
    summary: 'Méthode immersive et ludique d\'apprentissage de la langue anglaise par le jeu, le théâtre et la conversation pour les collégiens.',
    description: `Parce que la maîtrise de l'anglais est un tremplin incontournable pour l'ouverture au monde et les perspectives d'emploi en Afrique de l'Ouest, ProGen Bénin a conçu "English as a Game".\n\nCe programme casse les codes de l'enseignement magistral classique souvent austère : les jeunes apprennent le vocabulaire et l'expression orale à travers des jeux de rôle, des chansons, des simulations de débats et des compétitions amicales d'épellation (spelling bee).`,
    objectives: [
      'Démystifier la pratique orale de la langue anglaise auprès des collégiens béninois.',
      'Renforcer la confiance en soi et l\'aisance d\'élocution en public.',
      'Fournir des fiches d\'exercices ludiques et adaptées au quotidien des apprenants.',
      'Créer des clubs d\'anglais autonomes animés par les élèves dans les établissements scolaires.'
    ],
    results: [
      'Clubs d\'anglais hebdomadaires actifs dans plusieurs établissements secondaires.',
      'Progression notable de l\'écoute et de l\'expression orale des participants lors des évaluations.',
      'Engouement fort des élèves, en particulier des jeunes filles souvent timides à l\'oral.'
    ],
    zones: ['Atlantique', 'Littoral', 'Zou'],
    beneficiaries: 'Collégiens de la 6ème à la 3ème, animateurs de clubs de langues',
    partners: ['Professeurs d\'anglais certifiés', 'Collèges publics et privés'],
    status: 'en-cours',
    category: 'education',
    categoryLabel: 'Langues & Éducation',
    date: '2025-11-05',
    displayDate: 'Novembre 2025 – En cours',
    coverImage: siteImages.hero,
  },
  {
    slug: 'pro-rcnjf-competences-numeriques',
    title: 'Pro-RCNJF — Compétences Numériques pour Jeunes et Femmes',
    summary: 'Programme intensif de formation au digital, outils bureautiques, e-commerce et gestion de projets pour l\'autonomie économique.',
    description: `Le Programme de Renforcement des Compétences Numériques des Jeunes et des Femmes (Pro-RCNJF) répond aux défis de l'inclusion numérique en Afrique. Les modules combinent l'apprentissage pratique de l'ordinateur et du smartphone comme outils de travail, la bureautique collaborative, et l'usage des réseaux sociaux pour développer de petites activités commerciales.\n\nLe cursus insiste également sur la sécurité en ligne, la gestion budgétaire assistée par tableur et la recherche d'opportunités d'emploi ou de bourses en ligne.`,
    objectives: [
      'Initier les jeunes et les femmes aux outils informatiques fondamentaux et à internet.',
      'Enseigner les bases du marketing digital et de la vente en ligne pour les artisanes et commerçantes.',
      'Sensibiliser aux règles de cybersécurité et de protection de la vie privée numérique.',
      'Faciliter l\'insertion professionnelle par la rédaction de CV numériques et profils professionnels.'
    ],
    results: [
      'Dizaines de jeunes femmes certifiées sachant utiliser les suites bureautiques et le cloud.',
      'Lancement de plusieurs micro-commerces locaux promus avec succès via les canaux digitaux.',
      'Création d\'un vivier de compétences numériques accessible aux PME locales.'
    ],
    zones: ['Atlantique', 'Littoral'],
    beneficiaries: 'Jeunes diplômés en recherche d\'insertion, femmes commerçantes et artisanes',
    partners: ['Hubs technologiques locaux', 'Associations féminines communautaires'],
    status: 'en-cours',
    category: 'numerique',
    categoryLabel: 'Numérique & Autonomisation',
    date: '2025-10-01',
    displayDate: 'Octobre 2025 – En cours',
    coverImage: siteImages.stem,
  },
  {
    slug: 'ecps-engagement-civique-perseverance-scolaire',
    title: 'ECPS — Engagement Civique et Persévérance Scolaire',
    summary: 'Programme ciblé de mentorat et d\'ateliers de confiance en soi pour prévenir le décrochage précoce des jeunes filles au collège.',
    description: `Déployé notamment au CEG Assanlin dans la commune de Za-Kpota, le programme ECPS cible les jeunes filles collégiennes particulièrement exposées aux risques de décrochage précoce lié aux mariages précoces, aux corvées domestiques excessives ou au manque de projection d'avenir.\n\nÀ travers des cercles de parole réguliers, des mentors féminins bienveillants et des ateliers sur l'engagement civique et les droits de la fille, le programme fortifie l'estime de soi et redonne du sens au parcours scolaire.`,
    objectives: [
      'Identifier et accompagner de manière préventive les collégiennes en situation de vulnérabilité scolaire.',
      'Développer le leadership personnel, l\'affirmation de soi et la capacité à dire non.',
      'Sensibiliser les pères et mères de famille à la protection des droits de leurs filles.',
      'Valoriser les parcours de femmes modèles issues des mêmes terroirs.'
    ],
    results: [
      'Taux d\'abandon nul parmi les cohortes suivies au CEG Assanlin (Za-Kpota).',
      'Création d\'un club de persévérance scolaire géré par les collégiennes elles-mêmes.',
      'Implication remarquable du corps enseignant et de l\'administration du collège.'
    ],
    zones: ['Zou'],
    beneficiaries: 'Jeunes filles collégiennes des zones rurales défavorisées',
    partners: ['Administration du CEG Assanlin', 'Comités villageois de protection de l\'enfant'],
    status: 'en-cours',
    category: 'education',
    categoryLabel: 'Maintien Scolaire des Filles',
    date: '2025-11-20',
    displayDate: 'Novembre 2025 – En cours',
    coverImage: siteImages.hygiene,
  },
  {
    slug: 'employabilite-maintien-scolaire',
    title: 'Employabilité & Maintien Scolaire des Jeunes',
    summary: 'Synergie d\'ateliers de développement personnel, d\'hygiène de vie et de kits d\'études pour ancrer les jeunes dans leur trajectoire scolaire.',
    description: `Ce projet articulé met en relation la réussite scolaire au présent et la préparation de l'insertion économique future. Trop souvent, les élèves abandonnent le cursus secondaire par manque de repères sur les débouchés professionnels.\n\nEn organisant des sessions de découverte des métiers, des bilans de compétences et des distributions de matériel scolaire stratégique, ProGen Bénin crée un pont solide entre l'école et la vie active.`,
    objectives: [
      'Prévenir la déscolarisation prématurée en donnant une finalité claire aux études secondaires.',
      'Offrir des modules pratiques de communication, travail en équipe et résolution de problèmes.',
      'Distribuer des trousses de fournitures ciblées aux élèves assidus mais nécessiteux.'
    ],
    results: [
      'Plus de 300 élèves accompagnés dans leur orientation post-collège.',
      'Regain de motivation attesté par les professeurs principaux et les parents.',
      'Baisse sensible des redoublements évitables.'
    ],
    zones: ['Atlantique', 'Couffo', 'Zou'],
    beneficiaries: 'Élèves du second cycle et jeunes en transition vers la formation professionnelle',
    partners: ['Directions départementales des enseignements secondaire et technique'],
    status: 'en-cours',
    category: 'entrepreneuriat',
    categoryLabel: 'Orientation & Avenir',
    date: '2025-10-28',
    displayDate: 'Octobre 2025 – En cours',
    coverImage: siteImages.community,
  },
  {
    slug: 'employabilite-promotion-anglais-tindji',
    title: 'Renforcement de l\'Employabilité et Promotion de l\'Anglais',
    summary: 'Immersion linguistique pratique et orientation citoyenne déployée en milieu scolaire rural, notamment au CEG Tindji dans le Zou.',
    description: `Expérimenté avec succès au CEG Tindji dans le département du Zou, ce programme prouve que les collégiens ruraux peuvent acquérir d'excellentes compétences linguistiques et professionnelles lorsqu'on leur donne les méthodes adaptées.\n\nLes élèves participent à des débats d'éloquence en anglais, apprennent à préparer des présentations orales structurées et découvrent des parcours inspirants d'entrepreneurs bilingues de la sous-région ouest-africaine.`,
    objectives: [
      'Renforcer l\'expression bilingue dans les collèges de province.',
      'Développer l\'esprit critique, la prise de parole publique et le sens civique.',
      'Faciliter la préparation aux opportunités régionales d\'études et d\'échanges.'
    ],
    results: [
      'Ateliers phares tenus au CEG Tindji avec plus de 150 élèves enthousiastes.',
      'Création d\'une dynamique d\'entraide scolaire linguistique pérenne.',
      'Reconnaissance chaleureuse par les autorités administratives locales.'
    ],
    zones: ['Zou'],
    beneficiaries: 'Collégiens et lycéens ruraux du département du Zou',
    partners: ['CEG Tindji', 'Associations d\'anciens élèves'],
    status: 'en-cours',
    category: 'education',
    categoryLabel: 'Bilinguisme & Orientation',
    date: '2025-11-12',
    displayDate: 'Novembre 2025 – En cours',
    coverImage: siteImages.hero,
  },
  {
    slug: 'pont-des-deux-rives',
    title: 'Pont des Deux Rives — Tourisme Solidaire & Volontourisme',
    summary: 'Échange culturel et solidarité internationale : 1ère édition 2025 réussie avec l\'accueil d\'une volontaire tunisienne engagée aux côtés des équipes locales.',
    description: `Le projet Pont des Deux Rives incarne la vision de ProGen Bénin pour un monde sans frontières où les jeunesses d'Afrique et d'ailleurs partagent leurs savoirs, leurs cultures et leurs énergies solidaires.\n\nLa première édition a permis d'accueillir pendant plusieurs semaines une volontaire venue de Tunisie, participant activement aux cours de soutien, aux animations culturelles et à l'échange d'expériences avec les jeunes béninois dans les communautés rurales.`,
    objectives: [
      'Favoriser le volontourisme solidaire et responsable au Bénin.',
      'Créer des passerelles d\'amitié et d\'apprentissage interculturel Sud-Sud et Nord-Sud.',
      'Apporter des compétences complémentaires aux projets éducatifs de l\'ONG.',
      'Valoriser le patrimoine culturel, historique et humain des terroirs béninois.'
    ],
    results: [
      'Première édition 2025 couronnée de succès avec une volontaire tunisienne pleinement intégrée.',
      'Dizaines d\'heures de tutorat et d\'ateliers créatifs animés dans les villages partenaires.',
      'Mise en place d\'un protocole d\'accueil de volontaires internationaux sécurisé et structuré.'
    ],
    zones: ['Atlantique', 'Littoral'],
    beneficiaries: 'Jeunes et enfants des communautés hôtes, volontaires internationaux',
    partners: ['Réseaux de volontariat panafricain', 'Familles d\'accueil locales'],
    status: 'termine',
    category: 'communaute',
    categoryLabel: 'Échanges Interculturels',
    date: '2025-07-30',
    displayDate: 'Juillet 2025 (1ère édition terminée)',
    coverImage: siteImages.community,
  },
  {
    slug: 'mandela-day-inclusion-handicap',
    title: 'Mandela Day — Inclusion & Sensibilisation au Handicap',
    summary: 'Ateliers ludiques et interactifs en partenariat avec l\'Institut Beninvi Éducation pour sensibiliser au handicap visuel et fortifier l\'estime de soi.',
    description: `À l'occasion de la Journée internationale Nelson Mandela, ProGen Bénin s'est mobilisée en partenariat étroit avec l'Institut Beninvi Éducation pour briser les préjugés entourant le handicap et promouvoir une véritable inclusion sociale et scolaire.\n\nDes ateliers d'immersion sensorielle ont réuni enfants voyants et non-voyants : découverte du braille, parcours à l'aveugle avec canne blanche, jeux collectifs adaptés. L'initiative a démontré avec émotion que la différence est une richesse et que chaque enfant a des talents immenses à partager.`,
    objectives: [
      'Sensibiliser les enfants et le grand public aux réalités du handicap visuel.',
      'Renforcer l\'estime de soi et le sentiment de légitimité des enfants en situation de handicap.',
      'Développer l\'empathie, la bienveillance et la solidarité chez les élèves voyants.',
      'Plaider auprès des décideurs pour l\'accessibilité des matériels scolaires adaptés.'
    ],
    results: [
      'Ateliers d\'immersion inclusifs réussis avec des dizaines d\'enfants voyants et non-voyants.',
      'Distribution de fournitures et jeux sensoriels adaptés à l\'Institut Beninvi Éducation.',
      'Impact durable sur le regard et l\'attitude bienveillante des participants.'
    ],
    zones: ['Atlantique', 'Littoral'],
    beneficiaries: 'Enfants malvoyants ou non-voyants, élèves des écoles ordinaires, éducateurs',
    partners: ['Institut Beninvi Éducation', 'Associations de personnes en situation de handicap'],
    status: 'termine',
    category: 'inclusion',
    categoryLabel: 'Inclusion & Handicap',
    date: '2025-07-18',
    displayDate: 'Juillet 2025 (Action Mandela Day)',
    coverImage: siteImages.community,
  },
  {
    slug: 'jiv-journee-internationale-du-volontariat',
    title: 'Journée Internationale du Volontariat (JIV)',
    summary: 'Grande mobilisation de la jeunesse autour d\'actions de salubrité publique, d\'assainissement des espaces scolaires et d\'engagement citoyen.',
    description: `La Journée Internationale du Volontariat est un moment fort du calendrier citoyen de ProGen Bénin. Elle réunit des centaines de jeunes filles et garçons bénévoles dans des actions très concrètes d'utilité publique : nettoyage et aménagement de cours d'écoles, reboisement de périmètres dégradés, et sensibilisation des riverains à l'hygiène environnementale.\n\nCette action démontre que la jeunesse béninoise n'est pas passive, mais désireuse d'être le premier moteur de la transformation positive de ses lieux de vie.`,
    objectives: [
      'Promouvoir l\'esprit de service civique et de bénévolat chez les adolescents et jeunes adultes.',
      'Réhabiliter et assainir des espaces publics et cours d\'écoles rurales.',
      'Sensibiliser les populations riveraines à la gestion écologique des déchets.',
      'Rendre hommage à l\'engagement désintéressé des volontaires de ProGen Bénin.'
    ],
    results: [
      'Mobilisation attendue de plus de 200 volontaires et jeunes scouts locaux.',
      'Partenariats établis avec les mairies et comités de quartiers pour l\'appui logistique.',
      'Pérennisation des brigades vertes scolaires pour maintenir la propreté des cours d\'école.'
    ],
    zones: ['Atlantique', 'Littoral', 'Zou', 'Couffo', 'Borgou'],
    beneficiaries: 'Communautés locales, élèves, jeunesse béninoise engagée',
    partners: ['Services d\'assainissement communaux', 'Associations de jeunes citoyennes'],
    status: 'a-venir',
    category: 'communaute',
    categoryLabel: 'Volontariat & Citoyenneté',
    date: '2026-12-05',
    displayDate: 'Décembre 2026 – À venir',
    coverImage: siteImages.community,
  }
];
