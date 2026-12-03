/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Calendar, Users, CheckCircle, Sparkles, User, Bell } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface Step {
  id: number;
  title: string;
  description: string;
  shortLabel: string;
  icon: React.ReactNode;
}

export default function Simulator() {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [autoplay, setAutoplay] = useState<boolean>(true);
  const { t } = useLanguage();

  const steps: Step[] = [
    {
      id: 1,
      title: t('simStep1Title'),
      shortLabel: t('simStep1Label'),
      description: t('simStep1Desc'),
      icon: <MessageSquare className="w-5 h-5 text-cyan-400" />,
    },
    {
      id: 2,
      title: t('simStep2Title'),
      shortLabel: t('simStep2Label'),
      description: t('simStep2Desc'),
      icon: <Calendar className="w-5 h-5 text-violet-400" />,
    },
    {
      id: 3,
      title: t('simStep3Title'),
      shortLabel: t('simStep3Label'),
      description: t('simStep3Desc'),
      icon: <Users className="w-5 h-5 text-pink-400" />,
    },
    {
      id: 4,
      title: t('simStep4Title'),
      shortLabel: t('simStep4Label'),
      description: t('simStep4Desc'),
      icon: <CheckCircle className="w-5 h-5 text-emerald-400" />,
    },
  ];

  // Autoplay cycle every 8 seconds
  useEffect(() => {
    if (!autoplay) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev === 4 ? 1 : prev + 1));
    }, 8500);
    return () => clearInterval(interval);
  }, [autoplay]);

  const handleStepClick = (id: number) => {
    setAutoplay(false); // Stop autoplay when user interacts
    setActiveStep(id);
  };

  return (
    <section id="simulator" className="py-24 relative overflow-hidden bg-transparent">
      {/* Decorative background glow lights */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-violet-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-[400px] h-[400px] rounded-full bg-cyan-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-semibold uppercase tracking-wider text-violet-400 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            {t('simTag')}
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight leading-tight mb-6">
            {t('simTitlePre')} <span className="bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">{t('simTitleGradient')}</span>
          </h2>
          <p className="text-neutral-400 text-base sm:text-lg">
            {t('simSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Timeline Steps */}
          <div className="lg:col-span-5 space-y-4">
            {steps.map((step) => {
              const isActive = activeStep === step.id;
              return (
                <div
                  key={step.id}
                  onClick={() => handleStepClick(step.id)}
                  id={`step-${step.id}`}
                  className={`group relative p-6 rounded-2xl cursor-pointer transition-all duration-300 border ${
                    isActive
                      ? "bg-white/[0.06] border-violet-500/50 shadow-lg shadow-violet-500/10"
                      : "bg-white/[0.01] border-white/10 hover:border-white/20 hover:bg-white/[0.04]"
                  }`}
                >
                  {/* Glowing progress line effect on active */}
                  {isActive && (
                    <motion.div
                      layoutId="activeGlow"
                      className="absolute -left-[1px] top-4 bottom-4 w-[2px] bg-gradient-to-b from-violet-500 to-cyan-400"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}

                  <div className="flex gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-colors duration-300 ${
                      isActive 
                        ? "bg-violet-950/40 border-violet-500/30 text-white" 
                        : "bg-neutral-900 border-white/5 text-neutral-500 group-hover:text-neutral-300"
                    }`}>
                      {step.icon}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className={`font-display font-bold text-lg leading-tight transition-colors ${
                          isActive ? "text-white" : "text-neutral-400 group-hover:text-neutral-200"
                        }`}>
                          {step.title}
                        </h4>
                        <span className={`text-xs font-mono font-medium tracking-wider px-2 py-0.5 rounded-md ${
                          isActive ? "text-violet-400 bg-violet-400/10" : "text-neutral-600 bg-neutral-900"
                        }`}>
                          {step.shortLabel}
                        </span>
                      </div>
                      <p className={`text-sm leading-relaxed transition-colors duration-300 ${
                        isActive ? "text-neutral-300" : "text-neutral-500 group-hover:text-neutral-400"
                      }`}>
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="pt-2 flex items-center gap-2 text-xs text-neutral-500 justify-center lg:justify-start">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${autoplay ? 'bg-violet-400' : 'bg-transparent'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${autoplay ? 'bg-violet-500' : 'bg-neutral-600'}`}></span>
              </span>
              <span>{autoplay ? t('simAutoplayOn') : t('simAutoplayOff')}</span>
              {!autoplay && (
                <button 
                  onClick={() => setAutoplay(true)} 
                  className="text-violet-400 hover:underline ml-1 cursor-pointer font-medium"
                >
                  {t('simAutoplayEnable')}
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Simulated Phone Display */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="relative w-full max-w-[420px] aspect-[9/18.5] bg-white/[0.02] backdrop-blur-xl rounded-[50px] p-3.5 border-[6px] border-white/10 shadow-2xl shadow-black/80 ring-1 ring-white/20 overflow-hidden">
              {/* Phone Speaker Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-white/10 backdrop-blur-md rounded-b-2xl z-40 flex items-center justify-center border-b border-x border-white/15">
                <div className="w-12 h-1 bg-white/20 rounded-full mb-1.5" />
                <div className="absolute w-2 h-2 bg-white/30 rounded-full right-6 top-1.5" />
              </div>

              {/* Internal Screen Background */}
              <div className="w-full h-full rounded-[38px] bg-neutral-950 overflow-hidden relative flex flex-col pt-8">
                {/* Status Bar */}
                <div className="px-6 py-2 flex justify-between items-center text-[10px] font-mono text-neutral-500 z-10 select-none">
                  <span>Slotis AI</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span>ONLINE</span>
                  </div>
                </div>

                {/* Simulated Messenger App Header */}
                <div className="border-b border-white/5 bg-neutral-900/60 backdrop-blur px-4 py-3 flex items-center justify-between z-10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 p-[1px]">
                      <div className="w-full h-full bg-[#0d0d0d] rounded-full flex items-center justify-center">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1">
                        Slotis AI <span className="text-[9px] bg-violet-400/20 text-violet-300 font-mono px-1 py-0.2 rounded">{t('phoneBotLabel')}</span>
                      </div>
                      <div className="text-[9px] text-neutral-500">{t('phoneBotSub')}</div>
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-neutral-400 bg-neutral-800 px-2 py-0.5 rounded border border-white/5">
                    {t('phoneCalendarFull')}
                  </div>
                </div>

                {/* Chat & UI Simulator Stage */}
                <div className="flex-1 p-4 overflow-y-auto flex flex-col justify-end space-y-4 relative bg-radial-at-t from-neutral-900/40 via-neutral-950 to-neutral-950">
                  
                  {/* Step 1 Screen Details */}
                  <AnimatePresence mode="wait">
                    {activeStep === 1 && (
                      <motion.div
                        key="step1"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4 }}
                        className="space-y-4 flex flex-col justify-end h-full"
                      >
                        {/* System Tag */}
                        <div className="text-center text-[10px] text-neutral-600 bg-neutral-900/30 py-1 px-3 rounded-full border border-white/5 max-w-[200px] mx-auto mb-2">
                          {t('phoneIncomingChat')}
                        </div>

                        {/* Client Message */}
                        <div className="flex items-start gap-2 self-start max-w-[85%]">
                          <div className="w-6 h-6 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] text-neutral-300 shrink-0">
                            <User className="w-3 h-3" />
                          </div>
                          <div className="bg-neutral-900 border border-white/5 px-3 py-2 rounded-2xl rounded-tl-none text-xs text-neutral-200 shadow-md">
                            {t('phoneMsg1Text')}
                            <div className="text-[9px] text-neutral-500 text-right mt-1">15:42</div>
                          </div>
                        </div>

                        {/* Typing Animation */}
                        <div className="flex items-center gap-2 self-end max-w-[85%] mt-2">
                          <div className="bg-violet-950/40 border border-violet-500/20 px-3 py-2 rounded-2xl rounded-tr-none text-xs text-violet-200 flex items-center gap-1.5 shadow-md">
                            <span>{t('phoneMsgTyping')}</span>
                            <span className="flex gap-0.5">
                              <span className="w-1 h-1 bg-violet-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                              <span className="w-1 h-1 bg-violet-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                              <span className="w-1 h-1 bg-violet-400 rounded-full animate-bounce" />
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 2 Screen Details */}
                    {activeStep === 2 && (
                      <motion.div
                        key="step2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4 }}
                        className="space-y-4 flex flex-col justify-center items-center h-full text-center"
                      >
                        {/* Scanner Graphic */}
                        <div className="relative w-36 h-36 rounded-full bg-neutral-950 border border-violet-500/10 flex items-center justify-center overflow-hidden mb-2">
                          {/* Pulsing Radar Ring */}
                          <div className="absolute inset-2 rounded-full border border-cyan-500/20 animate-ping" />
                          {/* Radial Gradient Scan */}
                          <div className="absolute inset-0 bg-gradient-to-t from-violet-500/10 to-transparent rounded-full animate-spin [animation-duration:4s]" />
                          
                          <Calendar className="w-10 h-10 text-violet-400 glow-purple" />
                          <div className="absolute bottom-2 text-[9px] font-mono text-cyan-400 tracking-widest animate-pulse">
                            {t('phoneMsgSearching')}
                          </div>
                        </div>

                        {/* Schedule card scan simulation */}
                        <div className="w-full space-y-2 bg-neutral-900/60 border border-white/5 p-3 rounded-2xl text-left">
                          <div className="flex justify-between items-center text-[10px] text-neutral-500 border-b border-white/5 pb-1.5">
                            <span>{t('phoneCalendarTitle')}</span>
                            <span className="text-pink-400">{t('phoneSlotsFree')}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono">
                            <div className="bg-neutral-950/80 p-1.5 rounded border border-red-500/20 text-red-400 flex justify-between">
                              <span>12:00</span>
                              <span>{t('phoneOccupied')}</span>
                            </div>
                            <div className="bg-neutral-950/80 p-1.5 rounded border border-red-500/20 text-red-400 flex justify-between">
                              <span>14:00</span>
                              <span>{t('phoneOccupied')}</span>
                            </div>
                            <div className="bg-neutral-950/80 p-1.5 rounded border border-red-500/20 text-red-400 flex justify-between">
                              <span>16:00</span>
                              <span>{t('phoneOccupied')}</span>
                            </div>
                            <div className="bg-neutral-950/80 p-1.5 rounded border border-red-500/20 text-red-400 flex justify-between">
                              <span>18:00</span>
                              <span>{t('phoneOccupied')}</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 3 Screen Details */}
                    {activeStep === 3 && (
                      <motion.div
                        key="step3"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4 }}
                        className="space-y-3.5 flex flex-col justify-end h-full"
                      >
                        {/* Slotis AI response */}
                        <div className="flex items-start gap-2 self-end max-w-[85%]">
                          <div className="bg-violet-950/50 border border-violet-500/30 px-3 py-2 rounded-2xl rounded-tr-none text-xs text-neutral-200 shadow-md whitespace-pre-line">
                            <p className="text-cyan-400 font-bold mb-1">{t('phoneAiLabel')}</p>
                            {t('phoneMsg2Text')}
                            <div className="text-[9px] text-violet-400 text-right mt-1">15:43</div>
                          </div>
                        </div>

                        {/* Client confirmation */}
                        <div className="flex items-start gap-2 self-start max-w-[85%]">
                          <div className="w-6 h-6 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] text-neutral-300 shrink-0">
                            <User className="w-3 h-3" />
                          </div>
                          <div className="bg-neutral-900 border border-white/5 px-3 py-2 rounded-2xl rounded-tl-none text-xs text-neutral-200 shadow-md">
                            {t('phoneMsg3Text')}
                            <div className="text-[9px] text-neutral-500 text-right mt-1">15:43</div>
                          </div>
                        </div>

                        {/* System status notification */}
                        <div className="bg-gradient-to-r from-violet-950/60 to-cyan-950/60 border border-violet-500/25 px-3 py-2 rounded-xl text-center flex items-center justify-center gap-2">
                          <Users className="w-4 h-4 text-cyan-400" />
                          <span className="text-[10px] font-mono font-medium text-cyan-300">
                            {t('phoneWaitlistSuccess')}
                          </span>
                        </div>
                      </motion.div>
                    )}

                    {/* Step 4 Screen Details */}
                    {activeStep === 4 && (
                      <motion.div
                        key="step4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4 }}
                        className="space-y-3 flex flex-col justify-end h-full"
                      >
                        {/* Cancellation Alert */}
                        <div className="bg-red-950/40 border border-red-500/20 rounded-xl p-2.5 flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded bg-red-500/10 flex items-center justify-center shrink-0">
                            <Bell className="w-3.5 h-3.5 text-red-400 animate-bounce" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-bold text-red-400">{t('phoneCancelAlert')}</div>
                            <div className="text-[9px] text-neutral-400 truncate">{t('phoneCancelDesc')}</div>
                          </div>
                        </div>

                        {/* Automated Dispatch */}
                        <div className="text-center text-[9px] font-mono text-neutral-500">
                          {t('phoneDispatchInfo')}
                        </div>

                        {/* Bot message to Maria */}
                        <div className="flex items-start gap-2 self-end max-w-[85%]">
                          <div className="bg-violet-950/50 border border-violet-500/30 px-3 py-2 rounded-2xl rounded-tr-none text-xs text-neutral-200 shadow-md">
                            <p className="text-cyan-400 font-bold mb-0.5">{t('phoneAiLabel')}</p>
                            {t('phoneMsg4Text')}
                            <div className="text-[9px] text-violet-400 text-right mt-0.5">17:02</div>
                          </div>
                        </div>

                        {/* Maria confirmation */}
                        <div className="flex items-start gap-2 self-start max-w-[85%]">
                          <div className="w-6 h-6 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] text-neutral-300 shrink-0">
                            <User className="w-3 h-3" />
                          </div>
                          <div className="bg-[#10b981]/15 border border-[#10b981]/30 px-3 py-1.5 rounded-2xl rounded-tl-none text-xs text-neutral-200 shadow-md">
                            {t('phoneMsg5Text')}
                            <div className="text-[9px] text-emerald-400 text-right mt-0.5">17:04</div>
                          </div>
                        </div>

                        {/* Success card */}
                        <div className="bg-gradient-to-r from-emerald-500/10 via-emerald-500/20 to-teal-500/10 border border-emerald-500/30 p-2.5 rounded-xl text-center">
                          <div className="text-[10px] font-bold text-emerald-400 flex items-center justify-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> {t('phoneSuccessTitle')}
                          </div>
                          <div className="text-[9px] text-neutral-400 mt-0.5">
                            {t('phoneSuccessDesc')}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Bottom Home Indicator */}
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-700 rounded-full z-40" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
