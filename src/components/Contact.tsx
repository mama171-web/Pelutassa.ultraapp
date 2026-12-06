import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare } from 'lucide-react';
import { Language, ContactFormData } from '../types';
import { TRANSLATIONS, PASTEL_COLORS } from '../data/translations';
import { PelutassaLogo } from './PelutassaLogo';

interface ContactProps {
  currentLang: Language;
}

type ContactTopic = 'general' | 'design' | 'order' | 'gift';

const TOPIC_OPTIONS: Record<Language, { id: ContactTopic; label: string }[]> = {
  ca: [
    { id: 'general', label: 'Consulta general' },
    { id: 'design', label: 'Dubtes amb la foto o disseny' },
    { id: 'order', label: 'Ajuda amb una comanda (PTZ)' },
    { id: 'gift', label: 'Regals o encàrrecs especials' },
  ],
  es: [
    { id: 'general', label: 'Consulta general' },
    { id: 'design', label: 'Dudas con la foto o diseño' },
    { id: 'order', label: 'Ayuda con un pedido (PTZ)' },
    { id: 'gift', label: 'Regalos o encargos especiales' },
  ],
  pt: [
    { id: 'general', label: 'Dúvida geral' },
    { id: 'design', label: 'Ajuda com a foto ou design' },
    { id: 'order', label: 'Ajuda com um pedido (PTZ)' },
    { id: 'gift', label: 'Presentes ou encomendas especiais' },
  ],
};

