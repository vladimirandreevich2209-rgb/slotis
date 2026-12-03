/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, TrendingUp, Clock, AlertTriangle, ArrowRight, Wallet } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function RoiCalculator() {
  const { t, language } = useLanguage();
  const isRu = language === 'ru';

  // State for sliders
  const [calculatorMode, setCalculatorMode] = useState<'specialist' | 'client'>('specialist');
  const [price, setPrice] = useState<number>(isRu ? 3000 : 80);
  const [emptySlots, setEmptySlots] = useState<number>(5);
  const [cancelRate, setCancelRate] = useState<number>(15);

  // Client specific sliders
  const [clientHours, setClientHours] = useState<number>(8);
  const [clientMissedTimes, setClientMissedTimes] = useState<number>(3);

  // Sync price defaults if language changes
  useEffect(() => {
    setPrice(isRu ? 3000 : 80);
  }, [language, isRu]);

  // Sliders configurations
  const priceMin = isRu ? 1000 : 30;
  const priceMax = isRu ? 15000 : 300;
  const priceStep = isRu ? 500 : 10;

  // Calculations
  // 1. Monthly empty slots loss = emptySlots * price * 4.33
  // 2. Monthly no-shows loss (assuming 20 sessions/week capacity) = 20 * (cancelRate / 100) * price * 4.33
  const weeklyEmptyLoss = emptySlots * price;
  const weeklyCancelLoss = 20 * (cancelRate / 100) * price;
  const monthlyTotalLoss = Math.round((weeklyEmptyLoss + weeklyCancelLoss) * 4.33);

  // Slotis recovers 90% of the lost revenue through waitlists & instant auto-filling
  const monthlyRecovered = Math.round(monthlyTotalLoss * 0.9);
  const yearlySaved = monthlyRecovered * 12;

  // Time saved on manual client scheduling and back-and-forth messaging
  // Assume 15 minutes (0.25h) saved per empty slot filled & rescheduled cancellation
  const monthlyHoursSaved = Math.round((emptySlots + (20 * (cancelRate / 100))) * 0.25 * 4.33 * 2); // multiplied by 2 for general scheduling back-and-forth

  const handleCtaClick = () => {
    const el = document.getElementById('waitlist');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="roi-calculator" className="py-24 sm:py-32 relative overflow-hidden bg-black">
      {/* Background accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-[300px] h-[300px] bg-violet-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-4">
            <TrendingUp className="w-3.5 h-3.5" />
            {t('roiTag')}
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight leading-tight mb-6">
            {t('roiTitlePre')}<span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">{t('roiTitleGradient')}</span>
          </h2>
          <p className="text-neutral-400 text-base sm:text-lg">
            {t('roiSubtitle')}
          </p>
        </div>

        {/* Elegant Tab Switcher / Toggle */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex p-1 rounded-2xl bg-neutral-900 border border-white/5 relative">
            <button
              onClick={() => setCalculatorMode('specialist')}
              className={`px-6 py-2.5 rounded-xl font-bold font-display text-sm tracking-wide uppercase transition-all duration-300 relative z-10 ${
                calculatorMode === 'specialist'
                  ? 'text-white bg-gradient-to-r from-cyan-500/20 to-violet-500/20 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                  : 'text-neutral-400 hover:text-white border border-transparent'
              }`}
            >
              {isRu ? 'Для специалистов' : 'For Specialists'}
            </button>
            <button
              onClick={() => setCalculatorMode('client')}
              className={`px-6 py-2.5 rounded-xl font-bold font-display text-sm tracking-wide uppercase transition-all duration-300 relative z-10 ${
                calculatorMode === 'client'
                  ? 'text-white bg-gradient-to-r from-violet-500/20 to-pink-500/20 border border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.15)]'
                  : 'text-neutral-400 hover:text-white border border-transparent'
              }`}
            >
              {isRu ? 'Для клиентов' : 'For Clients'}
            </button>
          </div>
        </div>

        {/* Calculator Card Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive Inputs */}
          <div className="lg:col-span-7 bg-neutral-900/40 border border-white/5 p-6 sm:p-8 rounded-3xl relative backdrop-blur-md">
            <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
            
            {calculatorMode === 'specialist' ? (
              <div className="space-y-8">
                {/* Slider 1: Average Service Price */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-neutral-300 font-display">
                      {t('roiAvgPrice')}
                    </label>
                    <span className="text-lg font-mono font-bold text-cyan-400">
                      {price.toLocaleString()}{t('roiAvgPriceSuffix')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={priceMin}
                    max={priceMax}
                    step={priceStep}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-600 font-mono">
                    <span>{priceMin.toLocaleString()}{t('roiAvgPriceSuffix')}</span>
                    <span>{priceMax.toLocaleString()}{t('roiAvgPriceSuffix')}</span>
                  </div>
                </div>

                {/* Slider 2: Empty Slots per week */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-neutral-300 font-display">
                      {t('roiEmptySlots')}
                    </label>
                    <span className="text-lg font-mono font-bold text-violet-400">
                      {emptySlots}{t('roiEmptySlotsSuffix')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    step="1"
                    value={emptySlots}
                    onChange={(e) => setEmptySlots(Number(e.target.value))}
                    className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-violet-400 focus:outline-none"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-600 font-mono">
                    <span>1{t('roiEmptySlotsSuffix')}</span>
                    <span>15{t('roiEmptySlotsSuffix')}</span>
                  </div>
                </div>

                {/* Slider 3: Cancellation Rate */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-neutral-300 font-display">
                      {t('roiCancelRate')}
                    </label>
                    <span className="text-lg font-mono font-bold text-pink-400">
                      {cancelRate}{t('roiCancelRateSuffix')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="40"
                    step="5"
                    value={cancelRate}
                    onChange={(e) => setCancelRate(Number(e.target.value))}
                    className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-pink-400 focus:outline-none"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-600 font-mono">
                    <span>5%</span>
                    <span>40%</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Client Slider 1: Average Hours spent scheduling */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-neutral-300 font-display">
                      {isRu ? "Среднее время на поиск и переписку в месяц" : "Avg hours spent searching & messaging per month"}
                    </label>
                    <span className="text-lg font-mono font-bold text-cyan-400">
                      {clientHours} {isRu ? "часов" : "hours"}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    step="1"
                    value={clientHours}
                    onChange={(e) => setClientHours(Number(e.target.value))}
                    className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-600 font-mono">
                    <span>1 {isRu ? "час" : "hour"}</span>
                    <span>20 {isRu ? "часов" : "hours"}</span>
                  </div>
                </div>

                {/* Client Slider 2: Missed booking times */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-neutral-300 font-display">
                      {isRu ? "Сколько раз не могли попасть к мастеру из-за плотной записи" : "Times couldn't book a specialist due to tight schedule"}
                    </label>
                    <span className="text-lg font-mono font-bold text-violet-400">
                      {clientMissedTimes} {isRu ? "раз" : "times"}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={clientMissedTimes}
                    onChange={(e) => setClientMissedTimes(Number(e.target.value))}
                    className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-violet-400 focus:outline-none"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-600 font-mono">
                    <span>1 {isRu ? "раз" : "time"}</span>
                    <span>10 {isRu ? "раз" : "times"}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Warning tag about typical losses */}
            <div className="mt-8 flex items-start gap-3 bg-red-500/5 border border-red-500/10 p-4 rounded-2xl">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <p className="text-xs text-neutral-400 leading-normal">
                {calculatorMode === 'specialist' ? (
                  isRu 
                    ? "По статистике, Wellness-специалисты без автоматизации теряют до 30% потенциальной прибыли из-за неорганизованной очереди и поздних отмен."
                    : "According to statistics, Wellness professionals without automation lose up to 30% of potential profit due to unorganized waiting lists and late cancellations."
                ) : (
                  isRu
                    ? "По статистике, клиенты тратят впустую до 12 часов в месяц на пустые переписки, согласование времени и поиск надежных бьюти-мастеров."
                    : "According to statistics, clients waste up to 12 hours a month on endless back-and-forth messages, scheduling, and searching for reliable beauty specialists."
                )}
              </p>
            </div>
          </div>

          {/* Right Column: Dynamic Output */}
          <div className="lg:col-span-5 bg-gradient-to-b from-neutral-900/90 to-neutral-950 border border-white/10 p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col justify-between self-stretch min-h-[440px]">
            {/* Glow accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/10 rounded-full blur-3xl" />
            
            {calculatorMode === 'specialist' ? (
              <div className="space-y-6">
                {/* Lost Revenue display */}
                <div className="border-b border-white/5 pb-4">
                  <span className="text-xs font-mono text-neutral-500 uppercase tracking-widest block mb-1">
                    {t('roiMonthlyLoss')}
                  </span>
                  <span className="text-2xl font-display font-bold text-neutral-400 line-through opacity-80">
                    {monthlyTotalLoss.toLocaleString()}{t('roiAvgPriceSuffix')}
                  </span>
                </div>

                {/* Recovered Revenue display */}
                <div>
                  <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest block mb-1 font-bold">
                    {t('roiRecoveredLoss')}
                  </span>
                  <motion.div 
                    key={monthlyRecovered}
                    initial={{ scale: 0.95, opacity: 0.8 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-4xl sm:text-5xl font-display font-black text-white tracking-tight flex items-baseline gap-1"
                  >
                    <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
                      {monthlyRecovered.toLocaleString()}
                    </span>
                    <span className="text-xl font-medium text-neutral-400">{t('roiAvgPriceSuffix')} <span className="text-xs text-neutral-500 font-mono">/ {isRu ? 'мес' : 'mo'}</span></span>
                  </motion.div>
                </div>

                {/* Grid of other perks */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                  <div>
                    <span className="text-[10px] font-mono text-neutral-500 uppercase block mb-1">
                      {t('roiYearlySaving')}
                    </span>
                    <span className="text-lg font-display font-bold text-emerald-400 font-mono">
                      +{yearlySaved.toLocaleString()}{t('roiAvgPriceSuffix')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-neutral-500 uppercase block mb-1">
                      {t('roiHourlyRate')}
                    </span>
                    <span className="text-lg font-display font-bold text-violet-400 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-violet-400" />
                      {monthlyHoursSaved}{t('roiHoursSuffix')}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Client layout */}
                <div className="border-b border-white/5 pb-4">
                  <span className="text-xs font-mono text-neutral-500 uppercase tracking-widest block mb-1">
                    {isRu ? "ВАШЕ СПАСЕННОЕ ВРЕМЯ СО SLOTIS" : "YOUR SAVED TIME WITH SLOTIS"}
                  </span>
                  <motion.div 
                    key={clientHours}
                    initial={{ scale: 0.95, opacity: 0.8 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-4xl sm:text-5xl font-display font-black text-white tracking-tight flex items-baseline gap-1"
                  >
                    <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
                      +{clientHours} {isRu ? "часов" : "hours"}
                    </span>
                    <span className="text-sm font-medium text-neutral-400">/ {isRu ? 'мес' : 'mo'}</span>
                  </motion.div>
                </div>

                {/* Closed slots access subtitle */}
                <div className="py-2">
                  <p className="text-xs text-neutral-300 leading-relaxed bg-white/[0.02] border border-white/5 p-4 rounded-2xl">
                    {isRu 
                      ? "Доступ к закрытым окнам: ИИ перехватит 100% отмен любимого специалиста и запишет вас через авто-лист ожидания."
                      : "Access to private windows: AI will intercept 100% of your favorite specialist's cancellations and book you via auto-waitlist."}
                  </p>
                </div>

                {/* Grid of details */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                  <div>
                    <span className="text-[10px] font-mono text-neutral-500 uppercase block mb-1">
                      {isRu ? "ЭКОНОМИЯ ЗА ГОД" : "YEARLY SAVINGS"}
                    </span>
                    <span className="text-lg font-display font-bold text-emerald-400 font-mono">
                      {isRu ? `До ${Math.round(clientHours * 12 / 24)} суток` : `Up to ${Math.round(clientHours * 12 / 24)} days`}
                    </span>
                    <p className="text-[9px] text-neutral-500 mt-1 leading-normal">
                      {isRu ? "свободного времени, которые вы не потратите на рутинные чаты" : "of free time you won't spend on routine messaging"}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-neutral-500 uppercase block mb-1">
                      {isRu ? "ЛИСТ ОЖИДАНИЯ" : "WAITLIST PROBABILITY"}
                    </span>
                    <span className="text-lg font-display font-bold text-violet-400 flex items-center gap-1.5 font-mono">
                      100%
                    </span>
                    <p className="text-[9px] text-neutral-500 mt-1 leading-normal">
                      {isRu ? "вероятность перехвата горячих отмен ИИ-ассистентом" : "chance of auto-booking of hot cancellations"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* CTA action */}
            <div className="mt-8 pt-6 border-t border-white/5">
              <button
                onClick={handleCtaClick}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold text-sm uppercase tracking-wider text-black bg-white hover:bg-neutral-100 transition-all duration-200 shadow-xl cursor-pointer"
              >
                <Wallet className="w-4 h-4" />
                {calculatorMode === 'specialist' ? t('roiCta') : (isRu ? 'Вступить в клуб' : 'Join Closed Club')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
