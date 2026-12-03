import React, { useState } from "react";
import { ShieldCheck, X, User, Lock } from "lucide-react";
import { motion } from "motion/react";

interface AdminAuthProps {
  onSuccess: (token: string) => void;
  onClose: () => void;
  language: "ru" | "en";
}

export function AdminAuth({ onSuccess, onClose, language }: AdminAuthProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isRu = language === "ru";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 
          (isRu ? "Неверные учетные данные" : "Invalid credentials")
        );
      }

      if (data.token) {
        onSuccess(data.token);
      } else {
        throw new Error(isRu ? "Ошибка сервера: токен отсутствует" : "Server error: token is missing");
      }
    } catch (err: any) {
      setError(err.message || (isRu ? "Ошибка авторизации" : "Authorization error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 px-4 max-w-md mx-auto w-full">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-pink-600 flex items-center justify-center shadow-xl shadow-violet-900/30 mb-6">
        <ShieldCheck className="w-8 h-8 text-white animate-pulse" />
      </div>

      <div className="text-center mb-8">
        <h3 className="text-xl font-display font-black text-white">
          {isRu ? "Вход в панель администратора" : "Admin Control Panel"}
        </h3>
        <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
          {isRu
            ? "Раздел предназначен исключительно для уполномоченных лиц SLOTIS. Введите учетные данные для авторизации."
            : "This portal is restricted to authorized SLOTIS personnel. Please authenticate to continue."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-4 font-sans">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium text-center"
          >
            {error}
          </motion.div>
        )}

        {/* Username Field */}
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-neutral-500 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-neutral-500" />
            {isRu ? "Имя пользователя" : "Username"}
          </label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] focus:bg-neutral-900 focus:border-violet-500 text-sm text-white placeholder-neutral-600 transition-all outline-none"
            placeholder="admin"
            autoComplete="username"
          />
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-neutral-500 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-neutral-500" />
            {isRu ? "Пароль" : "Password"}
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] focus:bg-neutral-900 focus:border-violet-500 text-sm text-white placeholder-neutral-600 transition-all outline-none"
            placeholder="••••••••••••"
            autoComplete="current-password"
          />
        </div>

        {/* Action Buttons */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl text-xs font-bold font-mono tracking-wider uppercase text-white bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 transition-all shadow-lg shadow-violet-900/20 flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              {isRu ? "Авторизоваться" : "Login Securely"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2 text-center text-xs font-mono text-neutral-500 hover:text-neutral-300 cursor-pointer transition-colors"
        >
          {isRu ? "Отмена" : "Cancel"}
        </button>
      </form>
    </div>
  );
}
