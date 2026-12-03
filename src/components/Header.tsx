/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, ArrowUpRight, Moon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

interface HeaderProps {
  onJoinClick: () => void;
  onInvestorClick: () => void;
}

export default function Header({ onJoinClick, onInvestorClick }: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();

  return (
    <header className="fixed top-0 left-0 w-full z-50 glass-panel border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 p-[1px] flex items-center justify-center shadow-lg shadow-violet-500/10 shrink-0">
            <div className="w-full h-full bg-[#050505] rounded-[11px] flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 text-cyan-400 animate-pulse" />
            </div>
          </div>
          <span className="font-display font-extrabold text-lg sm:text-2xl tracking-[0.1em] sm:tracking-[0.15em] bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
            SLOTIS
          </span>
          <span className="hidden sm:inline text-[10px] uppercase font-mono tracking-widest text-violet-400 bg-violet-400/10 px-2 py-0.5 rounded-full border border-violet-500/20">
            {t('betaBadge')}
          </span>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-400">
          <a href="#problems" className="hover:text-white transition-colors duration-200">
            {t('navProblems')}
          </a>
          <a href="#simulator" className="hover:text-white transition-colors duration-200">
            {t('navSimulator')}
          </a>
          <a href="#roi-calculator" className="hover:text-white transition-colors duration-200">
            {t('navRoi')}
          </a>
          <a href="#waitlist" className="hover:text-white transition-colors duration-200">
            {t('navWaitlist')}
          </a>
          <a href="#faq" className="hover:text-white transition-colors duration-200">
            {t('navFaq')}
          </a>
          <a href="#venture" className="hover:text-white transition-colors duration-200">
            {t('navVenture')}
          </a>
        </nav>

        {/* Call to Actions */}
        <div className="flex items-center gap-1.5 sm:gap-4">
          {/* Language Switcher */}
          <div className="flex items-center gap-0.5 bg-white/[0.03] border border-white/10 rounded-lg p-0.5">
            <button
              onClick={() => setLanguage('ru')}
              className={`px-1.5 sm:px-2 py-0.5 sm:py-1 text-[9px] sm:text-xs font-bold rounded-md transition-all duration-200 ${
                language === 'ru'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.02]'
              }`}
            >
              RU
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-1.5 sm:px-2 py-0.5 sm:py-1 text-[9px] sm:text-xs font-bold rounded-md transition-all duration-200 ${
                language === 'en'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.02]'
              }`}
            >
              EN
            </button>
          </div>

          {/* Theme Switcher */}
          <button
            onClick={() => setTheme(theme === 'deep-space' ? 'midnight-blue' : 'deep-space')}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-500/30 text-neutral-400 hover:text-white transition-all duration-300 cursor-pointer text-[10px] sm:text-xs font-semibold"
            title={
              theme === 'deep-space' 
                ? (language === 'ru' ? 'Переключить на Полуночный синий' : 'Switch to Midnight Blue')
                : (language === 'ru' ? 'Переключить на Космический черный' : 'Switch to Deep Space')
            }
          >
            {theme === 'deep-space' ? (
              <Moon className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-violet-400" />
            ) : (
              <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-teal-400" />
            )}
            <span className="hidden sm:inline text-[10px] uppercase font-bold tracking-wider">
              {theme === 'deep-space' 
                ? (language === 'ru' ? 'Космос' : 'Space') 
                : (language === 'ru' ? 'Полуночь' : 'Midnight')}
            </span>
          </button>

          <button
            onClick={onInvestorClick}
            className="hidden sm:flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-400 hover:text-white transition-colors py-2 px-3 border border-neutral-800 hover:border-neutral-700 rounded-lg bg-neutral-900/40"
          >
            {t('btnFunds')}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          
          <button
            onClick={onJoinClick}
            className="relative overflow-hidden group py-1.5 sm:py-2 px-2.5 sm:px-4 rounded-lg sm:rounded-xl text-[10px] sm:text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 shadow-md shadow-violet-500/10 hover:shadow-violet-500/25 active:scale-98"
          >
            <span className="relative z-10">{t('btnJoin')}</span>
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-in-out" />
          </button>
        </div>
      </div>
    </header>
  );
}
