/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Users, Coins, Copy, Check, Sparkles, Share2, Award, Zap, ArrowRight, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function ReferralRewards() {
  const { language } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [invitedCount, setInvitedCount] = useState(3);

  const handleCopyLink = () => {
    const textToCopy = "https://slotis.io/join?ref=wellness_pro";
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const count = parseInt(e.target.value);
    setInvitedCount(count);
  };

  const calculateDays = (n: number): number => {
    if (n <= 7) {
      return n * 7;
    } else if (n <= 14) {
      return 49 + (n - 7) * 14;
    } else {
      // exactly 15 or more, but the slider stops at 15
      return 49 + 98 + 180; // 327 days
    }
  };

  const getDaysEnding = (days: number) => {
    const mod10 = days % 10;
    const mod100 = days % 100;
    if (mod100 >= 11 && mod100 <= 19) {
      return "дней";
    }
    if (mod10 === 1) {
      return "день";
    }
    if (mod10 >= 2 && mod10 <= 4) {
      return "дня";
    }
    return "дней";
  };

  const simulatedDays = calculateDays(invitedCount);

  // Localized copy
  const isRu = language === 'ru';
  const content = {
    tag: isRu ? "Программа лояльности" : "Loyalty Program",
    titlePre: isRu ? "Приглашайте коллег и " : "Invite Colleagues & ",
    titleGradient: isRu ? "получайте Premium-бонусы" : "Earn Premium Rewards",
    subtitle: isRu
      ? "Поделитесь своей ссылкой с друзьями и коллегами. Получайте бесплатные дни Premium-доступа за каждого активного пользователя."
      : "Share your link with friends and colleagues. Earn free Premium access days for every active user.",
    
    card1Title: isRu ? "Бронзовый уровень (1–7 друзей)" : "Bronze Tier (1–7 friends)",
    card1Desc: isRu 
      ? "За каждого приглашенного друга вы получаете по 7 дней бесплатного Premium-доступа."
      : "For each referred friend, you get 7 days of free Premium access.",
    
    card2Title: isRu ? "Серебряный уровень (8–14 друзей)" : "Silver Tier (8–14 friends)",
    card2Desc: isRu
      ? "Ваша награда удваивается! Получайте по 14 дней бесплатного Premium-доступа за каждого нового друга."
      : "Your reward doubles! Get 14 days of free Premium access for each new friend.",
    
    card3Title: isRu ? "Золотой партнер (15+ приглашений)" : "Gold Partner (15+ invitations)",
    card3Desc: isRu
      ? "Пригласите 15 пользователей, чтобы получить статус Золотого Партнера, крутой бейдж в профиле и целых 6 месяцев Premium-доступа."
      : "Invite 15 users to unlock Gold Partner status, a custom profile badge, and a whopping 6 months of Premium access.",

    interactiveTitle: isRu ? "Калькулятор приглашений" : "Referral Earnings Calculator",
    interactiveDesc: isRu 
      ? "Перетащите ползунок, чтобы рассчитать суммарные дни Premium-доступа от участия в партнерской сети Slotis:"
      : "Drag the slider below to calculate your total cumulative Premium access days from the Slotis Partner network:",
    
    sliderLabel: isRu ? "Приглашений будет отправлено:" : "Invitations to send:",
    unitPeers: isRu ? "приглашений" : "invitations",
    payoutLabel: isRu ? "Общая сумма Premium-доступа:" : "Total Premium access:",
    
    perkTitle: isRu ? "Ваш уровень привилегий:" : "Your Loyalty Tier:",
    tierBronze: isRu ? "Бронзовый статус (+7 дней Premium за друга)" : "Bronze Tier (+7 days Premium per friend)",
    tierSilver: isRu ? "Серебряный статус (+14 дней Premium за друга)" : "Silver Tier (+14 days Premium per friend)",
    tierGold: isRu ? "Золотой партнер (Крутой бейдж + 6 мес. Premium)" : "Gold Partner (Cool Badge + 6 months Premium)",

    promoTitle: isRu ? "Ваша персональная реферал-ссылка:" : "Your Personal Referral Link:",
    btnCopy: isRu ? "Копировать ссылку" : "Copy referral link",
    btnCopied: isRu ? "Скопировано!" : "Copied!",
    inviteNotice: isRu
      ? "🤝 Приглашенные друзья также получат специальную приветственную метку и первый месяц Premium бесплатно."
      : "🤝 Invited friends will also receive a custom welcome badge and their first month of Premium free."
  };

  return (
    <section id="referrals" className="py-24 relative overflow-hidden bg-transparent border-t border-white/5">
      {/* Background glow accents */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-radial-at-c from-pink-500/5 to-transparent blur-[120px] pointer-events-none z-0" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 text-xs font-bold uppercase tracking-widest mb-4"
          >
            <Gift className="w-3.5 h-3.5 text-pink-400" />
            <span>{content.tag}</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight mb-6"
          >
            {content.titlePre}
            <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
              {content.titleGradient}
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-neutral-400 text-sm sm:text-base leading-relaxed"
          >
            {content.subtitle}
          </motion.p>
        </div>

        {/* Info Grid (3 Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          
          {/* Card 1: Account Credits */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden group hover:border-pink-500/30 transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-pink-500/10 to-transparent rounded-bl-3xl pointer-events-none" />
            <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center mb-6 text-pink-400 group-hover:scale-110 transition-transform duration-300">
              <Coins className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-neutral-100 mb-3">{content.card1Title}</h3>
            <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">{content.card1Desc}</p>
          </motion.div>

          {/* Card 2: Queue Boost */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden group hover:border-purple-500/30 transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-bl-3xl pointer-events-none" />
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-6 text-purple-400 group-hover:scale-110 transition-transform duration-300">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-neutral-100 mb-3">{content.card2Title}</h3>
            <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">{content.card2Desc}</p>
          </motion.div>

          {/* Card 3: Gold VIP */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden group hover:border-indigo-500/30 transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-indigo-500/10 to-transparent rounded-bl-3xl pointer-events-none" />
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6 text-indigo-400 group-hover:scale-110 transition-transform duration-300">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-neutral-100 mb-3">{content.card3Title}</h3>
            <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">{content.card3Desc}</p>
          </motion.div>

        </div>

        {/* Interactive Calculator Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Slider & Math simulation */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
                <h3 className="text-lg font-bold text-neutral-100">{content.interactiveTitle}</h3>
              </div>
              <p className="text-neutral-400 text-xs sm:text-sm mb-6">{content.interactiveDesc}</p>

              {/* Slider Input */}
              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-neutral-500">{content.sliderLabel}</span>
                  <span className="text-pink-400 font-bold text-sm bg-pink-500/10 px-2.5 py-1 rounded-lg border border-pink-500/20">
                    {invitedCount} {content.unitPeers}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  value={invitedCount}
                  onChange={handleSliderChange}
                  className="w-full h-2 rounded-lg bg-neutral-800 appearance-none cursor-pointer accent-pink-500"
                />
                <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                  <span>1</span>
                  <span>5</span>
                  <span>10</span>
                  <span>15</span>
                </div>
              </div>
            </div>

            {/* Dynamic Results output */}
            <div className="bg-neutral-950/50 rounded-2xl p-4 sm:p-5 border border-white/5 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-400 font-medium">{content.payoutLabel}</span>
                <span className="text-2xl font-black bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-transparent">
                  {simulatedDays} {isRu ? getDaysEnding(simulatedDays) : "days"}
                </span>
              </div>
              
              <div className="h-[1px] bg-neutral-800" />
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-neutral-500 uppercase font-bold tracking-wider">{content.perkTitle}</p>
                  <p className="text-xs font-bold text-neutral-200 truncate">
                    {invitedCount >= 1 && invitedCount <= 7 && `🥉 ${content.tierBronze}`}
                    {invitedCount >= 8 && invitedCount <= 14 && `🥈 ${content.tierSilver}`}
                    {invitedCount >= 15 && `👑 ${content.tierGold}`}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Simulated Referral Link Copy and Social Call to Action */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-5 glass-panel p-6 sm:p-8 rounded-3xl flex flex-col justify-between bg-gradient-to-b from-white/[0.02] to-transparent"
          >
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Share2 className="w-4 h-4 text-indigo-400" />
                <h3 className="text-lg font-bold text-neutral-100">{content.promoTitle}</h3>
              </div>
              <p className="text-neutral-400 text-xs sm:text-sm mb-6 leading-relaxed">
                {isRu 
                  ? "Скопируйте эту временную партнерскую ссылку и отправьте её напрямую в ваши чаты или опубликуйте в сторис." 
                  : "Copy this provisional partner link to send directly in your group chats or publish on your social media stories."}
              </p>

              {/* Simulated copy-paste link bar */}
              <div className="flex items-center gap-2 p-2 rounded-xl bg-neutral-950 border border-white/5 mb-6 relative">
                <input
                  type="text"
                  readOnly
                  value="https://slotis.io/join?ref=wellness_pro"
                  className="bg-transparent border-none text-xs font-mono text-neutral-400 outline-none select-all flex-1 px-2 py-1 truncate"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-3 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] text-neutral-300 hover:text-white font-semibold text-xs border border-white/10 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <AnimatePresence mode="wait">
                    {copied ? (
                      <motion.span
                        key="copied"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex items-center gap-1 text-emerald-400"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{content.btnCopied}</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="copy"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5 text-neutral-400" />
                        <span>{content.btnCopy}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </div>

            {/* Nice trust seal at the bottom */}
            <div className="border-t border-white/5 pt-6 mt-6">
              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5" />
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed font-medium">
                  {content.inviteNotice}
                </p>
              </div>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
