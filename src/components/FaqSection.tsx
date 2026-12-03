/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface FaqItem {
  id: number;
  questionKey: string;
  answerKey: string;
}

export default function FaqSection() {
  const { t } = useLanguage();
  const [openId, setOpenId] = useState<number | null>(1); // Open first by default

  const faqItems: FaqItem[] = [
    { id: 1, questionKey: 'faqQ1', answerKey: 'faqA1' },
    { id: 2, questionKey: 'faqQ2', answerKey: 'faqA2' },
    { id: 3, questionKey: 'faqQ3', answerKey: 'faqA3' },
    { id: 4, questionKey: 'faqQ4', answerKey: 'faqA4' },
    { id: 5, questionKey: 'faqQ5', answerKey: 'faqA5' },
  ];

  const toggleItem = (id: number) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section id="faq" className="py-24 sm:py-32 relative overflow-hidden bg-neutral-950/80 border-t border-white/[0.03]">
      {/* Visual background elements */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[400px] h-[400px] bg-violet-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[350px] h-[350px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-semibold uppercase tracking-wider text-violet-400 mb-4">
            <HelpCircle className="w-3.5 h-3.5" />
            {t('faqTag')}
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight mb-5">
            {t('faqTitlePre')}<span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">{t('faqTitleGradient')}</span>
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base max-w-2xl mx-auto">
            {t('faqSubtitle')}
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          {faqItems.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div 
                key={item.id}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen 
                    ? 'bg-white/[0.03] border-white/10 shadow-lg shadow-cyan-500/5' 
                    : 'bg-white/[0.01] border-white/5 hover:border-white/10'
                }`}
              >
                {/* Accordion Trigger */}
                <button
                  onClick={() => toggleItem(item.id)}
                  className="w-full flex items-center justify-between p-5 sm:p-6 text-left outline-none cursor-pointer group"
                >
                  <span className="font-display font-bold text-sm sm:text-base md:text-lg text-white group-hover:text-cyan-400 transition-colors duration-200 pr-4">
                    {t(item.questionKey)}
                  </span>
                  <div className={`p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180 border-cyan-500/30 text-cyan-400' : 'text-neutral-400'}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {/* Accordion Content */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-5 pb-6 sm:px-6 sm:pb-7 text-xs sm:text-sm text-neutral-400 leading-relaxed border-t border-white/5 pt-4">
                        {t(item.answerKey)}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
