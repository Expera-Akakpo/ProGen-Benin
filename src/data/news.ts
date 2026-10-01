import { siteImages } from '../assets/images';
import { MediaItem } from '../types/media';

export type NewsStatus = 'en-cours' | 'termine' | 'a-venir';

export interface NewsItem {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  displayDate: string;
  category: 'Terrain' | 'Communiqué' | 'Éducation' | 'Filles & STEM' | 'Inclusion';
  status: NewsStatus;
  coverImage: string;
  readingTime: string;
  media?: MediaItem[];
}

export const newsData: NewsItem[] = [
  {
    slug: 'lancement-ateliers-lca-zou-couffo',
    title: 'Déploiement des ateliers LCA dans le Zou et le Couffo : briser les tabous menstruels',
    excerpt: 'Retour sur les sessions intensives de confection de serviettes hygiéniques lavables et de sensibilisation menées auprès de plus de 1 000 collégiennes.',
    content: `Dans le cadre du projet « Libre, Confortable et Autonome » (LCA), les équipes de terrain de ProGen Bénin ont sillonné plusieurs collèges ruraux des départements du Zou et du Couffo. L'objectif était clair : apporter une réponse concrète, digne et écologique à la précarité menstruelle qui contraint encore trop de jeunes filles à s'absenter plusieurs jours par mois.\n\nDurant trois semaines d'ateliers participatifs, plus de 20 jeunes filles leaders ont été formées pas à pas aux techniques de coupe et de couture de serviettes hygiéniques en tissus lavables et réutilisables. Ces serviettes offrent une durée de vie de plusieurs années et garantissent une protection saine, exempte de produits chimiques nocifs.\n\nEn parallèle, des cercles d'échange animés par des éducatrices spécialisées ont réuni collégiens et collégiennes autour de la santé sexuelle et reproductive, déconstruisant les croyances limitantes et la honte associées aux règles. Les directeurs d'établissements ont salué une initiative salutaire qui réinstalle la sérénité au cœur des salles de classe.`,
    date: '2025-11-12',
    displayDate: '12 novembre 2025',
    category: 'Terrain',
    status: 'en-cours',
    coverImage: siteImages.hygiene,
    readingTime: '4 min',
    media: [
      {
        id: 'news-lca-media-1',
        name: 'formation_jeunes_filles.jpg',
        size: 2150000,
        formattedSize: '2,1 Mo',
        type: 'image',
        mimeType: 'image/jpeg',
        mediaCategory: 'galerie',
        caption: 'Apprentissage des techniques de couture manuelle',
        url: siteImages.hygiene,
      },
      {
        id: 'news-lca-media-2',
        name: 'communaute_scolaire.jpg',
        size: 1850000,
        formattedSize: '1,8 Mo',
        type: 'image',
        mimeType: 'image/jpeg',
        mediaCategory: 'galerie',
        caption: 'Échanges participatifs avec les élèves et les enseignants',
        url: siteImages.community,
      },
      {
        id: 'news-lca-media-3',
        name: 'Communique_Presse_ProGen_LCA_2025.pdf',
        size: 680000,
        formattedSize: '680 Ko',
        type: 'document',
        mimeType: 'application/pdf',
        mediaCategory: 'document',
        caption: 'Communiqué de presse officiel — Déploiement des ateliers LCA',
        url: '#communique-lca',
      },
    ],
  },
  {
    slug: 'succes-journee-enfance-epanouie-ganvie-savi',
    title: 'Enfance Épanouie 2025 : sourires et kits éducatifs partagés à Ganvié et Savi',
    excerpt: 'Plus de 800 enfants vulnérables et leurs familles ont célébré la fin d\'année avec des jeux éducatifs, des contes et des fournitures d\'éveil.',
    content: `La traditionnelle journée solidaire « Enfance Épanouie » s'est achevée dans une atmosphère de profonde émotion et de liesse populaire. Cette année encore, les volontaires de ProGen Bénin se sont rendus dans les hameaux lacustres de Ganvié, à la maternité de Savi et dans le village d'Amoulehoué pour apporter réconfort et émerveillement aux enfants démunis.\n\nAu programme : spectacles de contes traditionnels, jeux coopératifs favorisant l'estime de soi, distributions de livres de coloriage, de petits jouets d'éveil et de paniers nutritifs pour les plus jeunes. À la maternité de Savi, des trousses pour nouveau-nés ont également été remises aux jeunes mamans démunies.\n\n« Voir ces visages s'illuminer et rappeler à chaque enfant qu'il est précieux et entouré est la plus belle récompense pour nos bénévoles », a déclaré la coordination de ProGen Bénin. Un grand merci à l'ensemble des donateurs particuliers qui ont rendu cette mobilisation possible.`,
    date: '2025-12-24',
    displayDate: '24 décembre 2025',
    category: 'Terrain',
    status: 'termine',
    coverImage: siteImages.community,
    readingTime: '3 min',
  },
  {
    slug: 'immersion-filles-stem-robotique-code',
    title: 'Programme Filles & STEM : quand la robotique et le code ouvrent de nouveaux horizons',
    excerpt: 'Initiation au codage et aux sciences appliquées pour les élèves collégiennes des communes rurales de l\'Atlantique et du Littoral.',
    content: `Trop longtemps perçues comme l'apanage des garçons, les filières scientifiques et technologiques s'ouvrent résolument aux jeunes filles grâce au programme Filles & STEM impulsé par ProGen Bénin.\n\nDans les laboratoires temporaires aménagés dans les établissements partenaires, des collégiennes ont pu assembler leurs premiers circuits électroniques, programmer des petits robots suiveurs de ligne et découvrir les concepts fondamentaux de l'algorithmique. Animées par des étudiantes et ingénieures engagées en tant que mentors, ces séances permettent de démystifier les sciences par la pratique concrète et le tâtonnement expérimental.\n\nFace à l'enthousiasme manifeste des participantes, ProGen Bénin prévoit d'étendre la création de clubs STEM permanents dès le prochain trimestre afin d'assurer un accompagnement continu jusqu'au baccalauréat.`,
    date: '2025-10-20',
    displayDate: '20 octobre 2025',
    category: 'Filles & STEM',
    status: 'en-cours',
    coverImage: siteImages.stem,
    readingTime: '4 min',
  },
  {
    slug: 'communique-lancement-campagne-back-to-school-2026',
    title: 'Communiqué officiel : préparation de la grande campagne Back to School 2026',
    excerpt: 'ProGen Bénin lance son appel à dons pour la confection de 1 500 kits scolaires complets destinés aux écoliers des zones enclavées.',
    content: `À l'approche de la rentrée des classes 2026, l'ONG ProGen Bénin annonce le lancement officiel de sa campagne de mobilisation citoyenne et mécénale « Back to School 2026 ».\n\nDans de nombreuses zones rurales du Bénin, le coût des fournitures scolaires élémentaires représente un fardeau insurmontable pour les familles paysannes à très faible revenu, conduisant à des abandons précoces. Notre objectif cette année est de collecter les ressources nécessaires pour doter 1 500 enfants de kits complets (cartable, cahiers étiquetés, stylos, trousse géométrique, gourde et manuels de base).\n\nLes entreprises, fondations et citoyens désireux d'accompagner un enfant ou une classe complète sont invités à consulter la rubrique « Soutenir » ou à contacter directement la direction des programmes. Chaque contribution compte et fait l'objet d'une traçabilité rigoureuse.`,
    date: '2026-03-15',
    displayDate: '15 mars 2026',
    category: 'Communiqué',
    status: 'a-venir',
    coverImage: siteImages.hero,
    readingTime: '2 min',
  },
  {
    slug: 'mandela-day-beninvi-inclusion-scolaire',
    title: 'Inclusion scolaire et handicap : journée d\'immersion et de fraternité avec l\'Institut Beninvi',
    excerpt: 'Changer le regard sur le handicap visuel : enfants voyants et non-voyants unis dans des jeux sensoriels et la découverte du braille.',
    content: `À l'occasion de la Journée internationale Nelson Mandela, ProGen Bénin s'est associée à l'Institut Beninvi Éducation pour organiser une journée d'échange axée sur l'inclusion et la déstigmatisation du handicap en milieu scolaire.\n\nEn réunissant des élèves voyants d'écoles conventionnelles et des enfants non-voyants accompagnés par l'Institut, l'atelier a proposé des activités ludiques d'immersion : jeux de ballon sonore, découverte de l'alphabet braille avec la tablette et le poinçon, et exercices de déplacement à la canne blanche les yeux bandés.\n\nCette expérience collective a permis de susciter une vive empathie et d'abattre la gêne réciproque. Les enfants voyants ont témoigné de leur admiration pour l'agilité auditive et tactile de leurs camarades, tandis que les élèves en situation de handicap ont vu leurs compétences valorisées avec fierté.`,
    date: '2025-07-20',
    displayDate: '20 juillet 2025',
    category: 'Inclusion',
    status: 'termine',
    coverImage: siteImages.community,
    readingTime: '3 min',
  },
  {
    slug: 'bilan-positif-projet-pilote-ceg-tindji',
    title: 'Bilan d\'étape au CEG Tindji : l\'anglais et l\'orientation au service de l\'employabilité',
    excerpt: 'Des dizaines de collégiens du Zou développent leur aisance oratoire et leur esprit d\'initiative grâce aux ateliers pratiques de ProGen Bénin.',
    content: `Le projet de renforcement linguistique et d'employabilité mené au CEG Tindji dans le département du Zou vient de franchir une étape déterminante. Les évaluations intermédiaires menées auprès des élèves participants révèlent une spectaculaire libération de la parole en anglais et une meilleure projection dans leur orientation future.\n\nÀ travers des jeux de simulation d'entretiens professionnels, des joutes oratoires et des études de cas d'initiatives communautaires locales, les élèves ont découvert que la pratique régulière d'une langue étrangère est accessible à tous et constitue un atout précieux pour les opportunités professionnelles régionales.\n\nLes équipes pédagogiques du collège ont exprimé leur volonté d'intégrer durablement ces approches actives dans leurs clubs de langues extrascolaires.`,
    date: '2025-11-28',
    displayDate: '28 novembre 2025',
    category: 'Éducation',
    status: 'en-cours',
    coverImage: siteImages.hero,
    readingTime: '3 min',
  }
];
