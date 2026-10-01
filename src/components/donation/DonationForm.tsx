import React, { useState } from 'react';
import { submitDonation, DonationPayload, DonationSubmissionResult } from '../../services/donations';

export const DonationForm: React.FC = () => {
  // Form State
  const [donationType, setDonationType] = useState<'financier' | 'nature' | 'les-deux'>('financier');

  // Financial fields
  const [amount, setAmount] = useState<string>('25000');
  const [customAmountSelected, setCustomAmountSelected] = useState<boolean>(false);
  const [currency, setCurrency] = useState<'XOF' | 'EUR' | 'USD'>('XOF');
  const [frequency, setFrequency] = useState<'ponctuel' | 'mensuel'>('ponctuel');
  const [allocation, setAllocation] = useState<string>('Là où les besoins sont les plus urgents');
  const [paymentMethod, setPaymentMethod] = useState<string>('Mobile Money (MTN MoMo, Moov Money)');

  // In-kind fields
  const [natureCategory, setNatureCategory] = useState<string>('Fournitures scolaires');
  const [natureDescription, setNatureDescription] = useState<string>('');
  const [estimatedQuantity, setEstimatedQuantity] = useState<string>('');
  const [itemCondition, setItemCondition] = useState<'neuf' | 'bon-etat' | 'a-trier'>('bon-etat');
  const [availabilityDate, setAvailabilityDate] = useState<string>('');
  const [deliveryMode, setDeliveryMode] = useState<'depot-siege' | 'enlevement' | 'transporteur'>('depot-siege');
  const [photoFileName, setPhotoFileName] = useState<string>('');

  // Coordinates
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [country, setCountry] = useState<string>('Bénin');
  const [city, setCity] = useState<string>('Abomey-Calavi');
  const [organization, setOrganization] = useState<string>('');
  const [message, setMessage] = useState<string>('');

  // Anonymity
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [publicAcknowledgement, setPublicAcknowledgement] = useState<'remerciements' | 'discret'>('remerciements');

  // Consents
  const [consentContact, setConsentContact] = useState<boolean>(true);
  const [subscribeNewsletter, setSubscribeNewsletter] = useState<boolean>(false);

  // Status & Validation
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionResult, setSubmissionResult] = useState<DonationSubmissionResult | null>(null);

  // Suggested amounts
  const suggestedAmounts = ['5000', '10000', '25000', '50000', '100000'];

  const validate = (): boolean => {
    const err: Record<string, string> = {};

    // Validate financial if active
    if (donationType === 'financier' || donationType === 'les-deux') {
      const numAmount = Number(amount);
      if (!amount || isNaN(numAmount) || numAmount <= 0) {
        err.amount = 'Veuillez saisir un montant valide supérieur à 0.';
      }
    }

    // Validate in-kind if active
    if (donationType === 'nature' || donationType === 'les-deux') {
      if (!natureDescription.trim()) {
        err.natureDescription = 'Veuillez décrire brièvement la nature et le contenu de votre don.';
      }
    }

    // Validate identity
    if (!isAnonymous && !fullName.trim()) {
      err.fullName = 'Le nom et prénom sont requis (ou cochez la case de don anonyme).';
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email)) {
      err.email = 'Veuillez saisir une adresse e-mail valide pour la réception du reçu.';
    }

    // Validate phone
    if (!phone.trim()) {
      err.phone = 'Le numéro de téléphone ou WhatsApp est requis pour la coordination.';
    }

    if (!consentContact) {
      err.consentContact = 'Vous devez accepter d\'être recontacté(e) pour valider cette promesse.';
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const payload: DonationPayload = {
        donationType,
        amount: donationType !== 'nature' ? Number(amount) : undefined,
        currency: donationType !== 'nature' ? currency : undefined,
        frequency: donationType !== 'nature' ? frequency : undefined,
        allocation: donationType !== 'nature' ? allocation : undefined,
        paymentMethod: donationType !== 'nature' ? paymentMethod : undefined,

        natureCategory: donationType !== 'financier' ? natureCategory : undefined,
        natureDescription: donationType !== 'financier' ? natureDescription : undefined,
        estimatedQuantity: donationType !== 'financier' ? estimatedQuantity : undefined,
        itemCondition: donationType !== 'financier' ? itemCondition : undefined,
        availabilityDate: donationType !== 'financier' ? availabilityDate : undefined,
        deliveryMode: donationType !== 'financier' ? deliveryMode : undefined,
        photoFileName: photoFileName || undefined,

        fullName: isAnonymous ? undefined : fullName,
        email,
        phone,
        country,
        city,
        organization: organization || undefined,
        message: message || undefined,

        isAnonymous,
        publicAcknowledgement: !isAnonymous ? publicAcknowledgement : undefined,
        consentContact,
        subscribeNewsletter,
      };

      const result = await submitDonation(payload);
      setSubmissionResult(result);
    } catch {
      setErrors({ global: 'Une erreur est survenue lors de l\'enregistrement. Veuillez réessayer.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmissionResult(null);
    setErrors({});
  };

  // If submitted successfully, show clear, sober confirmation view
  if (submissionResult) {
    return (
      <div className="bg-white border-2 border-[#1B2A5E] rounded-xl p-6 sm:p-10 shadow-xs">
        <div className="max-w-2xl mx-auto text-left space-y-6">
          <div className="inline-block px-3 py-1 bg-[#E7F3EC] text-[#2E7D5B] text-xs font-semibold uppercase tracking-wider rounded-md">
            Confirmation d'enregistrement
          </div>

          <h3 className="text-2xl sm:text-3xl font-bold text-[#1B2A5E]">
            Merci ! Votre promesse de don a bien été enregistrée.
          </h3>

          <p className="text-base text-[#4A4A4A] leading-relaxed">
            L'équipe de ProGen Bénin vous remercie chaleureusement pour votre engagement. Un membre de notre coordination prendra contact avec vous dans un délai maximal de 48 heures pour convenir des modalités pratiques et vous adresser les justificatifs officiels.
          </p>

          {/* Recap Box */}
          <div className="bg-[#F7F7F5] border border-[#E5E5E5] rounded-xl p-5 space-y-3 text-sm">
            <h4 className="font-bold text-[#1B2A5E] text-xs uppercase tracking-wider border-b border-[#E5E5E5] pb-2">
              Récapitulatif de votre promesse
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div>
                <span className="text-[#4A4A4A] block">Numéro de référence :</span>
                <strong className="font-mono text-[#1B2A5E]">{submissionResult.referenceNumber}</strong>
              </div>
              <div>
                <span className="text-[#4A4A4A] block">Date d'enregistrement :</span>
                <span className="font-medium text-[#1A1A1A]">{submissionResult.timestamp}</span>
              </div>
              <div>
                <span className="text-[#4A4A4A] block">Type d'engagement :</span>
                <span className="font-medium text-[#1A1A1A]">{submissionResult.summary.donationTypeLabel}</span>
              </div>
              <div>
                <span className="text-[#4A4A4A] block">Contact enregistré :</span>
                <span className="font-medium text-[#1A1A1A]">{submissionResult.summary.contactPerson}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E5E5E5]">
              <span className="text-[#4A4A4A] block text-xs">Détails :</span>
              <p className="font-medium text-[#1A1A1A] mt-0.5">{submissionResult.summary.details}</p>
            </div>
          </div>

          {/* Direct Support Contact Reminder */}
          <div className="bg-[#F2E3C6]/50 border border-[#F2E3C6] p-4 rounded-[4px] text-xs sm:text-sm text-[#1A1A1A]">
            <strong>Besoin d'une clarification urgente ?</strong>
            <p className="mt-1 text-[#4A4A4A]">
              Vous pouvez joindre directement le secrétariat de l'ONG au{' '}
              <a href="tel:+22969740000" className="text-[#1B2A5E] font-semibold underline">
                (+229) 69-74-00-00
              </a>{' '}
              ou par WhatsApp en mentionnant votre référence.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-5 py-2.5 text-sm font-semibold text-[#1B2A5E] bg-[#F7F7F5] border border-[#E5E5E5] hover:bg-[#EAEAEA] rounded-[4px] transition-colors"
            >
              Remplir un autre formulaire de don
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      id="faire-un-don"
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 lg:p-10 shadow-xs space-y-8 scroll-mt-24"
    >
      {errors.global && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-[4px]">
          {errors.global}
        </div>
      )}

      {/* ======================================================== */}
      {/* BLOC A — TYPE DE DON */}
      {/* ======================================================== */}
      <fieldset className="space-y-3">
        <legend className="text-base sm:text-lg font-bold text-[#1B2A5E] mb-2">
          1. Quel type de soutien souhaitez-vous apporter ?
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label
            className={`flex items-center gap-3 p-3.5 border rounded-[4px] cursor-pointer transition-colors ${
              donationType === 'financier'
                ? 'border-[#1B2A5E] bg-[#F2E3C6]/30 text-[#1B2A5E] font-semibold'
                : 'border-[#E5E5E5] hover:bg-[#F7F7F5] text-[#1A1A1A]'
            }`}
          >
            <input
              type="radio"
              name="donationType"
              value="financier"
              checked={donationType === 'financier'}
              onChange={() => setDonationType('financier')}
              className="accent-[#1B2A5E]"
            />
            <span>Don financier</span>
          </label>

          <label
            className={`flex items-center gap-3 p-3.5 border rounded-[4px] cursor-pointer transition-colors ${
              donationType === 'nature'
                ? 'border-[#1B2A5E] bg-[#F2E3C6]/30 text-[#1B2A5E] font-semibold'
                : 'border-[#E5E5E5] hover:bg-[#F7F7F5] text-[#1A1A1A]'
            }`}
          >
            <input
              type="radio"
              name="donationType"
              value="nature"
              checked={donationType === 'nature'}
              onChange={() => setDonationType('nature')}
              className="accent-[#1B2A5E]"
            />
            <span>Don en nature</span>
          </label>

          <label
            className={`flex items-center gap-3 p-3.5 border rounded-[4px] cursor-pointer transition-colors ${
              donationType === 'les-deux'
                ? 'border-[#1B2A5E] bg-[#F2E3C6]/30 text-[#1B2A5E] font-semibold'
                : 'border-[#E5E5E5] hover:bg-[#F7F7F5] text-[#1A1A1A]'
            }`}
          >
            <input
              type="radio"
              name="donationType"
              value="les-deux"
              checked={donationType === 'les-deux'}
              onChange={() => setDonationType('les-deux')}
              className="accent-[#1B2A5E]"
            />
            <span>Les deux combinés</span>
          </label>
        </div>
      </fieldset>

      {/* ======================================================== */}
      {/* BLOC B — DON FINANCIER */}
      {/* ======================================================== */}
      {(donationType === 'financier' || donationType === 'les-deux') && (
        <fieldset className="p-5 sm:p-6 bg-[#F7F7F5] border border-[#E5E5E5] rounded-[6px] space-y-6">
          <legend className="text-base font-bold text-[#1B2A5E] px-2 bg-white border border-[#E5E5E5] rounded-[4px]">
            Volet financier
          </legend>

          {/* Currency and suggested amounts */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label htmlFor="amount-input" className="text-sm font-semibold text-[#1A1A1A]">
                Montant du don <span className="text-red-600">*</span>
              </label>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#4A4A4A]">Devise :</span>
                <select
                  aria-label="Devise du don"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as 'XOF' | 'EUR' | 'USD')}
                  className="bg-white border border-[#E5E5E5] rounded-[4px] px-2 py-1 text-xs font-semibold text-[#1B2A5E]"
                >
                  <option value="XOF">FCFA (XOF)</option>
                  <option value="EUR">Euro (€)</option>
                  <option value="USD">Dollar ($)</option>
                </select>
              </div>
            </div>

            {/* Quick buttons */}
            <div className="flex flex-wrap gap-2 mb-3">
              {suggestedAmounts.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setAmount(val);
                    setCustomAmountSelected(false);
                  }}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-[4px] border transition-colors ${
                    amount === val && !customAmountSelected
                      ? 'bg-[#1B2A5E] text-white border-[#1B2A5E]'
                      : 'bg-white text-[#1A1A1A] border-[#E5E5E5] hover:bg-[#F2E3C6]/30'
                  }`}
                >
                  {Number(val).toLocaleString('fr-FR')} {currency}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCustomAmountSelected(true)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-[4px] border transition-colors ${
                  customAmountSelected
                    ? 'bg-[#1B2A5E] text-white border-[#1B2A5E]'
                    : 'bg-white text-[#1A1A1A] border-[#E5E5E5] hover:bg-[#F2E3C6]/30'
                }`}
              >
                Autre montant
              </button>
            </div>

            {/* Input field */}
            <div className="relative max-w-xs">
              <input
                id="amount-input"
                type="number"
                min="100"
                step="100"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setCustomAmountSelected(true);
                }}
                placeholder="Ex. 25000"
                className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
              />
              <span className="absolute right-3 top-2.5 text-xs font-semibold text-[#4A4A4A]">
                {currency}
              </span>
            </div>
            {errors.amount && <p className="text-xs text-red-600 mt-1">{errors.amount}</p>}
          </div>

          {/* Fréquence */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">Fréquence du don</label>
            <div className="flex gap-4">
              <label className="inline-flex items-center gap-2 text-sm text-[#1A1A1A] cursor-pointer">
                <input
                  type="radio"
                  name="frequency"
                  value="ponctuel"
                  checked={frequency === 'ponctuel'}
                  onChange={() => setFrequency('ponctuel')}
                  className="accent-[#1B2A5E]"
                />
                <span>Don ponctuel</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-[#1A1A1A] cursor-pointer">
                <input
                  type="radio"
                  name="frequency"
                  value="mensuel"
                  checked={frequency === 'mensuel'}
                  onChange={() => setFrequency('mensuel')}
                  className="accent-[#1B2A5E]"
                />
                <span>Don mensuel régulier</span>
              </label>
            </div>
          </div>

          {/* Affectation */}
          <div>
            <label htmlFor="allocation-select" className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">
              Affectation souhaitée (optionnel)
            </label>
            <select
              id="allocation-select"
              value={allocation}
              onChange={(e) => setAllocation(e.target.value)}
              className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
            >
              <option value="Là où les besoins sont les plus urgents">
                Là où les besoins sont les plus urgents (priorité ONG)
              </option>
              <option value="Éducation & appui scolaire">Éducation & appui scolaire</option>
              <option value="Filles & STEM">Filles & STEM (Sciences et Technologies)</option>
              <option value="Compétences numériques">Compétences numériques pour jeunes et femmes</option>
              <option value="Entrepreneuriat social">Entrepreneuriat social & leadership communautaire</option>
              <option value="Inclusion & éducation spéciale">Inclusion & éducation spéciale (Handicap)</option>
              <option value="Parrainage d'un enfant">Parrainage direct d'un enfant</option>
            </select>
          </div>

          {/* Moyen de paiement souhaité */}
          <div>
            <label htmlFor="payment-method-select" className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">
              Mode de règlement envisagé
            </label>
            <select
              id="payment-method-select"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
            >
              <option value="Mobile Money (MTN MoMo, Moov Money)">
                Mobile Money (MTN MoMo, Moov Money Bénin)
              </option>
              <option value="Virement bancaire">Virement bancaire (RIB Bénin / UEMOA)</option>
              <option value="Espèces">Espèces (au siège ou via agent mandaté)</option>
              <option value="Carte bancaire / PayPal">Carte bancaire / PayPal (international)</option>
            </select>

            {/* Static Instructions Box */}
            <div className="mt-3 p-4 bg-[#F2E3C6] border border-[#d9c49a] rounded-[4px] text-xs leading-relaxed text-[#1A1A1A]">
              <strong className="block font-semibold text-[#1B2A5E] mb-1">
                Instructions de paiement :
              </strong>
              <p>
                Pour les règlements par Mobile Money, les comptes officiels de l'ONG sont :
                <br />
                • <strong>MTN MoMo :</strong> (+229) 69-74-00-00 (ProGen Bénin)
                <br />
                • <strong>Moov Money :</strong> (+229) 97-52-51-68 (ProGen Bénin)
                <br />
                Pour les virements bancaires, le relevé d'identité bancaire officiel (RIB) vous sera transmis par e-mail avec accusé d'enregistrement dès soumission de votre promesse.
              </p>
            </div>
          </div>
        </fieldset>
      )}

      {/* ======================================================== */}
      {/* BLOC C — DON EN NATURE */}
      {/* ======================================================== */}
      {(donationType === 'nature' || donationType === 'les-deux') && (
        <fieldset className="p-5 sm:p-6 bg-[#F7F7F5] border border-[#E5E5E5] rounded-[6px] space-y-5">
          <legend className="text-base font-bold text-[#1B2A5E] px-2 bg-white border border-[#E5E5E5] rounded-[4px]">
            Volet don en nature
          </legend>

          {/* Catégorie */}
          <div>
            <label htmlFor="nature-category" className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">
              Catégorie d'articles <span className="text-red-600">*</span>
            </label>
            <select
              id="nature-category"
              value={natureCategory}
              onChange={(e) => setNatureCategory(e.target.value)}
              className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
            >
              <option value="Fournitures scolaires">Fournitures scolaires (cahiers, stylos, trousses, sacs)</option>
              <option value="Livres et manuels">Livres scolaires, dictionnaires et manuels de jeunesse</option>
              <option value="Matériel informatique">Matériel informatique (ordinateurs, tablettes, routeurs)</option>
              <option value="Matériel didactique">Matériel didactique et scientifique (laboratoire, maquettes)</option>
              <option value="Kits d'hygiène et serviettes réutilisables">Kits d'hygiène, tissus et serviettes lavables</option>
              <option value="Vêtements et chaussures">Vêtements et chaussures d'enfants</option>
              <option value="Jouets et jeux éducatifs">Jouets d'éveil et jeux de société éducatifs</option>
              <option value="Mobilier scolaire">Mobilier scolaire (tables-bancs, tableaux, étagères)</option>
              <option value="Services professionnels">Services professionnels (bénévolat de compétences, formation)</option>
              <option value="Autre">Autre don en nature</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="nature-description" className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">
              Description détaillée du matériel <span className="text-red-600">*</span>
            </label>
            <textarea
              id="nature-description"
              rows={3}
              value={natureDescription}
              onChange={(e) => setNatureDescription(e.target.value)}
              placeholder="Précisez le contenu, modèles, marques, volumes..."
              className="w-full bg-white border border-[#E5E5E5] rounded-[4px] p-3 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
            />
            {errors.natureDescription && (
              <p className="text-xs text-red-600 mt-1">{errors.natureDescription}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Quantité */}
            <div>
              <label htmlFor="estimated-quantity" className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">
                Quantité estimée
              </label>
              <input
                id="estimated-quantity"
                type="text"
                value={estimatedQuantity}
                onChange={(e) => setEstimatedQuantity(e.target.value)}
                placeholder="Ex. 50 cahiers, 3 ordinateurs portables"
                className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
              />
            </div>

            {/* État */}
            <div>
              <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">État du don</label>
              <div className="flex items-center gap-3 pt-1">
                <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#1A1A1A]">
                  <input
                    type="radio"
                    name="itemCondition"
                    value="neuf"
                    checked={itemCondition === 'neuf'}
                    onChange={() => setItemCondition('neuf')}
                    className="accent-[#1B2A5E]"
                  />
                  <span>Neuf</span>
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#1A1A1A]">
                  <input
                    type="radio"
                    name="itemCondition"
                    value="bon-etat"
                    checked={itemCondition === 'bon-etat'}
                    onChange={() => setItemCondition('bon-etat')}
                    className="accent-[#1B2A5E]"
                  />
                  <span>Bon état</span>
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#1A1A1A]">
                  <input
                    type="radio"
                    name="itemCondition"
                    value="a-trier"
                    checked={itemCondition === 'a-trier'}
                    onChange={() => setItemCondition('a-trier')}
                    className="accent-[#1B2A5E]"
                  />
                  <span>À trier</span>
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Disponibilité */}
            <div>
              <label htmlFor="availability-date" className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">
                Disponibilité / date souhaitée
              </label>
              <input
                id="availability-date"
                type="date"
                value={availabilityDate}
                onChange={(e) => setAvailabilityDate(e.target.value)}
                className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
              />
            </div>

            {/* Photo optionnelle */}
            <div>
              <label htmlFor="photo-file" className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">
                Photo du don (optionnel)
              </label>
              <input
                id="photo-file"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setPhotoFileName(file ? file.name : '');
                }}
                className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-1.5 text-xs text-[#4A4A4A] file:mr-2 file:py-1 file:px-2 file:rounded-[3px] file:border-0 file:text-xs file:bg-[#1B2A5E] file:text-white"
              />
            </div>
          </div>

          {/* Mode de remise */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">Mode de remise envisagé</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs sm:text-sm">
              <label className="flex items-center gap-2 p-2.5 bg-white border border-[#E5E5E5] rounded-[4px] cursor-pointer">
                <input
                  type="radio"
                  name="deliveryMode"
                  value="depot-siege"
                  checked={deliveryMode === 'depot-siege'}
                  onChange={() => setDeliveryMode('depot-siege')}
                  className="accent-[#1B2A5E]"
                />
                <span>Dépôt au siège (Abomey-Calavi)</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 bg-white border border-[#E5E5E5] rounded-[4px] cursor-pointer">
                <input
                  type="radio"
                  name="deliveryMode"
                  value="enlevement"
                  checked={deliveryMode === 'enlevement'}
                  onChange={() => setDeliveryMode('enlevement')}
                  className="accent-[#1B2A5E]"
                />
                <span>Enlèvement à organiser</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 bg-white border border-[#E5E5E5] rounded-[4px] cursor-pointer">
                <input
                  type="radio"
                  name="deliveryMode"
                  value="transporteur"
                  checked={deliveryMode === 'transporteur'}
                  onChange={() => setDeliveryMode('transporteur')}
                  className="accent-[#1B2A5E]"
                />
                <span>Envoi par transporteur</span>
              </label>
            </div>
          </div>
        </fieldset>
      )}

      {/* ======================================================== */}
      {/* BLOC E — ANONYMAT (Mise en évidence beige) */}
      {/* ======================================================== */}
      <div className="bg-[#F2E3C6] border border-[#d9c49a] rounded-[6px] p-5 sm:p-6 space-y-3">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="mt-1 w-4 h-4 accent-[#1B2A5E] rounded-xs"
          />
          <div>
            <span className="text-sm sm:text-base font-bold text-[#1B2A5E]">
              Je souhaite que mon don reste anonyme.
            </span>
            <p className="text-xs sm:text-sm text-[#4A4A4A] mt-1 leading-relaxed">
              Votre don ne sera pas mentionné dans nos listes de donateurs ni dans nos publications. Vos coordonnées restent strictement confidentielles et servent uniquement à vous transmettre votre reçu et à la logistique.
            </p>
          </div>
        </label>

        {!isAnonymous && (
          <div className="pt-3 border-t border-[#d9c49a]/70 pl-7 space-y-2">
            <span className="block text-xs font-semibold text-[#1B2A5E] uppercase tracking-wider">
              Affichage de votre soutien :
            </span>
            <div className="space-y-1.5 text-xs sm:text-sm text-[#1A1A1A]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="publicAcknowledgement"
                  value="remerciements"
                  checked={publicAcknowledgement === 'remerciements'}
                  onChange={() => setPublicAcknowledgement('remerciements')}
                  className="accent-[#1B2A5E]"
                />
                <span>J'accepte que mon nom apparaisse dans les remerciements des donateurs</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="publicAcknowledgement"
                  value="discret"
                  checked={publicAcknowledgement === 'discret'}
                  onChange={() => setPublicAcknowledgement('discret')}
                  className="accent-[#1B2A5E]"
                />
                <span>Je préfère ne pas apparaître publiquement, sans rester anonyme</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* BLOC D — VOS COORDONNÉES */}
      {/* ======================================================== */}
      <fieldset className="space-y-4">
        <legend className="text-base sm:text-lg font-bold text-[#1B2A5E] mb-2">
          2. Vos coordonnées de contact
        </legend>

        {/* Nom & Prénom — masqué ou désactivé si anonyme */}
        {!isAnonymous ? (
          <div>
            <label htmlFor="fullname" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
              Nom et prénom <span className="text-red-600">*</span>
            </label>
            <input
              id="fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ex. Aminata Diallo ou Jean Dossou"
              className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
            />
            {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>}
          </div>
        ) : (
          <div className="p-3 bg-[#F7F7F5] border border-[#E5E5E5] rounded-[4px] text-xs text-[#4A4A4A] italic">
            Nom et prénom masqués en raison de l'option de don anonyme choisie.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
              Adresse e-mail (pour le reçu) <span className="text-red-600">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@exemple.com"
              className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
              Téléphone / WhatsApp <span className="text-red-600">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(+229) 97 00 00 00"
              className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
            />
            {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="country" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
              Pays de résidence
            </label>
            <input
              id="country"
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Bénin, France, etc."
              className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
            />
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
              Ville
            </label>
            <input
              id="city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Abomey-Calavi, Cotonou, Parakou..."
              className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
            />
          </div>

          <div>
            <label htmlFor="organization" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
              Organisation (optionnel)
            </label>
            <input
              id="organization"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Entreprise, association..."
              className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
            />
          </div>
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
            Message ou précision particulière (optionnel)
          </label>
          <textarea
            id="message"
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Un mot d'encouragement ou une consigne particulière pour l'équipe..."
            className="w-full bg-white border border-[#E5E5E5] rounded-[4px] p-3 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
          />
        </div>
      </fieldset>

      {/* ======================================================== */}
      {/* BLOC F — CONSENTEMENT ET ENVOI */}
      {/* ======================================================== */}
      <div className="pt-4 border-t border-[#E5E5E5] space-y-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consentContact}
            onChange={(e) => setConsentContact(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#1B2A5E] rounded-xs"
          />
          <span className="text-xs sm:text-sm text-[#1A1A1A]">
            J'accepte d'être recontacté(e) par l'équipe de ProGen Bénin au sujet de ma promesse de don.{' '}
            <span className="text-red-600">*</span>
          </span>
        </label>
        {errors.consentContact && (
          <p className="text-xs text-red-600 pl-7">{errors.consentContact}</p>
        )}

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={subscribeNewsletter}
            onChange={(e) => setSubscribeNewsletter(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#1B2A5E] rounded-xs"
          />
          <span className="text-xs sm:text-sm text-[#4A4A4A]">
            Je souhaite recevoir la lettre d'information périodique sur les projets et actualités de ProGen Bénin.
          </span>
        </label>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-8 py-3.5 text-base font-bold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors shadow-xs disabled:opacity-50"
          >
            {isSubmitting ? 'Enregistrement en cours...' : 'Envoyer ma promesse de don'}
          </button>
        </div>

        <p className="text-xs text-[#4A4A4A] italic leading-normal">
          Ce formulaire enregistre votre intention de don. Un membre de l'équipe vous contactera sous 48 h pour finaliser la démarche.
        </p>
      </div>
    </form>
  );
};
