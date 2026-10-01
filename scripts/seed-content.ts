import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

const partnersList = [
  {
    name: "Mairie d'Abomey-Calavi",
    acronym: 'MAC',
    category: 'Institutionnel',
    location: 'Atlantique, Bénin',
    websiteUrl: 'https://mairie-abomey-calavi.bj',
    description: "Appui institutionnel pour l'accès aux établissements scolaires et aux centres de jeunes de la commune.",
  },
  {
    name: "Centre de Promotion Sociale d'Allada",
    acronym: 'CPS Allada',
    category: 'Technique',
    location: 'Atlantique, Bénin',
    websiteUrl: 'https://social.gouv.bj',
    description: "Coordination de la prise en charge des familles vulnérables et référencement des enfants démunis.",
  },
  {
    name: "Collège d'Enseignement Général 1 Bohicon",
    acronym: 'CEG 1 Bohicon',
    category: 'Éducatif',
    location: 'Zou, Bénin',
    websiteUrl: 'https://education.gouv.bj',
    description: "Établissement pilote pour les ateliers de sensibilisation à la santé menstruelle et confection de serviettes lavables (Projet LCA).",
  },
  {
    name: 'Association des Femmes Artisanes de Ouidah',
    acronym: 'AFAO',
    category: 'Communautaire',
    location: 'Atlantique, Bénin',
    websiteUrl: 'https://artisanat-benin.bj',
    description: 'Formatrices relais pour les sessions de coupe, couture et confection artisanale de serviettes réutilisables.',
  },
];

const initialProjects = [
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
    coverImage: '/src/assets/images/hygiene_sewing_workshop_benin_1790781264089.jpg',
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
      'Amélioration globale de l\'état nutritionnel et baisse drastique des absences pour maladie bénigne.'
    ],
    zones: ['Atlantique', 'Littoral', 'Ouémé'],
    beneficiaries: 'Enfants orphelins, enfants déscolarisés ou issus de familles en situation d\'extrême pauvreté',
    partners: ['Écoles primaires publiques', 'Centres de santé d\'arrondissement', 'Familles d\'accueil et tuteurs'],
    status: 'en-cours',
    coverImage: '/src/assets/images/hero_education_benin_1790781240424.jpg',
  },
  {
    slug: 'filles-et-stem',
    title: 'Initiation Filles & STEM : Coder et Innover au Féminin',
    summary: 'Ateliers de robotique, programmation et sciences appliquées pour déconstruire les préjugés et propulser les adolescentes vers les filières d\'avenir.',
    description: `Dans un environnement où les carrières scientifiques et technologiques demeurent largement dominées par les hommes, ProGen Bénin crée des espaces d'expérimentation et d'apprentissage où les jeunes filles découvrent le potentiel infini de la technologie.\n\nÀ travers des kits de robotique accessibles et des sessions interactives de programmation par blocs (Scratch, Python débutant), les participantes résolvent des problématiques de leur quotidien : capteurs d'arrosage automatique, systèmes d'alerte solaire ou modélisation de cartes locales.\n\nLe programme intègre un réseau de marraines scientifiques béninoises qui accompagnent les jeunes filles et renforcent leur ambition académique.`,
    objectives: [
      'Démystifier les disciplines STEM (Science, Technologie, Ingénierie, Mathématiques) auprès des collégiennes en zone semi-urbaine et rurale.',
      'Apprendre les bases du raisonnement algorithmique et de la programmation informatique.',
      'Connecter les jeunes filles avec des femmes ingénieures, chercheuses et cheffes d\'entreprises tech inspirantes.',
      'Développer la confiance en soi, le travail d\'équipe et la pensée critique par des projets concrets.'
    ],
    results: [
      'Plus de 350 adolescentes formées à la programmation et aux bases de la robotique.',
      '3 clubs STEM autonomes créés et fonctionnels dans des établissements secondaires.',
      'Augmentation de 40% des choix d\'orientation vers les filières scientifiques chez les participantes suivies.'
    ],
    zones: ['Atlantique', 'Zou', 'Borgou'],
    beneficiaries: 'Collégiennes et lycéennes de 12 à 18 ans, élèves des classes scientifiques',
    partners: ['Clubs de robotique universitaires', 'Mairies partenaires', 'Établissements secondaires'],
    status: 'en-cours',
    coverImage: '/src/assets/images/stem_robotics_girls_benin_1790781252969.jpg',
  }
];