export const Contact: React.FC<ContactProps> = ({ currentLang }) => {
  const t = TRANSLATIONS[currentLang];

  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    petName: '',
    selectedColorId: 'blau-cel',
    message: '',
  });
  const [topic, setTopic] = useState<ContactTopic>('general');
  const [phone, setPhone] = useState('');
  const [orderCode, setOrderCode] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const topicLabels = TOPIC_OPTIONS[currentLang];
  const activeTopicLabel = topicLabels.find((item) => item.id === topic)?.label || topic;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const response = await fetch('https://formspree.io/f/mqpqwwap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          _subject: `[Pelutassa Contacte] ${activeTopicLabel} · ${formData.name}`,
          topic: activeTopicLabel,
          name: formData.name,
          email: formData.email,
          phone: phone.trim() || undefined,
          orderCode: orderCode.trim() || undefined,
          petName: formData.petName,
          selectedColor: formData.selectedColorId,
          message: formData.message,
        }),
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        setErrorMsg(
          currentLang === 'pt'
            ? 'Não foi possível enviar a mensagem. Tenta novamente em alguns instantes.'
            : currentLang === 'es'
              ? 'No se ha podido enviar el mensaje. Inténtalo de nuevo en unos instantes.'
              : 'No s’ha pogut enviar el missatge. Torna-ho a intentar d’aquí a uns instants.'
        );
      }
    } catch (err) {
      console.error('Error submitting form to Formspree:', err);
      setErrorMsg(
        currentLang === 'pt'
          ? 'Erro de ligação ao enviar o formulário. Verifica a tua ligação e tenta novamente.'
          : currentLang === 'es'
            ? 'Error de conexión al enviar el formulario. Comprueba tu conexión e inténtalo de nuevo.'
            : 'Error de connexió en enviar el formulari. Comprova la connexió i torna-ho a intentar.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      petName: '',
      selectedColorId: 'blau-cel',
      message: '',
    });
    setTopic('general');
    setPhone('');
    setOrderCode('');
    setSubmitted(false);
    setErrorMsg(null);
  };

  const topicFieldLabel =
    currentLang === 'pt' ? 'Motivo do contacto' : currentLang === 'es' ? 'Motivo de contacto' : 'Motiu de contacte';
  const phoneFieldLabel =
    currentLang === 'pt' ? 'Telefone / WhatsApp (opcional)' : currentLang === 'es' ? 'Teléfono (opcional)' : 'Telèfon (opcional)';
  const orderCodeLabel =
    currentLang === 'pt' ? 'Código do pedido (opcional)' : currentLang === 'es' ? 'Código de pedido (opcional)' : 'Codi de comanda (opcional)';

  return (
    <section className="py-12 lg:py-20 bg-[#F7F9FC] min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="max-w-3xl mx-auto text-center mb-14">
          <p className="text-xs font-bold uppercase tracking-wider text-[#3B5B82] mb-2">
            {t.contact.kicker}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E324B] tracking-tight mb-4">
            {t.contact.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
            {t.contact.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Vila-Seca, Tarragona & Direct Contact Info */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#C3D1E2] p-6 rounded-3xl border border-[#AEBFD4] shadow-xs flex items-center gap-4">
              <div className="bg-[#EBF2FF] p-1 rounded-2xl shadow-xs border border-[#AEBFD4] overflow-hidden shrink-0">
                <PelutassaLogo size="md" showText={false} />
              </div>
              <div>
                <h2 className="text-lg font-black tracking-wider text-[#1E324B] uppercase">
                  PELUTASSA
                </h2>
                <p className="text-xs font-bold text-[#243B53]">
                  {t.customizer.guaranteeNote}
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#C3D1E2] flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-[#EDF2F8] text-[#1E324B] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1E324B] mb-1">
                  {t.contact.officeTitle}
                </h3>
                <p className="text-xs text-slate-600 font-semibold">
                  {t.contact.officeAddress}
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#C3D1E2] flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-[#EDF2F8] text-[#1E324B] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1E324B] mb-1">Email</h3>
                <a
                  href={`mailto:${t.contact.emailSupport}`}
                  className="text-xs font-bold text-[#243B53] hover:underline"
                >
                  {t.contact.emailSupport}
                </a>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#C3D1E2] flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-[#EDF2F8] text-[#1E324B] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1E324B] mb-1">
                  {currentLang === 'pt' ? 'WhatsApp / Atendimento' : 'Telèfon / Atenció'}
                </h3>
                <p className="text-xs font-bold text-slate-700 font-mono">
                  {t.contact.phoneSupport}
                </p>
              </div>
            </div>

            <div className="bg-[#EDF2F8] p-5 rounded-3xl border border-[#C3D1E2] flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-2xl bg-white text-[#243B53] flex items-center justify-center shrink-0 border border-[#C3D1E2]">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="text-xs text-slate-700 leading-relaxed">
                <p className="font-bold text-[#1E324B] mb-0.5">
                  {currentLang === 'pt'
                    ? 'Contacto direto unificado'
                    : currentLang === 'es'
                      ? 'Contacto directo unificado'
                      : 'Contacte directe unificat'}
                </p>
                <p className="font-medium">
                  {currentLang === 'pt'
                    ? 'Todas as consultas, dúvidas de fotos ou ajuda com pedidos são recebidas diretamente aqui.'
                    : currentLang === 'es'
                      ? 'Todas tus consultas, dudas sobre fotos o ayuda con pedidos llegan directamente desde este formulario.'
                      : 'Totes les consultes, dubtes sobre fotos o ajuda amb comandes arriben directament des d’aquest formulari.'}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Unified Formspree Contact Form */}
          <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-[#C3D1E2] shadow-sm">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-[#1E324B]">
                  {t.contact.successTitle}
                </h3>
                <p className="text-sm text-slate-600 max-w-sm mx-auto font-medium">
                  {t.contact.successDesc}
                </p>
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-6 py-2.5 text-xs font-bold text-[#1E324B] bg-[#EDF2F8] border border-[#C3D1E2] rounded-full hover:bg-[#C3D1E2]/60 transition-colors cursor-pointer"
                  >
                    {currentLang === 'pt'
                      ? 'Enviar outra mensagem'
                      : currentLang === 'es'
                        ? 'Enviar otro mensaje'
                        : 'Enviar un altre missatge'}
                  </button>
                </div>
              </div>
            ) : (
              <form
                action="https://formspree.io/f/mqpqwwap"
                method="POST"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {topicFieldLabel}
                  </label>
                  <select
                    name="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as ContactTopic)}
                    className="w-full px-4 py-2.5 text-sm rounded-2xl border border-[#C3D1E2] focus:outline-none focus:ring-2 focus:ring-[#243B53] bg-[#F7F9FC] font-medium cursor-pointer"
                  >
                    {topicLabels.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.contact.formName} *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ex: Maria Rovira"
                      className="w-full px-4 py-2.5 text-sm rounded-2xl border border-[#C3D1E2] focus:outline-none focus:ring-2 focus:ring-[#243B53] bg-[#F7F9FC] font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.contact.formEmail} *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="nom@exemple.com"
                      className="w-full px-4 py-2.5 text-sm rounded-2xl border border-[#C3D1E2] focus:outline-none focus:ring-2 focus:ring-[#243B53] bg-[#F7F9FC] font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {phoneFieldLabel}
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="612 345 678"
                      className="w-full px-4 py-2.5 text-sm rounded-2xl border border-[#C3D1E2] focus:outline-none focus:ring-2 focus:ring-[#243B53] bg-[#F7F9FC] font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {orderCodeLabel}
                    </label>
                    <input
                      type="text"
                      name="orderCode"
                      value={orderCode}
                      onChange={(e) => setOrderCode(e.target.value)}
                      placeholder="Ex: PTZ-1042"
                      className="w-full px-4 py-2.5 text-sm rounded-2xl border border-[#C3D1E2] focus:outline-none focus:ring-2 focus:ring-[#243B53] bg-[#F7F9FC] font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.contact.formPetName}
                    </label>
                    <input
                      type="text"
                      name="petName"
                      value={formData.petName}
                      onChange={(e) => setFormData({ ...formData, petName: e.target.value })}
                      placeholder="Ex: Toby, Luna, Max..."
                      className="w-full px-4 py-2.5 text-sm rounded-2xl border border-[#C3D1E2] focus:outline-none focus:ring-2 focus:ring-[#243B53] bg-[#F7F9FC] font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.contact.formColor}
                    </label>
                    <select
                      name="selectedColor"
                      value={formData.selectedColorId}
                      onChange={(e) => setFormData({ ...formData, selectedColorId: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-2xl border border-[#C3D1E2] focus:outline-none focus:ring-2 focus:ring-[#243B53] bg-[#F7F9FC] font-medium cursor-pointer"
                    >
                      {PASTEL_COLORS.map((col) => (
                        <option key={col.id} value={col.id}>
                          {col.name[currentLang]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.contact.formMessage}
                  </label>
                  <textarea
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder={t.contact.formPlaceholder}
                    className="w-full px-4 py-2.5 text-sm rounded-2xl border border-[#C3D1E2] focus:outline-none focus:ring-2 focus:ring-[#243B53] bg-[#F7F9FC] font-medium"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-[#243B53] hover:bg-[#1E324B] disabled:bg-slate-400 text-white text-sm font-bold rounded-full shadow-md transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>{t.contact.sendingBtn}</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#C3D1E2]" />
                      <span>{t.contact.sendBtn}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </section>
  );
};
