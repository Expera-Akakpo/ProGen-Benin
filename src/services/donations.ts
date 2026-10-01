/**
 * Service de traitement des intentions et promesses de dons pour ProGen Bénin.
 * 
 * NOTE D'INTÉGRATION :
 * Ce module est actuellement configuré pour enregistrer les promesses de don
 * en simulant une latence réseau réaliste (promesse résolue après 600ms).
 * 
 * Pour connecter ce formulaire à votre backend ou service tiers :
 * 1. Formspree / EmailJS : envoyez le payload JSON via un `fetch('https://formspree.io/f/VOTRE_ID', ...)`
 * 2. Google Sheets via Webhook (Google Apps Script) : effectuez un `fetch(GOOGLE_SCRIPT_URL, { method: 'POST', body: JSON.stringify(donationData) })`
 * 3. API interne ou passerelle Mobile Money (MTN MoMo, Moov Money, FedaPay, KKiaPay) :
 *    insérez l'appel d'initialisation de transaction dans la fonction ci-dessous.
 */

export interface DonationPayload {
  // Type de don
  donationType: 'financier' | 'nature' | 'les-deux';

  // Volet financier (si applicable)
  amount?: number;
  currency?: 'XOF' | 'EUR' | 'USD';
  frequency?: 'ponctuel' | 'mensuel';
  allocation?: string;
  paymentMethod?: string;

  // Volet en nature (si applicable)
  natureCategory?: string;
  natureDescription?: string;
  estimatedQuantity?: string;
  itemCondition?: 'neuf' | 'bon-etat' | 'a-trier';
  availabilityDate?: string;
  photoFileName?: string;
  deliveryMode?: 'depot-siege' | 'enlevement' | 'transporteur';

  // Coordonnées
  fullName?: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  organization?: string;
  message?: string;

  // Anonymat
  isAnonymous: boolean;
  publicAcknowledgement?: 'remerciements' | 'discret';

  // Consentements
  consentContact: boolean;
  subscribeNewsletter?: boolean;
}

export interface DonationSubmissionResult {
  success: boolean;
  referenceNumber: string;
  timestamp: string;
  message: string;
  summary: {
    donationTypeLabel: string;
    details: string;
    contactPerson: string;
  };
}

export async function submitDonation(data: DonationPayload): Promise<DonationSubmissionResult> {
  // Simuler le délai réseau court (600ms)
  await new Promise((resolve) => setTimeout(resolve, 600));

  // Génération d'une référence unique au format PROGEN-DON-YYYYMMDD-XXXX
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const referenceNumber = `PROGEN-DON-${dateStr}-${randomSuffix}`;

  // Log utile en développement
  console.log('[ProGen Bénin] Nouvelle promesse de don reçue:', {
    referenceNumber,
    timestamp: new Date().toISOString(),
    payload: data,
  });

  // Construction du résumé pour l'écran de confirmation
  let typeLabel = 'Don financier';
  let detailsText = '';

  if (data.donationType === 'financier') {
    typeLabel = 'Don financier';
    detailsText = `${data.amount?.toLocaleString('fr-FR')} ${data.currency || 'FCFA'} (${data.frequency === 'mensuel' ? 'Mensuel' : 'Ponctuel'}) — Affectation : ${data.allocation || 'Besoins les plus urgents'}`;
  } else if (data.donationType === 'nature') {
    typeLabel = 'Don en nature';
    detailsText = `${data.natureCategory || 'Matériel'} — ${data.natureDescription?.slice(0, 80) || ''}... (Mode : ${data.deliveryMode || 'Dépôt au siège'})`;
  } else {
    typeLabel = 'Don combiné (Financier & En nature)';
    detailsText = `${data.amount?.toLocaleString('fr-FR')} ${data.currency || 'FCFA'} + don de matériel (${data.natureCategory || 'Fournitures'})`;
  }

  const contactDisplay = data.isAnonymous
    ? 'Donateur anonyme (Reçu envoyé à ' + data.email + ')'
    : `${data.fullName || 'Donateur'} (${data.email})`;

  return {
    success: true,
    referenceNumber,
    timestamp: new Date().toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    message: 'Votre promesse de don a été enregistrée avec succès.',
    summary: {
      donationTypeLabel: typeLabel,
      details: detailsText,
      contactPerson: contactDisplay,
    },
  };
}
