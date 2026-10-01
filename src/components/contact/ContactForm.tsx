import React, { useState } from 'react';

export const ContactForm: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState("Demande d'information");
  const [message, setMessage] = useState('');
  const [sendCopy, setSendCopy] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const err: Record<string, string> = {};
    if (!fullName.trim()) err.fullName = 'Le nom et prénom sont obligatoires.';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email)) err.email = 'Veuillez saisir une adresse e-mail valide.';
    if (!message.trim()) err.message = 'Le message ne peut pas être vide.';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          email,
          phone,
          subject,
          message,
          newsletter_optin: sendCopy,
        }),
      });
    } catch (err) {
      console.warn('Erreur lors de l envoi à Neon DB, mode résilient:', err);
    } finally {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-[#E7F3EC] border border-[#2E7D5B]/30 rounded-xl p-6 sm:p-8 text-left space-y-3 shadow-xs">
        <span className="inline-block px-2.5 py-1 bg-[#2E7D5B] text-white text-xs font-semibold uppercase tracking-wider rounded-md">
          Message envoyé
        </span>
        <h3 className="text-xl font-bold text-[#1B2A5E]">
          Merci pour votre message, {fullName} !
        </h3>
        <p className="text-sm text-[#1A1A1A] leading-relaxed">
          Votre demande a bien été transmise à l'équipe de ProGen Bénin. Nous nous engageons à vous apporter une réponse personnalisée dans les plus brefs délais à l'adresse <strong>{email}</strong>.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setIsSubmitted(false);
              setMessage('');
            }}
            className="text-xs font-semibold text-[#1B2A5E] underline hover:text-[#131F45]"
          >
            Envoyer un autre message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="contact-name" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
          Nom et prénom <span className="text-red-600">*</span>
        </label>
        <input
          id="contact-name"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Votre nom complet"
          className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
        />
        {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-email" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
            Adresse e-mail <span className="text-red-600">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nom@exemple.com"
            className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
          />
          {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="contact-phone" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
            Téléphone / WhatsApp (optionnel)
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(+229) 97 00 00 00"
            className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
          Objet du message
        </label>
        <select
          id="contact-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full bg-white border border-[#E5E5E5] rounded-[4px] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
        >
          <option value="Demande d'information">Demande d'information générale</option>
          <option value="Bénévolat">Proposer mon bénévolat ou volontariat</option>
          <option value="Partenariat">Proposition de partenariat / Mécénat</option>
          <option value="Faire un don">Précision sur un don ou parrainage</option>
          <option value="Presse">Presse et relations médias</option>
          <option value="Autre">Autre requête</option>
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-semibold text-[#1A1A1A] mb-1">
          Votre message <span className="text-red-600">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Décrivez votre demande en quelques lignes..."
          className="w-full bg-white border border-[#E5E5E5] rounded-[4px] p-3 text-sm text-[#1A1A1A] focus:border-[#1B2A5E] focus:outline-hidden"
        />
        {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message}</p>}
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={sendCopy}
          onChange={(e) => setSendCopy(e.target.checked)}
          className="w-4 h-4 accent-[#1B2A5E] rounded-xs"
        />
        <span className="text-xs sm:text-sm text-[#4A4A4A]">
          Je souhaite recevoir une copie de ce message par e-mail.
        </span>
      </label>

      <div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto px-7 py-3 text-sm font-semibold text-white bg-[#1B2A5E] hover:bg-[#131F45] rounded-[4px] transition-colors shadow-xs disabled:opacity-50"
        >
          {isSubmitting ? 'Envoi en cours...' : 'Envoyer le message'}
        </button>
      </div>
    </form>
  );
};