const initialNews = [
  {
    slug: 'lancement-ateliers-lca-zou-couffo',
    title: 'Déploiement des ateliers LCA dans le Zou et le Couffo : briser les tabous menstruels',
    excerpt: 'Retour sur les sessions intensives de confection de serviettes hygiéniques lavables et de sensibilisation menées auprès de plus de 1 000 collégiennes.',
    content: `Dans le cadre du projet « Libre, Confortable et Autonome » (LCA), les équipes de terrain de ProGen Bénin ont sillonné plusieurs collèges ruraux des départements du Zou et du Couffo. L'objectif était clair : apporter une réponse concrète, digne et écologique à la précarité menstruelle qui contraint encore trop de jeunes filles à s'absenter plusieurs jours par mois.\n\nDurant trois semaines d'ateliers participatifs, plus de 20 jeunes filles leaders ont été formées pas à pas aux techniques de coupe et de couture de serviettes hygiéniques en tissus lavables et réutilisables. Ces serviettes offrent une durée de vie de plusieurs années et garantissent une protection saine, exempte de produits chimiques nocifs.\n\nEn parallèle, des cercles d'échange animés par des éducatrices spécialisées ont réuni collégiens et collégiennes autour de la santé sexuelle et reproductive, déconstruisant les croyances limitantes et la honte associées aux règles. Les directeurs d'établissements ont salué une initiative salutaire qui réinstalle la sérénité au cœur des salles de classe.`,
    category: 'Terrain',
    status: 'publie',
    coverImage: '/src/assets/images/hygiene_sewing_workshop_benin_1790781264089.jpg',
  },
  {
    slug: 'succes-journee-enfance-epanouie-ganvie-savi',
    title: 'Enfance Épanouie 2025 : sourires et kits éducatifs partagés à Ganvié et Savi',
    excerpt: 'Plus de 800 enfants vulnérables et leurs familles ont célébré la fin d\'année avec des jeux éducatifs, des contes et des fournitures d\'éveil.',
    content: `La traditionnelle journée solidaire « Enfance Épanouie » s'est achevée dans une atmosphère de profonde émotion et de liesse populaire. Cette année encore, les volontaires de ProGen Bénin se sont rendus dans les hameaux lacustres de Ganvié, à la maternité de Savi et dans le village d'Amoulehoué pour apporter réconfort et émerveillement aux enfants démunis.\n\nAu programme : spectacles de contes traditionnels, jeux coopératifs favorisant l'estime de soi, distributions de livres de coloriage, de petits jouets d'éveil et de paniers nutritifs pour les plus jeunes. À la maternité de Savi, des trousses pour nouveau-nés ont également été remises aux jeunes mamans démunies.\n\n« Voir ces visages s'illuminer et rappeler à chaque enfant qu'il est précieux et entouré est la plus belle récompense pour nos bénévoles », a déclaré la coordination de ProGen Bénin. Un grand merci à l'ensemble des donateurs particuliers qui ont rendu cette mobilisation possible.`,
    category: 'Terrain',
    status: 'publie',
    coverImage: '/src/assets/images/community_field_outreach_benin_1790781277017.jpg',
  }
];

async function seedData() {
  const client = await pool.connect();
  try {
    console.log('Seeding projects, news, and partners into Neon DB...');

    for (const p of partnersList) {
      await client.query(
        `INSERT INTO partners (name, website_url, description, type)
         VALUES ($1, $2, $3, $4);`,
        [p.name, p.websiteUrl, p.description, 'institutionnel']
      );
    }
    console.log('Partners seeded successfully.');

    for (const proj of initialProjects) {
      const res = await client.query(
        `INSERT INTO projects (slug, title, summary, description, objectives, results, zones, beneficiaries, partners, status, date, cover_image)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         ON CONFLICT (slug) DO UPDATE SET
           title = EXCLUDED.title,
           summary = EXCLUDED.summary,
           description = EXCLUDED.description,
           objectives = EXCLUDED.objectives,
           results = EXCLUDED.results,
           zones = EXCLUDED.zones,
           beneficiaries = EXCLUDED.beneficiaries,
           partners = EXCLUDED.partners,
           cover_image = EXCLUDED.cover_image
         RETURNING id;`,
        [
          proj.slug,
          proj.title,
          proj.summary,
          proj.description,
          proj.objectives,
          proj.results,
          proj.zones,
          proj.beneficiaries,
          proj.partners,
          proj.status,
          new Date().toISOString().slice(0, 10),
          proj.coverImage,
        ]
      );
      const projectId = res.rows[0]?.id;

      if (projectId && proj.slug === 'lca-libre-confortable-autonome') {
        await client.query(
          `INSERT INTO media (project_id, name, type, role, url, caption, size_bytes, mime_type)
           VALUES 
           ($1, 'Guide_Technique_Confection_LCA.pdf', 'document', 'document', '#guide-lca', 'Guide technique illustré de confection de serviettes lavables', 1845000, 'application/pdf'),
           ($1, 'Rapport_Impact_Terrain_Zou_Couffo_2025.pdf', 'document', 'document', '#rapport-lca', 'Bilan d évaluation de la fréquentation scolaire', 3200000, 'application/pdf'),
           ($1, 'atelier_couture_serviettes.jpg', 'image', 'gallery', '/src/assets/images/hygiene_sewing_workshop_benin_1790781264089.jpg', 'Session pratique de découpe et de couture des tissus lavables', 2450000, 'image/jpeg');`,
          [projectId]
        );
      }
    }
    console.log('Projects and media seeded successfully.');

    for (const n of initialNews) {
      await client.query(
        `INSERT INTO news (slug, title, excerpt, content, category, status, date, cover_image)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (slug) DO UPDATE SET
           title = EXCLUDED.title,
           excerpt = EXCLUDED.excerpt,
           content = EXCLUDED.content,
           category = EXCLUDED.category,
           cover_image = EXCLUDED.cover_image;`,
        [
          n.slug,
          n.title,
          n.excerpt,
          n.content,
          n.category,
          n.status,
          new Date().toISOString().slice(0, 10),
          n.coverImage,
        ]
      );
    }
    console.log('News seeded successfully.');

    console.log('All initial content seeded into Neon DB!');
  } catch (err) {
    console.error('Seeding error:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

seedData();
