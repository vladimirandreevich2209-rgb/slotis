/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Bot, CalendarRange, MapPin, Navigation, Award, 
  ArrowRight, Users, CheckCircle, Smartphone 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function SlotisEcosystem() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'specialist' | 'client'>('specialist');
  const sectionRef = useRef<HTMLDivElement>(null);

  const isRu = language === 'ru';

  // Interactive Stories simulation state (for PRO Showcase card)
  const [activeStory, setActiveStory] = useState<number | null>(null);
  
  // Interactive consulting state (for AI Consultant card)
  const [questionInput, setQuestionInput] = useState('');
  const [isConsulting, setIsConsulting] = useState(false);
  const [consultationAnswer, setConsultationAnswer] = useState<string | null>(null);

  // Simulated Map/Radar state (for Slotis Radar card)
  const [selectedRadarMarker, setSelectedRadarMarker] = useState<number | null>(null);

  // iOS-style simulated story circles data
  const stories = [
    { id: 1, label: isRu ? 'Результаты' : 'Results', color: 'from-pink-500 to-rose-500', icon: 'fa-fire' },
    { id: 2, label: isRu ? 'Студия' : 'Studio', color: 'from-purple-500 to-indigo-500', icon: 'fa-couch' },
    { id: 3, label: isRu ? 'Отзывы' : 'Reviews', color: 'from-cyan-500 to-blue-500', icon: 'fa-star' },
    { id: 4, label: isRu ? 'Скидки' : 'Offers', color: 'from-emerald-500 to-teal-500', icon: 'fa-percent' }
  ];

  // Radar simulated specialists
  const radarSpecialists = [
    { id: 1, name: isRu ? 'Артем (Спортивный массаж)' : 'Artem (Sport Massage)', distance: isRu ? '250м от вас' : '250m away', coords: 'top-[35%] left-[25%]' },
    { id: 2, name: isRu ? 'Марина (Пилатес & Йога)' : 'Marina (Pilates & Yoga)', distance: isRu ? '400м от вас' : '400m away', coords: 'top-[55%] left-[65%]' },
    { id: 3, name: isRu ? 'Дарья (Косметология)' : 'Daria (Cosmetology)', distance: isRu ? '150м от вас' : '150m away', coords: 'top-[20%] left-[55%]' }
  ];

  // GSAP animation hook
  useEffect(() => {
    const gsap = (window as any).gsap;
    const ScrollTrigger = (window as any).ScrollTrigger;
    
    if (gsap && ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      
      const cards = sectionRef.current?.querySelectorAll('.ecosystem-card');
      const headerElements = sectionRef.current?.querySelectorAll('.ecosystem-header-anim');
      
      if (headerElements) {
        gsap.fromTo(headerElements,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.15,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%"
            }
          }
        );
      }

      if (cards) {
        gsap.fromTo(cards, 
          { 
            opacity: 0, 
            y: 40,
            scale: 0.98 
          },
          { 
            opacity: 1, 
            y: 0,
            scale: 1,
            duration: 0.7, 
            stagger: 0.15, 
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              toggleActions: "play none none none"
            }
          }
        );
      }
    }
  }, [activeTab]); // re-run or re-bind when tab switches for seamless entry

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim()) return;

    setIsConsulting(true);
    setConsultationAnswer(null);

    setTimeout(() => {
      setIsConsulting(false);
      if (isRu) {
        if (questionInput.toLowerCase().includes('ше') || questionInput.toLowerCase().includes('бол')) {
          setConsultationAnswer('ИИ Slotis: Рекомендую классический лечебный массаж шейно-воротниковой зоны или глубокий миофасциальный массаж. Свободные слоты на сегодня: 14:00, 17:30. Забронировать?');
        } else {
          setConsultationAnswer('ИИ Slotis: Отличный выбор! Для этой задачи лучше всего подойдет восстанавливающий уход или комбинированная процедура. У мастера есть свободное время завтра в 11:00 и 15:30. Забронируем для вас?');
        }
      } else {
        if (questionInput.toLowerCase().includes('neck') || questionInput.toLowerCase().includes('pain')) {
          setConsultationAnswer('Slotis AI: I highly recommend our clinical Deep Tissue therapy combined with neck trigger-point release. Open slots today: 2:00 PM, 5:30 PM. Would you like to secure one?');
        } else {
          setConsultationAnswer('Slotis AI: Great choice! A restorative customized treatment is perfect for this. The specialist has openings tomorrow at 11:00 AM and 3:30 PM. Shall I book it?');
        }
      }
    }, 1200);
  };

  return (
    <section 
      id="ecosystem" 
      ref={sectionRef} 
      className="py-24 sm:py-32 relative overflow-hidden bg-[#020202]"
    >
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-600/5 rounded-full blur-[140px] pointer-events-none animate-pulse" />
      <div className="absolute -top-12 right-10 w-[300px] h-[300px] bg-cyan-500/5 rounded-full blur-[90px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="ecosystem-header-anim inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-semibold uppercase tracking-wider text-violet-400 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse mr-1" />
            {isRu ? 'ИНТЕРАКТИВНАЯ ПЛАТФОРМА' : 'INTERACTIVE PLATFORM'}
          </div>
          <h2 className="ecosystem-header-anim font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight leading-tight mb-6">
            {isRu ? (
              <>
                Экосистема <span className="bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">Slotis</span>
              </>
            ) : (
              <>
                Slotis <span className="bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">Ecosystem</span>
              </>
            )}
          </h2>
          <p className="ecosystem-header-anim text-neutral-400 text-sm sm:text-base max-w-xl mx-auto">
            {isRu 
              ? "Умная автоматизация записи и прогрева для бизнеса в сочетании с передовым клиентским приложением для мгновенного бронирования."
              : "Smart booking and engagement automation for businesses coupled with a state-of-the-art client application for instant scheduling."}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="ecosystem-header-anim flex justify-center mb-16">
          <div className="relative p-1.5 bg-neutral-900/60 backdrop-blur-md rounded-2xl border border-white/5 flex items-center shadow-xl">
            {/* Active Highlight Background */}
            <div 
              className={`absolute top-1.5 bottom-1.5 rounded-xl transition-all duration-300 bg-gradient-to-r from-violet-600 to-cyan-600 shadow-lg shadow-violet-500/20`}
              style={{
                left: activeTab === 'specialist' ? '6px' : 'calc(50% + 2px)',
                width: 'calc(50% - 8px)'
              }}
            />
            
            {/* Specialist Tab Button */}
            <button
              onClick={() => {
                setActiveTab('specialist');
                // Reset states
                setActiveStory(null);
                setConsultationAnswer(null);
                setQuestionInput('');
              }}
              className={`relative z-10 px-6 py-3 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition-colors duration-300 focus:outline-none cursor-pointer flex items-center gap-2 ${
                activeTab === 'specialist' ? 'text-white font-black' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Smartphone className="w-4 h-4 shrink-0" />
              <span>{isRu ? 'Для специалистов' : 'For Specialists'}</span>
            </button>

            {/* Client Tab Button */}
            <button
              onClick={() => {
                setActiveTab('client');
                setSelectedRadarMarker(null);
              }}
              className={`relative z-10 px-6 py-3 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition-colors duration-300 focus:outline-none cursor-pointer flex items-center gap-2 ${
                activeTab === 'client' ? 'text-white font-black' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>{isRu ? 'Для клиентов' : 'For Clients'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Interactive Cards Content Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {activeTab === 'specialist' ? (
              // SPECIALIST CARDS
              <>
                {/* Specialist Card 1: PRO-Showcase */}
                <div className="ecosystem-card group bg-neutral-900/30 border border-white/5 p-6 sm:p-8 rounded-3xl relative backdrop-blur-xl transition-all duration-300 hover:border-violet-500/20 flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-violet-500/20 to-transparent group-hover:via-violet-500/40 transition-all duration-300" />
                  
                  <div>
                    {/* Header */}
                    <div className="flex items-center gap-3.5 mb-6">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-pink-500/10">
                        <i className="fa-solid fa-rectangle-ad text-lg" />
                      </div>
                      <h3 className="font-display font-extrabold text-lg sm:text-xl text-white tracking-tight">
                        {isRu ? 'PRO-Витрина 24/7' : 'PRO Showcase 24/7'}
                      </h3>
                    </div>

                    {/* Description */}
                    <p className="text-neutral-400 text-sm sm:text-base leading-relaxed mb-6">
                      {isRu 
                        ? 'Интерактивные Сторис (Stories), портфолио и живые видео-визитки в вашем профиле, которые прогревают и продают услуги за вас.'
                        : 'Interactive Stories, portfolios, and live video business cards in your profile that warm up leads and sell services for you 24/7.'}
                    </p>

                    {/* Interactive Stories Simulator */}
                    <div className="bg-neutral-950/70 border border-white/5 rounded-2xl p-4 mb-6">
                      <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                          {isRu ? 'Превью профиля' : 'Profile Preview'}
                        </span>
                        <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        </div>
                      </div>

                      {/* Simulated story avatars circles */}
                      <div className="flex justify-around items-center gap-2">
                        {stories.map((story) => (
                          <button
                            key={story.id}
                            onClick={() => setActiveStory(activeStory === story.id ? null : story.id)}
                            className="flex flex-col items-center gap-1.5 focus:outline-none cursor-pointer group/story"
                          >
                            <div className={`w-12 h-12 rounded-full p-[2.5px] bg-gradient-to-tr ${story.color} transition-transform duration-300 group-hover/story:scale-105 ${activeStory === story.id ? 'ring-2 ring-white ring-offset-2 ring-offset-neutral-950' : ''}`}>
                              <div className="w-full h-full bg-neutral-950 rounded-full flex items-center justify-center border border-neutral-900">
                                <i className={`fa-solid ${story.icon} text-xs text-neutral-300 group-hover/story:text-white transition-colors`} />
                              </div>
                            </div>
                            <span className="text-[10px] text-neutral-400 font-medium group-hover/story:text-white transition-colors">
                              {story.label}
                            </span>
                          </button>
                        ))}
                      </div>

                      {/* Animated story preview pop-up overlay */}
                      {activeStory !== null && (
                        <div className="mt-4 p-3 bg-neutral-900/90 border border-white/10 rounded-xl animate-fade-in text-center relative">
                          <button 
                            onClick={() => setActiveStory(null)}
                            className="absolute top-1.5 right-1.5 text-neutral-500 hover:text-white text-xs cursor-pointer focus:outline-none"
                          >
                            <i className="fa-solid fa-xmark" />
                          </button>
                          <div className="h-1.5 w-full bg-neutral-950 rounded-full overflow-hidden mb-2">
                            <div className="h-full bg-pink-500 animate-loading-bar" />
                          </div>
                          <p className="text-xs text-neutral-200 italic">
                            {activeStory === 1 && (isRu ? '🔥 Свежие до/после сеанса массажа лица!' : '🔥 Fresh facial massage before/after transformation!')}
                            {activeStory === 2 && (isRu ? '✨ Уютная атмосфера и чашка чая ждут вас!' : '✨ Cozy atmosphere and warm tea are waiting!')}
                            {activeStory === 3 && (isRu ? '⭐️ «Мария творит чудеса, спина больше не болит!»' : '⭐️ "Maria does miracles, my back is pain-free!"')}
                            {activeStory === 4 && (isRu ? '🎁 Скидка 15% на первое посещение сегодня!' : '🎁 15% discount on your first visit today!')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-[10px] font-mono text-neutral-500 flex items-center gap-1">
                    <i className="fa-solid fa-chart-line text-emerald-400" />
                    <span>{isRu ? '+35% вовлеченности лидов' : '+35% lead engagement'}</span>
                  </div>
                </div>

                {/* Specialist Card 2: AI Consultant */}
                <div className="ecosystem-card group bg-neutral-900/30 border border-white/5 p-6 sm:p-8 rounded-3xl relative backdrop-blur-xl transition-all duration-300 hover:border-cyan-500/20 flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent group-hover:via-cyan-500/40 transition-all duration-300" />
                  
                  <div>
                    {/* Header */}
                    <div className="flex items-center gap-3.5 mb-6">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-cyan-500/10">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-display font-extrabold text-lg sm:text-xl text-white tracking-tight">
                        {isRu ? 'ИИ-Консультант' : 'AI Consultant'}
                      </h3>
                    </div>

                    {/* Description */}
                    <p className="text-neutral-400 text-sm sm:text-base leading-relaxed mb-6">
                      {isRu 
                        ? 'Slotis берет на себя рутину общения, автоматически перехватывает отмены, закрывает пустые окна и предлагает клиентам идеальные слоты.'
                        : 'Slotis takes over the routine of communication, automatically intercepting cancellations, closing empty windows, and offering clients the ideal slots.'}
                    </p>

                    {/* Interactive Ask-AI Input simulator */}
                    <div className="bg-neutral-950/70 border border-white/5 rounded-2xl p-4 mb-6">
                      <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/5">
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                          {isRu ? 'Консультация со Slotis' : 'Consult with Slotis'}
                        </span>
                        <span className="text-[9px] text-neutral-500 font-mono">online</span>
                      </div>

                      <form onSubmit={handleQuestionSubmit} className="space-y-2.5">
                        <div className="relative">
                          <input
                            type="text"
                            value={questionInput}
                            onChange={(e) => setQuestionInput(e.target.value)}
                            placeholder={isRu ? 'Напр: Какой массаж выбрать при болях в шее?' : 'e.g., Which massage for neck pain?'}
                            className="w-full bg-neutral-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 pr-8"
                          />
                          <button 
                            type="submit"
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-cyan-400 hover:text-white transition-colors cursor-pointer focus:outline-none"
                          >
                            <i className="fa-solid fa-paper-plane text-xs" />
                          </button>
                        </div>
                      </form>

                      {/* Output simulation */}
                      {isConsulting && (
                        <div className="mt-3 flex items-center gap-1.5 text-xs text-neutral-400 italic">
                          <i className="fa-solid fa-circle-notch animate-spin text-cyan-400" />
                          <span>{isRu ? 'ИИ печатает ответ...' : 'AI typing response...'}</span>
                        </div>
                      )}

                      {consultationAnswer && (
                        <div className="mt-3 p-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-[11px] text-neutral-200 leading-relaxed animate-fade-in flex gap-2">
                          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{consultationAnswer}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-[10px] font-mono text-neutral-500 flex items-center gap-1">
                    <i className="fa-solid fa-comment-dots text-cyan-400" />
                    <span>{isRu ? 'Автоматическая квалификация лидов' : 'Automated lead qualification'}</span>
                  </div>
                </div>

                {/* Specialist Card 3: Calendar Import */}
                <div className="ecosystem-card group bg-neutral-900/30 border border-white/5 p-6 sm:p-8 rounded-3xl relative backdrop-blur-xl transition-all duration-300 hover:border-pink-500/20 flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-pink-500/20 to-transparent group-hover:via-pink-500/40 transition-all duration-300" />
                  
                  <div>
                    {/* Header */}
                    <div className="flex items-center gap-3.5 mb-6">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-violet-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-pink-500/10">
                        <CalendarRange className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-display font-extrabold text-lg sm:text-xl text-white tracking-tight">
                        {isRu ? 'Импорт Календарей' : 'Calendar Import'}
                      </h3>
                    </div>

                    {/* Description */}
                    <p className="text-neutral-400 text-sm sm:text-base leading-relaxed mb-6">
                      {isRu 
                        ? 'Моментальная синхронизация с Google Calendar и Apple iCal. Полная защита от овербукинга без смены привычного софта.'
                        : 'Instant synchronization with Google Calendar and Apple iCal. Full protection against overbooking without changing your familiar software.'}
                    </p>

                    {/* Visual integration block simulator */}
                    <div className="bg-neutral-950/70 border border-white/5 rounded-2xl p-4 mb-6">
                      <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/5">
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                          {isRu ? 'Интеграции софта' : 'Software integrations'}
                        </span>
                        <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          active
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between bg-neutral-900/50 border border-white/5 px-3 py-2.5 rounded-xl">
                          <span className="text-xs font-semibold text-white flex items-center gap-2">
                            <i className="fa-brands fa-google text-red-400 text-sm" />
                            Google Calendar
                          </span>
                          <span className="text-[10px] font-bold text-neutral-400 bg-neutral-950 px-2 py-0.5 rounded border border-white/5">
                            {isRu ? 'Подключено' : 'Connected'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between bg-neutral-900/50 border border-white/5 px-3 py-2.5 rounded-xl">
                          <span className="text-xs font-semibold text-white flex items-center gap-2">
                            <i className="fa-brands fa-apple text-neutral-300 text-sm" />
                            Apple iCal
                          </span>
                          <span className="text-[10px] font-bold text-neutral-400 bg-neutral-950 px-2 py-0.5 rounded border border-white/5">
                            {isRu ? 'Подключено' : 'Connected'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-[10px] font-mono text-neutral-500 flex items-center gap-1">
                    <i className="fa-solid fa-shield-halved text-violet-400" />
                    <span>{isRu ? 'Безопасность данных корпоративного уровня' : 'Enterprise-grade data security'}</span>
                  </div>
                </div>
              </>
            ) : (
              // CLIENT CARDS
              <>
                {/* Client Card 1: Map/Radar */}
                <div className="ecosystem-card group bg-neutral-900/30 border border-white/5 p-6 sm:p-8 rounded-3xl relative backdrop-blur-xl transition-all duration-300 hover:border-violet-500/20 flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-violet-500/20 to-transparent group-hover:via-violet-500/40 transition-all duration-300" />
                  
                  <div>
                    {/* Header */}
                    <div className="flex items-center gap-3.5 mb-6">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-violet-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-pink-500/10">
                        <MapPin className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-display font-extrabold text-lg sm:text-xl text-white tracking-tight">
                        {isRu ? 'Поиск на карте (Slotis Radar)' : 'Slotis Radar Map Search'}
                      </h3>
                    </div>

                    {/* Description */}
                    <p className="text-neutral-400 text-sm sm:text-base leading-relaxed mb-6">
                      {isRu 
                        ? 'Находите лучших Wellness-специалистов, массажистов и тренеров прямо в соседнем доме. Интерактивная карта покажет тех, кто рядом.'
                        : 'Find the best Wellness specialists, massage therapists, and trainers right next door. The interactive map will show those who are nearby.'}
                    </p>

                    {/* Interactive Map/Radar Simulator */}
                    <div className="bg-neutral-950/70 border border-white/5 rounded-2xl p-4 mb-6 relative">
                      <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/5">
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                          {isRu ? 'Радар специалистов' : 'Specialist Radar'}
                        </span>
                        <span className="text-[9px] text-cyan-400 font-mono animate-pulse">
                          {isRu ? '3 рядом' : '3 nearby'}
                        </span>
                      </div>

                      {/* Map Area */}
                      <div className="h-28 bg-neutral-900/60 rounded-xl relative overflow-hidden border border-white/5">
                        {/* Map Grid Background pattern */}
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:15px_15px]" />
                        
                        {/* Center User Location Marker */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                          <div className="w-4 h-4 rounded-full bg-cyan-400/20 animate-ping absolute" />
                          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 border border-white" />
                        </div>

                        {/* Interactive Specialists Marker Pins */}
                        {radarSpecialists.map((spec) => (
                          <button
                            key={spec.id}
                            onClick={() => setSelectedRadarMarker(selectedRadarMarker === spec.id ? null : spec.id)}
                            className={`absolute ${spec.coords} p-1 rounded-full transition-transform hover:scale-115 focus:outline-none cursor-pointer z-10 ${
                              selectedRadarMarker === spec.id ? 'scale-110' : ''
                            }`}
                          >
                            <MapPin className={`w-4 h-4 ${selectedRadarMarker === spec.id ? 'text-pink-400 drop-shadow-[0_0_8px_var(--theme-glow-pink)]' : 'text-violet-500'}`} />
                          </button>
                        ))}

                        {/* Radar Scan Circle */}
                        <div className="absolute inset-0 border border-cyan-500/10 rounded-full scale-75 animate-pulse" />
                      </div>

                      {/* Selected Specialist details panel */}
                      <AnimatePresence>
                        {selectedRadarMarker !== null ? (
                          <motion.div 
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 5 }}
                            className="mt-3 p-2 bg-neutral-900 border border-white/5 rounded-lg flex items-center justify-between"
                          >
                            <div>
                              <p className="text-[11px] font-bold text-white leading-tight">
                                {radarSpecialists.find(s => s.id === selectedRadarMarker)?.name}
                              </p>
                              <p className="text-[9px] text-neutral-400 font-mono mt-0.5">
                                {radarSpecialists.find(s => s.id === selectedRadarMarker)?.distance}
                              </p>
                            </div>
                            <span className="text-[9px] font-black uppercase text-pink-400 bg-pink-400/10 border border-pink-400/20 px-1.5 py-0.5 rounded">
                              {isRu ? 'СВОБОДЕН' : 'FREE'}
                            </span>
                          </motion.div>
                        ) : (
                          <div className="mt-3 text-center py-2 text-[10px] text-neutral-500 italic">
                            {isRu ? 'Кликните на метку на радаре' : 'Click on a radar map pin'}
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="text-[10px] font-mono text-neutral-500 flex items-center gap-1">
                    <i className="fa-solid fa-radar text-pink-400" />
                    <span>{isRu ? 'Быстрый поиск в радиусе до 2 км' : 'Instant search within 2km radius'}</span>
                  </div>
                </div>

                {/* Client Card 2: Smart Navigator */}
                <div className="ecosystem-card group bg-neutral-900/30 border border-white/5 p-6 sm:p-8 rounded-3xl relative backdrop-blur-xl transition-all duration-300 hover:border-cyan-500/20 flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent group-hover:via-cyan-500/40 transition-all duration-300" />
                  
                  <div>
                    {/* Header */}
                    <div className="flex items-center gap-3.5 mb-6">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-cyan-500/10">
                        <Navigation className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-display font-extrabold text-lg sm:text-xl text-white tracking-tight">
                        {isRu ? 'Умный навигатор' : 'Smart Navigator'}
                      </h3>
                    </div>

                    {/* Description */}
                    <p className="text-neutral-400 text-sm sm:text-base leading-relaxed mb-6">
                      {isRu 
                        ? 'Записались? Slotis не просто напомнит о визите, но и построит идеальный пешеходный или автомобильный маршрут до специалиста прямо в навигаторе приложения.'
                        : 'Booked? Slotis will not just remind you of the visit, but will build the ideal pedestrian or driving route to the specialist right in the app\'s navigator.'}
                    </p>

                    {/* Simulated Navigator card */}
                    <div className="bg-neutral-950/70 border border-white/5 rounded-2xl p-4 mb-6">
                      <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/5">
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                          {isRu ? 'Активный маршрут' : 'Active Route'}
                        </span>
                        <span className="text-[10px] text-cyan-400 font-mono font-bold flex items-center gap-1">
                          <i className="fa-solid fa-person-walking animate-pulse" />
                          7 {isRu ? 'мин' : 'min'}
                        </span>
                      </div>

                      <div className="bg-neutral-900/50 border border-white/5 p-3 rounded-xl flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                          <Navigation className="w-4 h-4 text-cyan-400 rotate-45" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">
                            {isRu ? 'Поверните направо через 150 метров' : 'Turn right in 150 meters'}
                          </p>
                          <p className="text-[10px] text-neutral-400">
                            {isRu ? 'ул. Космонавтов, д. 12' : 'Cosmonauts St., bld. 12'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-[10px] font-mono text-neutral-500 flex items-center gap-1">
                    <i className="fa-solid fa-route text-cyan-400" />
                    <span>{isRu ? 'Интеграция с Яндекс.Карты и Apple Maps' : 'Integrates with Yandex.Maps & Apple Maps'}</span>
                  </div>
                </div>

                {/* Client Card 3: PRO-Account Client */}
                <div className="ecosystem-card group bg-neutral-900/30 border border-white/5 p-6 sm:p-8 rounded-3xl relative backdrop-blur-xl transition-all duration-300 hover:border-pink-500/20 flex flex-col justify-between overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-pink-500/20 to-transparent group-hover:via-pink-500/40 transition-all duration-300" />
                  
                  <div>
                    {/* Header */}
                    <div className="flex items-center gap-3.5 mb-6">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-violet-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-pink-500/10">
                        <Award className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-display font-extrabold text-lg sm:text-xl text-white tracking-tight">
                        {isRu ? 'PRO-аккаунт Клиента' : 'PRO Client Account'}
                      </h3>
                    </div>

                    {/* Description */}
                    <p className="text-neutral-400 text-sm sm:text-base leading-relaxed mb-6">
                      {isRu 
                        ? 'Ваша единая цифровая карта здоровья и красоты. Приоритетный авто-лист ожидания к топ-специалистам. Семейный аккаунт.'
                        : 'Your single digital health and beauty card. Priority auto-waitlist for top specialists. Family account.'}
                    </p>

                    {/* Visual feature list block */}
                    <div className="bg-neutral-950/70 border border-white/5 rounded-2xl p-4 mb-6">
                      <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/5">
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                          {isRu ? 'Преимущества аккаунта' : 'Account Benefits'}
                        </span>
                        <span className="text-[9px] text-pink-400 font-bold uppercase font-mono bg-pink-400/10 px-1.5 py-0.5 rounded border border-pink-400/20">
                          active
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-neutral-200">
                          <CheckCircle className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                          <span>{isRu ? 'Приоритетный авто-лист ожидания' : 'Priority auto-waitlist'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-neutral-200">
                          <CheckCircle className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                          <span>{isRu ? 'Семейный шеринг баланса' : 'Family balance sharing'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-[10px] font-mono text-neutral-500 flex items-center gap-1">
                    <i className="fa-solid fa-crown text-pink-400" />
                    <span>{isRu ? 'Доступ ко всем студиям без доплат' : 'Unified beauty passport access'}</span>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
