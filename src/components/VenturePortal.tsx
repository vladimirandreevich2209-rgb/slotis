/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, FileText, Calendar, X, ArrowRight, Building, Mail, User, Phone, CheckCircle, Award, Target, TrendingUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface VenturePortalProps {
  isModalOpen: boolean;
  modalType: 'pitch_deck' | 'meeting' | null;
  onOpenModal: (type: 'pitch_deck' | 'meeting') => void;
  onCloseModal: () => void;
}

export default function VenturePortal({ isModalOpen, modalType, onOpenModal, onCloseModal }: VenturePortalProps) {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const { t, language } = useLanguage();

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const gsap = (window as any).gsap;
    const ScrollTrigger = (window as any).ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    const cards = containerRef.current?.querySelectorAll('.venture-card');
    if (!cards || cards.length === 0) return;

    const ctx = gsap.context(() => {
      cards.forEach((card, index) => {
        const glow = card.querySelector('.venture-card-glow');
        if (!glow) return;

        // Elegant GSAP timeline for scroll entry and premium glow flare
        gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            toggleActions: 'play none none none'
          }
        })
        .fromTo(card, 
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: index * 0.15 }
        )
        .fromTo(glow,
          { opacity: 0, scale: 0.8 },
          { 
            opacity: 1, 
            scale: 1, 
            duration: 1.4, 
            ease: 'power2.out',
            onComplete: () => {
              // Fade out to beautiful resting glow
              gsap.to(glow, { opacity: 0.2, duration: 1.0, ease: 'sine.out' });
            }
          },
          '-=0.5'
        );
      });
    }, containerRef.current || undefined);

    return () => {
      ctx.revert();
    };
  }, [language]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.company) return;

    setLoading(true);
    // Simulate API request
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1200);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      company: '',
      email: '',
      phone: '',
      message: ''
    });
    setSubmitted(false);
    onCloseModal();
  };

  const metrics = [
    {
      id: 1,
      title: t('vpMetric1Title'),
      value: t('vpMetric1Val'),
      desc: t('vpMetric1Desc'),
      icon: <Award className="w-5 h-5 text-violet-400" />,
    },
    {
      id: 2,
      title: t('vpMetric2Title'),
      value: t('vpMetric2Val'),
      desc: t('vpMetric2Desc'),
      icon: <TrendingUp className="w-5 h-5 text-cyan-400" />,
    },
    {
      id: 3,
      title: t('vpMetric3Title'),
      value: t('vpMetric3Val'),
      desc: t('vpMetric3Desc'),
      icon: <Target className="w-5 h-5 text-pink-400" />,
    }
  ];

  return (
    <section id="venture" className="py-24 relative overflow-hidden bg-transparent border-t border-white/10">
      {/* Background glow overlay */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-violet-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto">
          
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-4">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t('vpTag')}
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight mb-5">
              {t('vpTitlePre')}<span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">{t('vpTitleGradient')}</span>
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base max-w-2xl mx-auto">
              {t('vpSubtitle')}
            </p>
          </div>

          {/* Metrics Grid */}
          <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {metrics.map((metric) => (
              <div
                key={metric.id}
                className="venture-card glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-cyan-500/30 transition-all duration-300 opacity-0"
              >
                {/* Back-glow element animated by GSAP */}
                <div className="venture-card-glow absolute inset-0 bg-radial-at-c from-cyan-500/15 via-violet-500/5 to-transparent opacity-0 pointer-events-none z-0" />

                {/* Accent glow corner */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-500/5 to-transparent rounded-bl-full pointer-events-none group-hover:from-cyan-500/15 transition-all duration-500 z-10" />
                
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center mb-4 text-cyan-400 group-hover:border-neutral-700 transition-colors">
                    {metric.icon}
                  </div>
                  
                  <div className="text-3xl font-display font-black text-white mb-2 tracking-tight">
                    {metric.value}
                  </div>
                  
                  <div className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase mb-2">
                    {metric.title}
                  </div>
                  
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    {metric.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* FOMO Text / Pitch Pre-warm */}
          <div className="text-center max-w-3xl mx-auto mb-10">
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-semibold bg-white/[0.02] border border-white/5 px-6 py-5 rounded-2xl shadow-xl backdrop-blur-md">
              {t('vpFomoText')}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => onOpenModal('pitch_deck')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 transition-all duration-200 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-cyan-400" />
              {t('vpActionPdf')}
            </button>
            
            <button
              onClick={() => onOpenModal('meeting')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider text-white bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500 transition-all duration-200 cursor-pointer shadow-lg shadow-cyan-500/10"
            >
              <Calendar className="w-4 h-4 text-white" />
              {t('vpActionMeeting')}
            </button>
          </div>

          {/* Disclaimer */}
          <p className="text-center text-[11px] text-neutral-600 mt-6 font-mono">
            {t('vpDisclaimer')}
          </p>
        </div>
      </div>

      {/* Modal Dialog for Investors */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Modal Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={resetForm}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Modal Content Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative w-full max-w-lg bg-[#050505]/95 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl z-10 p-6 sm:p-8"
            >
              {/* Corner decorative light */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-violet-500 to-pink-500" />

              {/* Close Button */}
              <button
                onClick={resetForm}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-white hover:border-neutral-700 transition-all duration-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <AnimatePresence mode="wait">
                {!submitted ? (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Header info */}
                    <div className="mb-6">
                      <div className="inline-flex items-center gap-1.5 text-xs text-cyan-400 font-mono uppercase tracking-wider mb-2">
                        {modalType === 'pitch_deck' ? (
                          <><FileText className="w-3.5 h-3.5" /> {language === 'ru' ? 'Запрос Pitch Deck' : 'Pitch Deck Request'}</>
                        ) : (
                          <><Calendar className="w-3.5 h-3.5" /> {language === 'ru' ? 'Запись на встречу' : 'Book a Meeting'}</>
                        )}
                      </div>
                      <h3 className="font-display font-black text-2xl text-white">
                        {modalType === 'pitch_deck' 
                          ? t('vpmTitlePdf') 
                          : t('vpmTitleMeeting')}
                      </h3>
                      <p className="text-neutral-400 text-xs mt-1.5">
                        {t('vpmNotice')}
                      </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                      {/* Name input */}
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-mono font-bold mb-1.5">
                          {t('vpmLabelName')}
                        </label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-500" />
                          <input
                            type="text"
                            name="name"
                            required
                            placeholder={t('vpmNamePlace')}
                            value={formData.name}
                            onChange={handleInputChange}
                            className="w-full bg-white/[0.03] border border-white/10 focus:border-cyan-500 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-neutral-600 outline-none transition-all duration-300"
                          />
                        </div>
                      </div>

                      {/* Company input */}
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-mono font-bold mb-1.5">
                          {t('vpmLabelCompany')}
                        </label>
                        <div className="relative">
                          <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-500" />
                          <input
                            type="text"
                            name="company"
                            required
                            placeholder={t('vpmCompanyPlace')}
                            value={formData.company}
                            onChange={handleInputChange}
                            className="w-full bg-white/[0.03] border border-white/10 focus:border-cyan-500 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-neutral-600 outline-none transition-all duration-300"
                          />
                        </div>
                      </div>

                      {/* Contact email */}
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-mono font-bold mb-1.5">
                          {t('vpmLabelEmail')}
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-500" />
                          <input
                            type="email"
                            name="email"
                            required
                            placeholder={t('vpmEmailPlace')}
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full bg-white/[0.03] border border-white/10 focus:border-cyan-500 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-neutral-600 outline-none transition-all duration-300"
                          />
                        </div>
                      </div>

                      {/* Contact phone */}
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-mono font-bold mb-1.5">
                          {t('vpmLabelPhone')}
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-500" />
                          <input
                            type="tel"
                            name="phone"
                            placeholder={t('vpmPhonePlace')}
                            value={formData.phone}
                            onChange={handleInputChange}
                            className="w-full bg-white/[0.03] border border-white/10 focus:border-cyan-500 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-neutral-600 outline-none transition-all duration-300"
                          />
                        </div>
                      </div>

                      {/* Message optional */}
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-mono font-bold mb-1.5">
                          {modalType === 'pitch_deck' ? t('vpmLabelComment') : t('vpmLabelFormat')}
                        </label>
                        <textarea
                          name="message"
                          rows={3}
                          required={modalType === 'meeting'}
                          placeholder={modalType === 'pitch_deck' ? t('vpmCommentPlacePdf') : t('vpmCommentPlaceMeeting')}
                          value={formData.message}
                          onChange={handleInputChange}
                          className="w-full bg-white/[0.03] border border-white/10 focus:border-cyan-500 rounded-xl p-4 text-sm text-white placeholder-neutral-600 outline-none transition-all duration-300 resize-none"
                        />
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold text-sm uppercase tracking-wider text-black bg-white hover:bg-neutral-200 transition-colors cursor-pointer mt-4"
                      >
                        {loading ? (
                          <div className="w-5 h-5 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            {modalType === 'pitch_deck' ? t('vpmSubmitPdf') : t('vpmSubmitMeeting')}
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-8"
                  >
                    <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle className="w-8 h-8 animate-bounce" />
                    </div>

                    <h3 className="font-display font-black text-2xl text-white mb-3">
                      {t('vpmSuccessTitle')}
                    </h3>

                    <p className="text-neutral-400 text-sm leading-relaxed max-w-sm mx-auto mb-8">
                      {t('vpmSuccessDesc').replace('{name}', formData.name).replace('{email}', formData.email)}
                    </p>

                    <button
                      onClick={resetForm}
                      className="px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-neutral-900 border border-neutral-800 hover:border-neutral-700 transition-colors cursor-pointer"
                    >
                      {t('vpmCloseBtn')}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
