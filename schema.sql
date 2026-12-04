-- ============================================================================
-- BASE DE DONNÉES OFFICIELLE — ONG PROGEN BÉNIN
-- Schéma SQL pour PostgreSQL 15+ (Hébergement Neon Serverless)
-- ============================================================================
-- 
-- GUIDE D'EXÉCUTION DANS NEON :
-- 1. Connectez-vous à votre console Neon (https://console.neon.tech).
-- 2. Ouvrez votre projet et rendez-vous dans l'onglet « SQL Editor ».
-- 3. Copiez-collez l'intégralité de ce fichier dans l'éditeur.
-- 4. Cliquez sur le bouton « Run » (Exécuter).
--
-- CARACTÉRISTIQUES DU SCHÉMA :
-- - Idempotent : Peut être exécuté plusieurs fois sans provoquer d'erreurs.
-- - Clés primaires UUID avec génération native (gen_random_uuid).
-- - Types énumérés (ENUM) pour la cohérence des statuts.
-- - Déclencheurs (triggers) automatiques pour la mise à jour de updated_at.
-- - Contraintes d'intégrité référentielle avec suppression en cascade.
-- - Commentaires détaillés (COMMENT ON TABLE / COLUMN) sur chaque table.
-- - Données initiales (seed) pré-configurées pour les programmes et statistiques.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. EXTENSIONS
-- ----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 2. TYPES ÉNUMÉRÉS (ENUMS)
-- ----------------------------------------------------------------------------

-- Statut d'un projet
DO $$ BEGIN
  CREATE TYPE project_status AS ENUM ('en-cours', 'termine', 'a-venir');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Statut de publication d'une actualité
DO $$ BEGIN
  CREATE TYPE news_status AS ENUM ('brouillon', 'publie', 'archive');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Type général de média
DO $$ BEGIN
  CREATE TYPE media_type AS ENUM ('image', 'video', 'document');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Rôle ou catégorie du média dans la mise en page
DO $$ BEGIN
  CREATE TYPE media_role AS ENUM ('cover', 'gallery', 'video', 'document', 'other');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Type de don proposé
DO $$ BEGIN
  CREATE TYPE donation_type AS ENUM ('financier', 'nature', 'les_deux');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Périodicité du don financier
DO $$ BEGIN
  CREATE TYPE donation_frequency AS ENUM ('ponctuel', 'mensuel');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- État de traitement d'une promesse de don
DO $$ BEGIN
  CREATE TYPE donation_status AS ENUM ('en_attente', 'confirme', 'annule', 'traite');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Typologie des organisations partenaires
DO $$ BEGIN
  CREATE TYPE partner_type AS ENUM ('technique', 'financier', 'institutionnel', 'autre');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ----------------------------------------------------------------------------
-- 3. FONCTION DÉCLENCHEUR (TRIGGER) POUR updated_at
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ----------------------------------------------------------------------------
-- 4. TABLES PRINCIPALES
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- 4.1. TABLE: programs (Domaines d'intervention stratégiques)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  actions TEXT[] DEFAULT '{}',
  impact TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE programs IS 'Domaines d intervention majeurs de l ONG ProGen Bénin (Éducation, STEM, Numérique, etc.)';
COMMENT ON COLUMN programs.slug IS 'Identifiant textuel unique lisible en URL (ex: filles-et-stem)';
COMMENT ON COLUMN programs.title IS 'Titre officiel du programme d action';
COMMENT ON COLUMN programs.actions IS 'Tableau des actions et activités clés mises en œuvre sur le terrain';
COMMENT ON COLUMN programs.impact IS 'Description de l impact escompté ou des résultats cibles';
COMMENT ON COLUMN programs.display_order IS 'Ordre d affichage dans les grilles et menus du site public';

-- ----------------------------------------------------------------------------
-- 4.2. TABLE: projects (Projets et programmes de terrain)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  description TEXT,
  objectives TEXT[] DEFAULT '{}',
  results TEXT[] DEFAULT '{}',
  zones TEXT[] DEFAULT '{}',
  beneficiaries TEXT,
  partners TEXT[] DEFAULT '{}',
  status project_status NOT NULL DEFAULT 'en-cours',
  date DATE,
  cover_image TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE projects IS 'Projets opérationnels menés par ProGen Bénin (ex: LCA, Parrainage, Filles & STEM)';
COMMENT ON COLUMN projects.slug IS 'Identifiant URL unique du projet (ex: lca-libre-confortable-autonome)';
COMMENT ON COLUMN projects.summary IS 'Résumé court d accroche affiché dans les cartes de liste';
COMMENT ON COLUMN projects.description IS 'Présentation complète et détaillée des enjeux et réalisations';
COMMENT ON COLUMN projects.objectives IS 'Tableau des objectifs stratégiques du projet';
COMMENT ON COLUMN projects.results IS 'Tableau des résultats quantitatifs et qualitatifs obtenus';
COMMENT ON COLUMN projects.zones IS 'Départements et localités du Bénin ciblés (ex: Zou, Couffo, Borgou)';
COMMENT ON COLUMN projects.beneficiaries IS 'Public cible bénéficiaire (filles, orphelins, mères rurales)';
COMMENT ON COLUMN projects.status IS 'État du projet (en-cours, termine, a-venir)';
COMMENT ON COLUMN projects.cover_image IS 'URL de l image principale de couverture';

-- ----------------------------------------------------------------------------
-- 4.3. TABLE: news (Actualités, reportages et communiqués de presse)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT,
  category TEXT,
  status news_status NOT NULL DEFAULT 'publie',
  date DATE,
  cover_image TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE news IS 'Articles d actualité, bilans d ateliers et communiqués officiels';
COMMENT ON COLUMN news.slug IS 'Identifiant URL unique de l article d actualité';
COMMENT ON COLUMN news.excerpt IS 'Chapeau ou extrait introductif pour la mise en avant';
COMMENT ON COLUMN news.content IS 'Texte intégral de l article avec retours de ligne ou formatage';
COMMENT ON COLUMN news.category IS 'Thématique éditoriale (Terrain, Communiqué, Éducation, Filles & STEM, etc.)';
COMMENT ON COLUMN news.status IS 'Visibilité de l article (brouillon, publie, archive)';

-- ----------------------------------------------------------------------------
-- 4.4. TABLE: media (Fichiers joints : photos, vidéos, documents PDF/Office)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  news_id UUID REFERENCES news(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type media_type NOT NULL,
  role media_role NOT NULL DEFAULT 'gallery',
  url TEXT NOT NULL,
  thumbnail TEXT,
  caption TEXT,
  size_bytes BIGINT,
  mime_type TEXT,
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  display_order INT DEFAULT 0,
  CONSTRAINT check_media_parent CHECK (
    (project_id IS NOT NULL AND news_id IS NULL) OR
    (project_id IS NULL AND news_id IS NOT NULL)
  )
);

COMMENT ON TABLE media IS 'Médias et documents rattachés soit à un projet, soit à une actualité';
COMMENT ON COLUMN media.project_id IS 'Clé étrangère vers le projet parent (NULL si rattaché à une actualité)';
COMMENT ON COLUMN media.news_id IS 'Clé étrangère vers l actualité parente (NULL si rattaché à un projet)';
COMMENT ON COLUMN media.name IS 'Nom d origine du fichier téléchargé';
COMMENT ON COLUMN media.type IS 'Nature du média : image, video ou document';
COMMENT ON COLUMN media.role IS 'Fonction dans l affichage : cover, gallery, video, document, other';
COMMENT ON COLUMN media.url IS 'Lien direct d accès au fichier (ou URI de stockage)';
COMMENT ON COLUMN media.caption IS 'Légende textuelle ou description pour l accessibilité';
COMMENT ON COLUMN media.size_bytes IS 'Poids du fichier en octets (limite 50 Mo par fichier)';

-- ----------------------------------------------------------------------------
-- 4.5. TABLE: partners (Partenaires institutionnels, techniques et financiers)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  logo_url TEXT,
  website_url TEXT,
  description TEXT,
  type partner_type DEFAULT 'autre',
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE partners IS 'Organisations et partenaires appuyant les actions de ProGen Bénin';
COMMENT ON COLUMN partners.name IS 'Dénomination officielle du partenaire';
COMMENT ON COLUMN partners.logo_url IS 'URL du logo de l organisation';
COMMENT ON COLUMN partners.website_url IS 'Lien externe vers le portail web officiel du partenaire';
COMMENT ON COLUMN partners.type IS 'Typologie (technique, financier, institutionnel, autre)';

-- ----------------------------------------------------------------------------
-- 4.6. TABLE: stats (Statistiques et indicateurs clés d'impact)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  suffix TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE stats IS 'Chiffres clés et indicateurs d impact affichés en page d accueil';
COMMENT ON COLUMN stats.value IS 'Valeur chiffrée affichée (ex: +10 000, +1 500, +20)';
COMMENT ON COLUMN stats.label IS 'Intitulé descriptif du chiffre clé';
COMMENT ON COLUMN stats.suffix IS 'Suffixe optionnel d unité ou précision';

-- ----------------------------------------------------------------------------
-- 4.7. TABLE: donations (Promesses de dons financiers et en nature)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name TEXT,
  is_anonymous BOOLEAN DEFAULT false,
  email TEXT NOT NULL,
  phone TEXT,
  country TEXT,
  city TEXT,
  organization TEXT,
  donation_type donation_type NOT NULL,
  amount NUMERIC(12,2),
  currency TEXT DEFAULT 'XOF',
  frequency donation_frequency DEFAULT 'ponctuel',
  allocation TEXT,
  payment_method TEXT,
  in_kind_category TEXT,
  in_kind_description TEXT,
  in_kind_quantity TEXT,
  in_kind_condition TEXT,
  availability_date DATE,
  delivery_method TEXT,
  message TEXT,
  consent_contact BOOLEAN DEFAULT false,
  newsletter_optin BOOLEAN DEFAULT false,
  status donation_status DEFAULT 'en_attente',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE donations IS 'Promesses de dons et contributions transmises par le public';
COMMENT ON COLUMN donations.donor_name IS 'Nom et prénom du donateur (ou représentant)';
COMMENT ON COLUMN donations.is_anonymous IS 'Indique si le donateur souhaite que son geste reste anonyme';
COMMENT ON COLUMN donations.email IS 'Adresse de contact obligatoire du donateur';
COMMENT ON COLUMN donations.donation_type IS 'Type de don : financier, nature ou les_deux';
COMMENT ON COLUMN donations.amount IS 'Montant financier du don (ex: 25000.00)';
COMMENT ON COLUMN donations.currency IS 'Devise du montant (par défaut franc CFA: XOF)';
COMMENT ON COLUMN donations.in_kind_description IS 'Description des matériels ou fournitures donnés';
COMMENT ON COLUMN donations.status IS 'État du suivi (en_attente, confirme, annule, traite)';

-- ----------------------------------------------------------------------------
-- 4.8. TABLE: contact_messages (Formulaire de contact institutionnel)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  newsletter_optin BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'nouveau',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE contact_messages IS 'Messages et demandes de renseignements adressés au secrétariat de l ONG';
COMMENT ON COLUMN contact_messages.status IS 'Statut interne du message (nouveau, lu, traite, archive)';

-- ----------------------------------------------------------------------------
-- 4.9. TABLE: newsletter_subscribers (Abonnés au bulletin d'information)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE newsletter_subscribers IS 'Liste des abonnés à la lettre d information périodique de ProGen Bénin';
COMMENT ON COLUMN newsletter_subscribers.is_active IS 'Indicateur d abonnement actif (désinscription possible)';

-- ----------------------------------------------------------------------------
-- 4.10. TABLE: admin_users (Comptes d'administration de la console)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  role TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ
);

COMMENT ON TABLE admin_users IS 'Utilisateurs habilités à accéder à la console de gestion administrative';
-- Pour ajouter un administrateur directement depuis Neon SQL Editor (avec pgcrypto) :
-- INSERT INTO admin_users (email, password_hash, name, role)
-- VALUES ('email@progenbenin.org', crypt('MotDePasseSolide', gen_salt('bf')), 'Nom Admin', 'admin');

-- ----------------------------------------------------------------------------
-- 4.11. TABLE: uploaded_files (Stockage binaire des images, vidéos et PDF)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS uploaded_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL,
  data BYTEA NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE uploaded_files IS 'Fichiers binaires téléversés (images, vidéos, PDF, documents) stockés dans Neon PostgreSQL';

-- Colonnes additionnelles idempotentes pour l'affichage catalogue
ALTER TABLE projects ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'education';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS category_label TEXT DEFAULT 'Éducation';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS display_date TEXT;
ALTER TABLE news ADD COLUMN IF NOT EXISTS display_date TEXT;
ALTER TABLE news ADD COLUMN IF NOT EXISTS reading_time TEXT DEFAULT '3 min';
ALTER TABLE partners ADD COLUMN IF NOT EXISTS acronym TEXT;
ALTER TABLE partners ADD COLUMN IF NOT EXISTS location TEXT DEFAULT 'Bénin';
ALTER TABLE partners ADD COLUMN IF NOT EXISTS category_label TEXT;

-- ----------------------------------------------------------------------------
-- 5. INDEX POUR L'OPTIMISATION DES PERFORMANCES
-- ----------------------------------------------------------------------------

-- Index sur les projets
CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects (slug);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects (status);
CREATE INDEX IF NOT EXISTS idx_projects_date ON projects (date DESC);

-- Index sur les actualités
CREATE INDEX IF NOT EXISTS idx_news_slug ON news (slug);
CREATE INDEX IF NOT EXISTS idx_news_status ON news (status);
CREATE INDEX IF NOT EXISTS idx_news_date ON news (date DESC);

-- Index sur les médias associés
CREATE INDEX IF NOT EXISTS idx_media_project_id ON media (project_id);
CREATE INDEX IF NOT EXISTS idx_media_news_id ON media (news_id);
CREATE INDEX IF NOT EXISTS idx_media_type_role ON media (type, role);

-- Index sur les dons
CREATE INDEX IF NOT EXISTS idx_donations_email ON donations (email);
CREATE INDEX IF NOT EXISTS idx_donations_status ON donations (status);
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON donations (created_at DESC);

-- Index sur les formulaires de contact et newsletter
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_email ON newsletter_subscribers (email);

-- ----------------------------------------------------------------------------
-- 6. DÉCLENCHEURS (TRIGGERS) POUR LA MISE À JOUR DE updated_at
-- ----------------------------------------------------------------------------

DROP TRIGGER IF EXISTS trg_programs_updated_at ON programs;
CREATE TRIGGER trg_programs_updated_at
BEFORE UPDATE ON programs
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_projects_updated_at ON projects;
CREATE TRIGGER trg_projects_updated_at
BEFORE UPDATE ON projects
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_news_updated_at ON news;
CREATE TRIGGER trg_news_updated_at
BEFORE UPDATE ON news
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_donations_updated_at ON donations;
CREATE TRIGGER trg_donations_updated_at
BEFORE UPDATE ON donations
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. DONNÉES INITIALES DE DÉMONSTRATION (SEED DATA)
-- ----------------------------------------------------------------------------

-- 7.1. Domaines d'intervention (Programs)
INSERT INTO programs (slug, title, description, actions, impact, display_order)
VALUES
(
  'education-et-appui-scolaire',
  'Programmes d''éducation et d''appui scolaire',
  'ProGen Bénin intervient dans les écoles rurales pour améliorer la qualité de l''éducation et renforcer l''accès des enfants — en particulier des filles — à un apprentissage équitable.',
  ARRAY[
    'Renforcement des compétences fondamentales (lecture, calcul, expression écrite et orale)',
    'Ateliers de motivation scolaire, confiance en soi et développement personnel pour les élèves',
    'Accompagnement pédagogique et formation continue des enseignants en milieu rural',
    'Sensibilisation active des parents et comités de gestion sur la valeur de la scolarisation durable'
  ],
  'Des écoles mieux accompagnées, des élèves plus motivés et des enseignants mieux outillés.',
  1
),
(
  'filles-et-stem',
  'Programme Filles & STEM',
  'Un programme phare qui ouvre les portes des sciences et du numérique aux jeunes filles rurales pour encourager leur orientation vers les filières d''avenir.',
  ARRAY[
    'Initiation pratique à la robotique éducative, au codage et aux sciences expérimentales',
    'Animation de clubs STEM interactifs au sein des collèges et lycées ruraux',
    'Mentorat de proximité avec des femmes scientifiques et ingénieures modèles',
    'Ateliers d''orientation sur les carrières scientifiques, technologiques et mathématiques'
  ],
  'Réduire les inégalités de genre dans les filières scientifiques et encourager une nouvelle génération de filles innovatrices.',
  2
),
(
  'competences-numeriques',
  'Compétences numériques pour jeunes et femmes',
  'Modules ciblés permettant aux jeunes et aux femmes d''exploiter les opportunités du monde numérique pour leur émancipation professionnelle.',
  ARRAY[
    'Formation aux outils de bureautique et plateformes de travail collaboratif',
    'Sensibilisation à l''hygiène et à la sécurité numérique (protection des données)',
    'Initiation à l''e-commerce, au marketing digital et à la gestion de micro-activités',
    'Utilisation pratique des plateformes en ligne pour la recherche d''opportunités et le travail indépendant'
  ],
  'Des jeunes et des femmes capables d''utiliser le digital pour créer, entreprendre et accéder à de nouveaux marchés.',
  3
),
(
  'entrepreneuriat-social-leadership',
  'Entrepreneuriat social & leadership communautaire',
  'Autonomiser les acteurs locaux en stimulant l''esprit d''entreprise et le sens des responsabilités collectives au service du développement local.',
  ARRAY[
    'Formations intensives en leadership communautaire, gestion de projet et innovation sociale',
    'Coaching personnalisé pour la structuration et la création de micro-entreprises viables',
    'Appui technique à la mise en œuvre de solutions locales (agriculture durable, valorisation d''énergie, artisanat, services)',
    'Mobilisation et concertation communautaire autour de projets collectifs durables'
  ],
  'Des communautés rurales autonomes, résilientes et capables de porter leur propre développement économique.',
  4
),
(
  'inclusion-et-education-speciale',
  'Inclusion & éducation spéciale',
  'ProGen Bénin agit pour une école véritablement inclusive, où le handicap ne constitue plus une barrière à l''instruction et à l''épanouissement.',
  ARRAY[
    'Sensibilisation approfondie des enseignants, des camarades et des parents aux différents types de handicaps',
    'Adaptation pédagogique simple, accessible et bienveillante en salle de classe',
    'Accompagnement des établissements scolaires pour une meilleure prise en charge matérielle et humaine',
    'Plaidoyer actif pour l''éducation inclusive auprès des autorités éducatives locales et nationales'
  ],
  'Un système éducatif béninois inclusif où aucun enfant n''est laissé de côté.',
  5
),
(
  'projets-communautaires-partenariats',
  'Projets communautaires & partenariats',
  'Construire des passerelles solides entre acteurs éducatifs, citoyens, municipalités et partenaires techniques pour un impact démultiplié.',
  ARRAY[
    'Campagnes de sensibilisation de masse (santé sexuelle et reproductive, hygiène, préservation de l''environnement, droits des filles)',
    'Organisation de journées communautaires de mobilisation citoyenne et de salubrité',
    'Conception et exécution de programmes conjoints avec les ONG locales, écoles, mairies et partenaires techniques'
  ],
  'Co-construire des solutions durables avec les communautés locales et les partenaires institutionnels.',
  6
)
ON CONFLICT (slug) DO NOTHING;

-- 7.2. Indicateurs statistiques clés (Stats)
INSERT INTO stats (label, value, suffix, display_order)
SELECT '+10 000', 'Enfants et adolescents bénéficiaires', 'directs', 1
WHERE NOT EXISTS (SELECT 1 FROM stats WHERE value = 'Enfants et adolescents bénéficiaires' OR label = '+10 000');

INSERT INTO stats (label, value, suffix, display_order)
SELECT '+1 500', 'Enfants bénéficiaires de kits scolaires', 'kits', 2
WHERE NOT EXISTS (SELECT 1 FROM stats WHERE value = 'Enfants bénéficiaires de kits scolaires' OR label = '+1 500');

INSERT INTO stats (label, value, suffix, display_order)
SELECT '+20', 'Jeunes filles formées à la confection', 'certifiées', 3
WHERE NOT EXISTS (SELECT 1 FROM stats WHERE value = 'Jeunes filles formées à la confection' OR label = '+20');

INSERT INTO stats (label, value, suffix, display_order)
SELECT '+1 000', 'Élèves sensibilisés à la santé menstruelle', 'élèves', 4
WHERE NOT EXISTS (SELECT 1 FROM stats WHERE value = 'Élèves sensibilisés à la santé menstruelle' OR label = '+1 000');

-- ============================================================================
-- FIN DU FICHIER SCHEMA.SQL
-- ============================================================================
