/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Share, X, Sparkles, Smartphone, ArrowUpRight, CheckCircle2, MoreVertical, PlusSquare } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function PwaBanner() {
  const { t, language } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosTip, setShowIosTip] = useState(false);
  const deferredPromptRef = useRef<any>(null);
  const [hasDeferredPrompt, setHasDeferredPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isDevSimulation, setIsDevSimulation] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => {
    // 1. Mark user as visited so that on subsequent page loads they are a "returning user"
    const hasVisitedBefore = localStorage.getItem('slotis_visited');
    if (!hasVisitedBefore) {
      localStorage.setItem('slotis_visited', 'true');
    }

    // 2. Check if the user has dismissed the banner recently
    const isDismissed = localStorage.getItem('slotis_pwa_dismissed');

    // 3. Detect Mobile / Tablet Device
    const ua = navigator.userAgent;
    const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    
    // 4. Detect iOS specifically
    const isIosDevice = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIos(isIosDevice);

    // 5. Detect if already in standalone mode (installed)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
    setIsInstalled(isStandalone);

    // 6. Set banner visibility for all users to ensure it is always accessible for review/testing
    if (!isStandalone) {
      if (!isMobileDevice) {
        setIsDevSimulation(true);
      }
      if (!isDismissed) {
        setIsVisible(true);
      }
    }

    // 7. Listen for the browser's native PWA install prompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e;
      setHasDeferredPrompt(true);
      // If we got the native event, we can show the install button with high confidence
      if (isMobileDevice && hasVisitedBefore && !isDismissed) {
        setIsVisible(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // 8. Listen for successful installation
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsVisible(false);
      deferredPromptRef.current = null;
      setHasDeferredPrompt(false);
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIos) {
      // iOS doesn't support beforeinstallprompt. Show the tooltip on how to add to home screen.
      setShowIosTip(true);
      return;
    }

    if (deferredPromptRef.current) {
      deferredPromptRef.current.prompt();
      const { outcome } = await deferredPromptRef.current.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setIsVisible(false);
      }
      deferredPromptRef.current = null;
      setHasDeferredPrompt(false);
    } else {
      // Fallback for browsers that don't support or haven't fired beforeinstallprompt
      alert(
        language === 'ru' 
          ? 'Ваш браузер не поддерживает прямую установку одной кнопкой. Пожалуйста, откройте меню настроек браузера и выберите «Добавить на главный экран».'
          : 'Your browser doesn\'t support direct installation. Please open your browser menu and choose "Add to Home screen".'
      );
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('slotis_pwa_dismissed', 'true');
    setIsVisible(false);
  };

  const resetPwaStatus = () => {
    localStorage.removeItem('slotis_pwa_dismissed');
    setIsVisible(true);
    setShowIosTip(false);
  };

  return (
    <>
      {/* Dev Simulation Badge/Trigger */}
      {isDevSimulation && !isVisible && !isInstalled && (
        <div id="pwa-dev-simulation-trigger" className="fixed bottom-6 right-6 z-50">
          <button
            onClick={resetPwaStatus}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-neutral-900/90 hover:bg-neutral-800 border border-white/10 hover:border-cyan-500/30 text-neutral-300 hover:text-cyan-400 text-xs font-medium tracking-tight shadow-xl transition-all duration-300 cursor-pointer backdrop-blur-md"
          >
            <Smartphone className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>{language === 'ru' ? 'Тест PWA Баннера' : 'Simulate Mobile PWA'}</span>
          </button>
        </div>
      )}

      {/* PWA Banner Bottom Sheet */}
      <AnimatePresence>
        {isVisible && !isInstalled && (
          <motion.div
            id="pwa-install-banner"
            initial={{ y: 150, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 150, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className="fixed bottom-0 inset-x-0 z-50 p-4 sm:p-6 bg-neutral-950/95 border-t border-white/10 backdrop-blur-xl shadow-2xl"
          >
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
              
              {/* App Icon and Info */}
              <div className="flex items-center gap-4 w-full md:w-auto">
                {/* Simulated PWA Rounded Icon */}
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-violet-600 flex items-center justify-center text-white font-display font-black text-xl shrink-0 shadow-lg shadow-cyan-500/20 relative">
                  S
                  <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-neutral-950 rounded-full" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-display font-extrabold text-sm sm:text-base text-white tracking-tight">
                      {t('pwaTitle')}
                    </h4>
                    <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-1.5 py-0.5 rounded-md font-mono uppercase tracking-wider font-bold">
                      PWA
                    </span>
                  </div>
                  <p className="text-neutral-400 text-xs sm:text-sm mt-1 max-w-xl">
                    {t('pwaDesc')}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto shrink-0 justify-end">
                {/* Dismiss button */}
                <button
                  onClick={handleDismiss}
                  className="flex-1 sm:flex-initial px-3.5 py-2.5 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 text-neutral-400 hover:text-white text-xs font-semibold tracking-tight transition-all duration-200 cursor-pointer text-center whitespace-nowrap"
                >
                  {t('pwaBtnClose')}
                </button>

                {/* Instruction button */}
                <button
                  onClick={() => setIsGuideOpen(true)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-cyan-500/20 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-300 text-xs font-semibold tracking-tight transition-all duration-200 cursor-pointer text-center whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{language === 'ru' ? 'Как установить' : 'How to install'}</span>
                </button>

                {/* Primary Install CTA */}
                <button
                  onClick={handleInstallClick}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white text-xs font-bold tracking-tight shadow-lg shadow-cyan-500/15 transition-all duration-300 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{t('pwaBtnInstall')}</span>
                </button>
              </div>
            </div>

            {/* iOS Specific Helper Tooltip */}
            <AnimatePresence>
              {showIosTip && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 border-t border-white/5 pt-4 max-w-4xl mx-auto"
                >
                  <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-4 flex items-start gap-3">
                    <Share className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5 animate-bounce" />
                    <div>
                      <h5 className="font-display font-bold text-xs sm:text-sm text-cyan-300">
                        {language === 'ru' ? 'Инструкция для Apple Safari / iOS' : 'Instructions for Apple Safari / iOS'}
                      </h5>
                      <p className="text-neutral-300 text-xs mt-1 leading-relaxed">
                        {t('pwaIosInstructions')}
                      </p>
                    </div>
                    <button
                      onClick={() => setShowIosTip(false)}
                      className="ml-auto text-neutral-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Developer Simulation Note */}
            {isDevSimulation && (
              <div className="max-w-4xl mx-auto mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-neutral-500">
                <span>
                  {language === 'ru' 
                    ? '💻 Режим симуляции (отображается на ПК для удобства тестирования)' 
                    : '💻 Dev Simulation mode (displayed on desktop for easy testing)'}
                </span>
                <button
                  onClick={handleDismiss}
                  className="underline hover:text-neutral-300 cursor-pointer"
                >
                  {language === 'ru' ? 'Скрыть навсегда' : 'Dismiss permanently'}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* PWA Onboarding Guide Modal */}
      <AnimatePresence>
        {isGuideOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsGuideOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-neutral-900/95 border border-white/10 p-6 sm:p-8 rounded-3xl max-w-md w-full relative z-10 shadow-2xl overflow-hidden backdrop-blur-2xl"
            >
              {/* Background gradient glow decoration */}
              <div className="absolute -top-12 -left-12 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-white tracking-tight">
                    {language === 'ru' ? 'Как установить Slotis' : 'How to Install Slotis'}
                  </h3>
                  <p className="text-neutral-400 text-xs mt-1">
                    {language === 'ru' ? '3 простых шага для быстрой установки на ваш девайс' : '3 simple steps for fast onboarding on your device'}
                  </p>
                </div>
                <button
                  onClick={() => setIsGuideOpen(false)}
                  className="p-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 text-neutral-400 hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Steps vertical list */}
              <div className="space-y-6 mb-8 relative">
                {/* Connecting track line */}
                <div className="absolute left-[21px] top-4 bottom-4 w-[1.5px] bg-neutral-800" />

                {/* Step 1 */}
                <div className="flex items-start gap-4 relative z-10">
                  <div className="w-11 h-11 rounded-2xl bg-neutral-950 border border-white/10 flex items-center justify-center shrink-0 relative shadow-inner">
                    <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-500/30 text-[10px] font-bold text-cyan-400 flex items-center justify-center font-mono">1</span>
                    <MoreVertical className="w-5 h-5 text-neutral-300" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-neutral-200">
                      {language === 'ru' ? 'Откройте Меню Браузера' : 'Open Browser Menu'}
                    </h4>
                    <p className="text-neutral-400 text-xs mt-1 leading-relaxed">
                      {language === 'ru' 
                        ? 'Нажмите кнопку «Поделиться» (на iOS Safari) или иконку трёх точек (на Android / Chrome) в углу.' 
                        : 'Tap the Share icon (on iOS Safari) or the three-dots icon (on Android / Chrome) in the corner.'}
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-4 relative z-10">
                  <div className="w-11 h-11 rounded-2xl bg-neutral-950 border border-white/10 flex items-center justify-center shrink-0 relative shadow-inner">
                    <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-violet-500/20 border border-violet-500/30 text-[10px] font-bold text-violet-400 flex items-center justify-center font-mono">2</span>
                    <PlusSquare className="w-5 h-5 text-neutral-300" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-neutral-200">
                      {language === 'ru' ? 'Выберите «На экран Домой»' : 'Add to Home Screen'}
                    </h4>
                    <p className="text-neutral-400 text-xs mt-1 leading-relaxed">
                      {language === 'ru' 
                        ? 'Прокрутите меню вниз и выберите «На экран „Домой“» или «Установить приложение».' 
                        : 'Scroll down and select \'Add to Home Screen\' or \'Install app\' option from the menu.'}
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-4 relative z-10">
                  <div className="w-11 h-11 rounded-2xl bg-neutral-950 border border-white/10 flex items-center justify-center shrink-0 relative shadow-inner">
                    <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-pink-500/20 border border-pink-500/30 text-[10px] font-bold text-pink-400 flex items-center justify-center font-mono">3</span>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-neutral-200">
                      {language === 'ru' ? 'Запустите и Наслаждайтесь' : 'Access Slotis'}
                    </h4>
                    <p className="text-neutral-400 text-xs mt-1 leading-relaxed">
                      {language === 'ru' 
                        ? 'Откройте Slotis с экрана телефона. Весь функционал работает без ограничений браузера!' 
                        : 'Launch Slotis directly from your home screen just like a premium native mobile app.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Close */}
              <button
                onClick={() => setIsGuideOpen(false)}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white font-bold text-xs tracking-wide shadow-lg shadow-cyan-500/15 hover:shadow-cyan-500/20 transition-all duration-300 cursor-pointer text-center"
              >
                {language === 'ru' ? 'Понятно, спасибо!' : 'Got it, thanks!'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
