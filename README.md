# ProGen Bénin — Site Web Officiel de l'ONG

Site web institutionnel officiel de l'ONG **Prochaine Génération Bénin (ProGen Bénin)**, organisation dédiée à l'éducation, au leadership et à l'autonomisation des filles, des jeunes et des terroirs ruraux au Bénin.

---

## 1. Identité & Charte Graphique

- **Couleur principale (Bleu marine ProGen)** : `#1B2A5E`
- **Couleur secondaire (Beige / Sable ProGen)** : `#F2E3C6`
- **Bleu marine foncé (Survols)** : `#131F45`
- **Fonds alternés neutres** : `#FFFFFF` / `#F7F7F5`
- **Texte courant** : `#1A1A1A` et `#4A4A4A`
- **Statuts officiels** :
  - **En cours** : `#2E6DA4` sur `#E8F0F8`
  - **Terminé** : `#2E7D5B` sur `#E7F3EC`
  - **À venir** : `#C97A2B` sur `#FBF0E2`

---

## 2. Démarrage du Projet

### Installation des dépendances
```bash
npm install
```

### Lancement du serveur de développement (port 3000)
```bash
npm run dev
```

### Compilation de production
```bash
npm run build
```

---

## 3. Architecture et Emplacement des Données

Toutes les données du site sont structurées sous forme d'objets TypeScript modulaires et éditables comme des articles WordPress dans le dossier `src/data/` :

- **Projets (`src/data/projects.ts`)** : Contient les 13 projets (LCA, Parrainage, Millennium School, Enfance Épanouie, Back to School, English as a Game, Pro-RCNJF, ECPS, etc.) avec leurs objectifs, résultats, zones, bénéficiaires et statuts.
- **Actualités (`src/data/news.ts`)** : Contient les articles d'actualités, communiqués officiels et comptes-rendus de terrain.
- **Domaines d'intervention (`src/data/programs.ts`)** : Les 6 piliers majeurs de l'ONG (Éducation, Filles & STEM, Numérique, Entrepreneuriat social, Inclusion, Projets communautaires).
- **Chiffres clés d'impact (`src/data/stats.ts`)** : Métriques d'impact (+10 000 bénéficiaires, +1 500 kits scolaires, etc.).
- **Partenaires (`src/data/partners.ts`)** : Liste des institutions partenaires et typologies d'alliances.

---

## 4. Branchement du Formulaire de Don

Le formulaire de don (`/soutenir#faire-un-don`) prend en charge :
- Les dons financiers (choix de devise, montant suggéré ou libre, fréquence, affectation, mode de paiement)
- Les dons en nature (catégorie, description, état, logistique de remise, photo)
- L'anonymat strict (masquage du nom/prénom tout en conservant l'e-mail/téléphone pour le reçu)
- La génération d'une référence officielle et d'un écran de confirmation détaillé

Le code de soumission est isolé dans **`src/services/donations.ts`** :
```typescript
export async function submitDonation(data: DonationPayload): Promise<DonationSubmissionResult> {
  // 👉 Branchez ici votre backend, webhook Google Sheets, Formspree, ou passerelle Mobile Money (FedaPay, KKiaPay)
  // ...
}
```

---

## 5. Remplacement des Images et du Logo

- **Logo officiel** : Le logo est présent dans `public/logo.svg` ainsi que rendu vectoriellement dans `src/components/common/Logo.tsx` pour une netteté absolue en toute résolution.
- **Photos des projets et d'en-tête** : Référencées dans `src/assets/images/index.ts`. Vous pouvez y ajouter vos propres photos prises sur le terrain en remplaçant les imports correspondants.

---

## 6. Informations Légales de l'ONG

- **Dénomination** : Prochaine Génération Bénin (ProGen Bénin)
- **Reconnaissance** : n°2022/3357/DEP-LIT/SG/SAG-Assoc
- **Siège** : Arconville Lot 643, Parcelle K-A2, ABOMEY-CALAVI, République du Bénin
- **BP** : 1272 Abomey-Calavi
- **Téléphones** : (+229) 69-74-00-00 / (+229) 97-52-51-68
- **E-mail** : contact@progenbenin.org
- **Zones d'intervention** : Littoral, Atlantique, Borgou, Zou, Couffo
