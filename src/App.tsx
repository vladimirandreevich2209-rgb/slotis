/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles, MessageSquare, ShieldCheck, Mail, Globe, Users, TrendingUp, Shield, X } from 'lucide-react';

import Header from './components/Header';
import SlotisEcosystem from './components/SlotisEcosystem';
import Simulator from './components/Simulator';
import RoiCalculator from './components/RoiCalculator';
import ReferralRewards from './components/ReferralRewards';
import FaqSection from './components/FaqSection';
import WaitlistForm from './components/WaitlistForm';
import VenturePortal from './components/VenturePortal';
import PwaBanner from './components/PwaBanner';
import { CookieBanner } from './components/CookieBanner';
import { useLanguage } from './context/LanguageContext';

export default function App() {
  const [isVentureModalOpen, setIsVentureModalOpen] = useState(false);
  const [ventureModalType, setVentureModalType] = useState<'pitch_deck' | 'meeting' | null>(null);
  const { t, language } = useLanguage();
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const heroHeight = window.innerHeight * 0.5;
      const waitlistElement = document.getElementById('waitlist');
      let waitlistTop = Infinity;
      if (waitlistElement) {
        waitlistTop = waitlistElement.getBoundingClientRect().top + window.scrollY;
      }
      
      const currentScroll = window.scrollY;
      // Show button if scrolled past 50% of screen height and not yet fully inside waitlist section
      if (currentScroll > heroHeight && currentScroll < (waitlistTop - window.innerHeight * 0.7)) {
        setShowFloatingCta(true);
      } else {
        setShowFloatingCta(false);
      }

      // Calculate scroll progress percentage
      const totalScrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScrollHeight > 0) {
        setScrollProgress((currentScroll / totalScrollHeight) * 100);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Initialize on mount
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenVentureModal = (type: 'pitch_deck' | 'meeting') => {
    setVentureModalType(type);
    setIsVentureModalOpen(true);
  };

  const handleCloseVentureModal = () => {
    setIsVentureModalOpen(false);
    setVentureModalType(null);
  };

  return (
    <div className="min-h-screen bg-transparent text-neutral-200 relative">
      {/* SCROLL PROGRESS BAR */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-neutral-950/40 z-[100] pointer-events-none">
        <div 
          className="h-full theme-gradient-to-r transition-all duration-75 ease-out shadow-[0_0_8px_var(--theme-glow-cyan)]" 
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* GLOBAL GLOW EFFECTS */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-radial-at-t from-violet-600/10 via-transparent to-transparent pointer-events-none z-0" />
      <div className="absolute top-[10%] left-[10%] w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[150px] pointer-events-none z-0" />

      {/* HEADER */}
      <Header
        onJoinClick={() => scrollToSection('waitlist')}
        onInvestorClick={() => handleOpenVentureModal('meeting')}
      />

      {/* HERO SECTION */}
      <section className="pt-32 pb-20 md:pt-44 md:pb-28 relative overflow-hidden flex flex-col items-center justify-center min-h-[90vh]">
        {/* Subtle decorative mesh grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_60%,transparent_100%)] pointer-events-none opacity-40" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center flex flex-col items-center">
          
          {/* Top Banner Tag */}
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-violet-500/10 via-neutral-900 to-cyan-500/10 border border-violet-500/25 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-violet-300 mb-8"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>{t('heroBadge')}</span>
          </motion.div>

          {/* Main H1 Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-display font-black text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white tracking-tight leading-[1.05] max-w-5xl mb-8"
          >
            {t('heroTitlePre')}
            <span className="bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
              {t('heroTitleGradient')}
            </span>
          </motion.h1>

          {/* Descriptive Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-neutral-400 text-sm sm:text-base md:text-lg max-w-3xl leading-relaxed mb-10 text-center animate-fade-in"
          >
            {t('heroSubtitle')}
          </motion.p>

          {/* Main Glowing Call to Action Button */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <button
              onClick={() => scrollToSection('waitlist')}
              className="neon-btn-pulse relative overflow-hidden group py-4 px-8 rounded-2xl text-sm sm:text-base font-black uppercase tracking-widest text-white transition-all duration-300 bg-gradient-to-r from-violet-600 via-pink-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 shadow-xl shadow-violet-500/20 hover:shadow-violet-500/40 cursor-pointer active:scale-98"
            >
              <span className="relative z-10 flex items-center justify-center gap-2.5">
                {t('heroCta')}
                <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1.5 transition-transform duration-300" />
              </span>
              {/* Internal animation overlay */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out" />
            </button>
          </motion.div>

          {/* Quick Metrics / Social Trust */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 mt-16 text-xs sm:text-sm font-mono text-neutral-500"
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-cyan-400" />
              <span>{t('trustAi')}</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-violet-400" />
              <span>{t('trustNoShow')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-pink-400" />
              <span>{t('trustPwa')}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ECOSYSTEM SECTION */}
      <SlotisEcosystem />

      {/* INTERACTIVE SIMULATOR (BLOCK 3) */}
      <Simulator />

      {/* ROI CALCULATOR SECTION */}
      <RoiCalculator />

      {/* REFERRAL REWARDS SECTION */}
      <ReferralRewards />

      {/* WAITLIST & GAMIFICATION (BLOCK 4) */}
      <WaitlistForm />

      {/* FAQ SECTION */}
      <FaqSection />

      {/* VENTURE PORTAL (BLOCK 5) */}
      <VenturePortal
        isModalOpen={isVentureModalOpen}
        modalType={ventureModalType}
        onOpenModal={handleOpenVentureModal}
        onCloseModal={handleCloseVentureModal}
      />

      {/* FOOTER (BLOCK 6) */}
      <footer className="bg-transparent border-t border-white/10 py-12 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pb-8 border-b border-white/5">
            
            {/* Logo and Tagline */}
            <div className="flex flex-col items-center md:items-start gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 p-[1px] flex items-center justify-center">
                  <div className="w-full h-full bg-[#050505] rounded-[10px] flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                  </div>
                </div>
                <span className="font-display font-extrabold text-xl tracking-[0.15em] bg-gradient-to-r from-white to-neutral-400 bg-clip-text text-transparent">
                  SLOTIS
                </span>
              </div>
              <p className="text-xs text-neutral-500 text-center md:text-left">
                {t('footerDesc')}
              </p>
            </div>

            {/* Support / VC Contacts */}
            <div className="flex flex-col items-center md:items-end gap-2 text-sm">
              <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-500 uppercase">
                {t('footerFounders')}
              </span>
              <div className="flex flex-col items-center md:items-end gap-1.5">
                <a 
                  href="mailto:CEO@slotis.io" 
                  className="text-neutral-300 hover:text-white transition-colors flex items-center gap-1.5 hover:underline"
                >
                  <Mail className="w-4 h-4 text-cyan-400" />
                  CEO@slotis.io
                </a>
                
                {/* Compliant Russian-centric Social Buttons */}
                <div className="flex items-center gap-3 mt-1">
                  <a 
                    href="https://vk.com/slotis" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-neutral-400 hover:text-[#4c75a3] transition-colors flex items-center gap-1.5 text-xs font-medium"
                    title="Мы в ВКонтакте"
                  >
                    <i className="fa-brands fa-vk text-sm text-[#4c75a3]"></i>
                    <span>ВКонтакте</span>
                  </a>
                  <span className="text-neutral-700 select-none">|</span>
                  <a 
                    href="https://t.me/slotis_io" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-neutral-400 hover:text-[#24A1DE] transition-colors flex items-center gap-1.5 text-xs font-medium"
                    title="Канал в Telegram"
                  >
                    <i className="fa-brands fa-telegram text-sm text-[#24A1DE]"></i>
                    <span>Telegram</span>
                  </a>
                </div>
              </div>
            </div>

          </div>

          {/* Copyright, geographic info, compliance & terms */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8 text-[11px] font-mono text-neutral-600">
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>{t('footerGeo')}</span>
            </div>
            
            <div className="flex items-center flex-wrap justify-center gap-x-4 gap-y-2">
              <button
                onClick={() => setShowPrivacyModal(true)}
                className="hover:text-neutral-400 hover:underline transition-colors cursor-pointer text-left focus:outline-none"
              >
                {language === 'ru' ? 'Политика конфиденциальности (ФЗ-152)' : 'Privacy Policy & Compliance'}
              </button>
              <span className="hidden sm:inline text-neutral-800">|</span>
              <span>&copy; {new Date().getFullYear()} SLOTIS. {t('footerCopy')}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* COOKIE COMPLIANCE BANNER */}
      <CookieBanner />

      {/* PWA INSTALLATION BANNER */}
      <PwaBanner />

      {/* FLOATING ACTION BUTTON FOR MOBILE QUICK CONVERSION */}
      <AnimatePresence>
        {showFloatingCta && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-6 right-6 z-40 md:hidden"
          >
            <button
              onClick={() => scrollToSection('waitlist')}
              className="flex items-center gap-2 px-5 py-3.5 rounded-full bg-gradient-to-r from-violet-600 via-pink-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-bold text-xs uppercase tracking-widest shadow-2xl border border-white/10 active:scale-95 transition-all duration-300 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-cyan-300 animate-pulse" />
              <span>{language === 'ru' ? 'Записаться' : 'Join Waitlist'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL COMPLIANCE PRIVACY POLICY MODAL (ФЗ-152) */}
      <AnimatePresence>
        {showPrivacyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPrivacyModal(false)}
              className="absolute inset-0 bg-neutral-950/80 backdrop-blur-sm"
            />
            
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-[#08080c] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden text-left z-10"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-violet-400" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-display font-black text-white leading-none">
                      {language === 'ru' 
                        ? 'Политика конфиденциальности' 
                        : 'Privacy Policy & Data Protection'}
                    </h3>
                    <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-mono mt-1">
                      {language === 'ru' ? 'СООТВЕТСТВИЕ ФЗ-152 РФ' : 'COMPLIANCE & LEGAL'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPrivacyModal(false)}
                  className="w-8 h-8 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 text-neutral-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed custom-scrollbar font-sans">
                {language === 'ru' ? (
                  <>
                    <p className="font-semibold text-white">
                      Настоящая Политика конфиденциальности определяет порядок обработки и защиты персональных данных пользователей проекта SLOTIS в соответствии с Федеральным законом РФ № 152-ФЗ «О персональных данных».
                    </p>
                    
                    <div className="space-y-3 pl-3 border-l-2 border-violet-500/20">
                      <p>
                        <strong>1. Общие положения:</strong> Использование сайта SLOTIS означает безоговорочное согласие пользователя с настоящей Политикой и указанными в ней условиями обработки его персональной информации.
                      </p>
                      <p>
                        <strong>2. Состав персональных данных:</strong> Мы обрабатываем только те данные, которые пользователь оставляет добровольно через веб-формы: Имя, адрес электронной почты, контактный телефон, а также автоматически собираемые технические данные (файлы cookie, IP-адрес).
                      </p>
                      <p>
                        <strong>3. Цели сбора данных:</strong> Предоставление доступа к закрытому листу ожидания (Waitlist) платформы SLOTIS, осуществление обратной связи, проведение опросов для улучшения сервиса и информирование о новостях и запуске платформы.
                      </p>
                      <p>
                        <strong>4. Локализация и Безопасность:</strong> Все собранные персональные данные пользователей из РФ хранятся и обрабатываются исключительно на защищенных серверах, расположенных на территории Российской Федерации. Мы применяем современные организационные и технические методы шифрования для предотвращения несанкционированного доступа.
                      </p>
                      <p>
                        <strong>5. Передача третьим лицам:</strong> Передача данных третьим лицам категорически исключена. Мы гарантируем полную конфиденциальность. Данные не продаются и не используются для нежелательных рекламных рассылок.
                      </p>
                      <p>
                        <strong>6. Срок обработки и отзыв:</strong> Данные обрабатываются до достижения целей обработки или до отзыва согласия. Пользователь может в любой момент отозвать согласие, отправив запрос на <span className="text-cyan-400 font-mono">support@slotis.ru</span>. Все данные будут безвозвратно удалены в течение 10 рабочих дней.
                      </p>
                    </div>

                    <div className="text-neutral-400 text-[11px] bg-neutral-900/40 p-3 rounded-2xl border border-white/5 leading-normal">
                      Проект SLOTIS полностью блокирует любые зарубежные рекламные трекеры и пиксели, гарантируя, что ваши данные не передаются за пределы юрисдикции РФ без вашего явного согласия.
                    </div>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-white">
                      This Privacy Policy governs the collection, processing, and protection of personal data for SLOTIS project users in strict compliance with Russian Federal Law No. 152-FZ "On Personal Data".
                    </p>
                    
                    <div className="space-y-3 pl-3 border-l-2 border-violet-500/20">
                      <p>
                        <strong>1. General Provisions:</strong> Using the SLOTIS website implies your unconditional agreement to this Privacy Policy and the processing of your personal details specified herein.
                      </p>
                      <p>
                        <strong>2. Collected Data:</strong> We only process data you voluntarily provide (Name, Email, Telephone Number, Country) and technical data collected automatically via cookies and secure logs.
                      </p>
                      <p>
                        <strong>3. Purpose:</strong> Registering in the closed SLOTIS waitlist, offering feedback, analyzing user requirements, and providing status updates about the platform.
                      </p>
                      <p>
                        <strong>4. Data Security & Storage:</strong> In accordance with localization laws, personal data is processed securely on servers protected by modern encryption technologies. No transfers to unverified third parties are permitted.
                      </p>
                      <p>
                        <strong>5. Rights & Opt-out:</strong> You have the right to request access to or deletion of your information at any time by emailing us at <span className="text-cyan-400 font-mono">support@slotis.ru</span>. Your records will be permanently deleted within 10 business days.
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Footer Button */}
              <div className="flex justify-end pt-4 border-t border-white/5 mt-4">
                <button
                  onClick={() => setShowPrivacyModal(false)}
                  className="px-6 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 hover:border-white/20 transition-all cursor-pointer"
                >
                  {language === 'ru' ? 'Закрыть' : 'Close'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
