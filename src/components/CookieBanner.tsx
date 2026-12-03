import React, { useState, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext";
import { Cookie, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function CookieBanner() {
  const { language } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasAccepted = localStorage.getItem("slotis_cookies_accepted");
    if (!hasAccepted) {
      // Show banner after a slight delay
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("slotis_cookies_accepted", "true");
    setIsVisible(false);
  };

  const isRu = language === "ru";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-md z-50 p-5 rounded-2xl border border-white/10 bg-neutral-950/90 backdrop-blur-xl shadow-2xl shadow-violet-950/20"
        >
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className="w-10 h-10 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center shrink-0">
              <Cookie className="w-5 h-5 text-violet-400" />
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
                  {isRu ? "Файлы Cookie & ФЗ-152" : "Cookies & Compliance"}
                </h4>
                <button
                  onClick={() => setIsVisible(false)}
                  className="text-neutral-500 hover:text-neutral-300 transition-colors p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                {isRu ? (
                  <>
                    Мы используем cookie для персонализации сервиса и повышения удобства. 
                    Продолжая работу с сайтом, вы соглашаетесь с нашей{" "}
                    <span className="text-cyan-400 font-medium">Политикой конфиденциальности</span>{" "}
                    в соответствии с требованиями Федерального закона РФ № 152-ФЗ.
                  </>
                ) : (
                  <>
                    We use cookies to personalize our service and improve your experience. 
                    By continuing to use this site, you consent to our{" "}
                    <span className="text-cyan-400 font-medium">Privacy Policy</span> in 
                    compliance with the Federal Law of the Russian Federation No. 152-FZ.
                  </>
                )}
              </p>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setIsVisible(false)}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-mono font-medium text-neutral-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                >
                  {isRu ? "Закрыть" : "Close"}
                </button>
                <button
                  onClick={handleAccept}
                  className="px-4 py-1.5 rounded-lg text-[11px] font-mono font-bold text-white bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 transition-all shadow-md shadow-violet-900/20 flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  {isRu ? "Принять всё" : "Accept All"}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
