/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, Phone, Sparkles, Copy, Check, Share2, Award, ArrowUp, UserPlus, Flame, Shield, X, Database, Download, Trash2, Globe, ShieldCheck, LogOut, FileText } from 'lucide-react';
import { WaitlistUser } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { AdminAuth } from './AdminAuth';

interface DBUser {
  name: string;
  email: string;
  phone: string;
  country: string;
  referralCode: string;
  referredBy?: string;
  dateAdded: string;
  invitedNames: string[];
  role?: string;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  username: string;
  action: string;
  details: string;
  ip: string;
}

export default function WaitlistForm() {
  const [role, setRole] = useState<'specialist' | 'client'>('specialist');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [consentTab, setConsentTab] = useState<'consent' | 'policy'>('consent');
  const [referrerCode, setReferrerCode] = useState<string | null>(null);
  
  const [registeredUser, setRegisteredUser] = useState<WaitlistUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [simulatedReferrals, setSimulatedReferrals] = useState<string[]>([]);
  const { t, language } = useLanguage();

  const [dbUsers, setDbUsers] = useState<DBUser[]>([]);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Admin Secure Login & Token States
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return typeof window !== 'undefined' ? sessionStorage.getItem('slotis_admin_token') : null;
  });

  const [activeTab, setActiveTab] = useState<'users' | 'audit'>('users');
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);

  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const isAdminMode = params.get('admin') === 'true';

  const [networkCount, setNetworkCount] = useState(() => {
    const saved = localStorage.getItem('slotis_wellness_network_count');
    const parsed = saved ? parseInt(saved, 10) : 4139;
    return parsed >= 5000 ? 4139 : parsed;
  });

  useEffect(() => {
    localStorage.setItem('slotis_wellness_network_count', networkCount.toString());
    const interval = setInterval(() => {
      setNetworkCount(prev => {
        const next = prev + (Math.random() > 0.75 ? 1 : 0);
        if (next >= 5000) return 4139; // loop back or cap
        localStorage.setItem('slotis_wellness_network_count', next.toString());
        return next;
      });
    }, 15000);
    return () => clearInterval(interval);
  }, [networkCount]);

  const maxSlots = 5000;
  const percent = Math.min(100, (networkCount / maxSlots) * 100);
  const remainingSlots = maxSlots - networkCount;

  const formatNetworkLabel = () => {
    let raw = t('wlNetworkLabel');
    return raw
      .replace('{count}', networkCount.toLocaleString())
      .replace('{total}', maxSlots.toLocaleString())
      .replace('{percent}', percent.toFixed(1));
  };

  // Check LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('slotis_waitlist_user');
    if (saved) {
      try {
        setRegisteredUser(JSON.parse(saved));
      } catch (e) {
        console.error("Error parsing saved waitlist user", e);
      }
    }
    const savedRefs = localStorage.getItem('slotis_simulated_referrals');
    if (savedRefs) {
      try {
        setSimulatedReferrals(JSON.parse(savedRefs));
      } catch (e) {
        console.error("Error parsing saved referrals", e);
      }
    }

    // Securely synchronize the current logged-in user's referral stats from the backend API
    const savedWaitlistUser = localStorage.getItem('slotis_waitlist_user');
    if (savedWaitlistUser) {
      try {
        const parsed = JSON.parse(savedWaitlistUser);
        if (parsed && parsed.email) {
          fetch(`/api/user-status?email=${encodeURIComponent(parsed.email)}`)
            .then(res => {
              if (!res.ok) throw new Error("User not found or fetch error");
              return res.json();
            })
            .then(freshUser => {
              const updatedUser = {
                ...parsed,
                referralsCount: freshUser.invitedNames ? freshUser.invitedNames.length : 0
              };
              setRegisteredUser(updatedUser);
              localStorage.setItem('slotis_waitlist_user', JSON.stringify(updatedUser));
              if (freshUser.invitedNames) {
                setSimulatedReferrals(freshUser.invitedNames);
                localStorage.setItem('slotis_simulated_referrals', JSON.stringify(freshUser.invitedNames));
              }
            })
            .catch(err => {
              console.warn("Failed to synchronize user status from backend", err);
            });
        }
      } catch (e) {
        console.error("Error parsing saved waitlist user", e);
      }
    }

    // Capture referral code from URL parameters
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      localStorage.setItem('slotis_referrer_code', ref);
      setReferrerCode(ref);
      console.log('Referrer captured from URL:', ref);
    } else {
      const savedRef = localStorage.getItem('slotis_referrer_code');
      if (savedRef) {
        setReferrerCode(savedRef);
      }
    }
  }, []);

  // Fetch users list from server using admin token
  const fetchAdminUsers = (token: string) => {
    fetch("/api/users", {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    })
      .then(res => {
        if (!res.ok) {
          if (res.status === 401) {
            setAdminToken(null);
            sessionStorage.removeItem('slotis_admin_token');
          }
          throw new Error("Unauthorized access to registrations list");
        }
        return res.json();
      })
      .then(data => {
        setDbUsers(data);
        localStorage.setItem('slotis_db_users', JSON.stringify(data));
      })
      .catch(err => {
        console.error("Failed to load admin users from server", err);
      });
  };

  // Fetch audit logs from server using admin token
  const fetchAuditLogs = (token: string) => {
    fetch("/api/admin/audit", {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    })
      .then(res => {
        if (!res.ok) {
          throw new Error("Unauthorized access to audit logs");
        }
        return res.json();
      })
      .then(data => {
        setAuditLogs(data);
      })
      .catch(err => {
        console.error("Failed to load audit logs from server", err);
      });
  };

  // Keep admin panel data updated when modal opens
  useEffect(() => {
    if (showAdminPanel && adminToken) {
      fetchAdminUsers(adminToken);
      fetchAuditLogs(adminToken);
    }
  }, [showAdminPanel, adminToken]);

  // Sync audit logs when active tab is changed to audit
  useEffect(() => {
    if (showAdminPanel && adminToken && activeTab === 'audit') {
      fetchAuditLogs(adminToken);
    }
  }, [activeTab]);

  const handleAdminLogout = (reason: any = 'manual') => {
    const cleanReason = (reason === 'timeout') ? 'timeout' : 'manual';
    if (adminToken) {
      fetch("/api/admin/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${adminToken}`
        },
        body: JSON.stringify({ reason: cleanReason })
      }).catch(() => {});
    }
    setAdminToken(null);
    sessionStorage.removeItem('slotis_admin_token');
    setShowAdminPanel(false);
    // Force redirect to landing page to completely clear session/URL parameters
    window.location.href = window.location.origin + window.location.pathname;
  };

  // Automatic inactivity logout (15 minutes of inactivity)
  useEffect(() => {
    if (!adminToken) return;

    let lastActivity = Date.now();
    const TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes

    const updateActivity = () => {
      lastActivity = Date.now();
    };

    // User activity events to listen to
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      window.addEventListener(event, updateActivity, { passive: true });
    });

    // Check inactivity period periodically (every 10 seconds)
    const interval = setInterval(() => {
      if (Date.now() - lastActivity > TIMEOUT_MS) {
        console.log("Inactivity timeout reached. Automatically logging out...");
        handleAdminLogout('timeout');
      }
    }, 10000);

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, updateActivity);
      });
      clearInterval(interval);
    };
  }, [adminToken]);

  const getActionBadge = (action: string) => {
    const isRu = language === 'ru';
    switch (action) {
      case 'login':
        return (
          <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1.5 w-fit">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            {isRu ? 'Вход' : 'Login'}
          </span>
        );
      case 'login_failed':
        return (
          <span className="bg-red-500/15 border border-red-500/35 text-red-400 px-2.5 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1.5 w-fit">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
            {isRu ? 'Ошибка входа' : 'Login Failed'}
          </span>
        );
      case 'logout':
        return (
          <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2.5 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1.5 w-fit">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
            {isRu ? 'Выход' : 'Logout'}
          </span>
        );
      case 'session_timeout':
        return (
          <span className="bg-orange-500/10 border border-orange-500/20 text-orange-400 px-2.5 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1.5 w-fit">
            <span className="w-1.5 h-1.5 bg-orange-400 rounded-full" />
            {isRu ? 'Таймаут' : 'Timeout'}
          </span>
        );
      case 'view_database':
        return (
          <span className="bg-violet-500/10 border border-violet-500/20 text-violet-400 px-2.5 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1.5 w-fit">
            <span className="w-1.5 h-1.5 bg-violet-400 rounded-full" />
            {isRu ? 'Просмотр БД' : 'View DB'}
          </span>
        );
      case 'export_csv':
        return (
          <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2.5 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1.5 w-fit">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
            {isRu ? 'Экспорт CSV' : 'Export CSV'}
          </span>
        );
      case 'clear_database':
        return (
          <span className="bg-rose-500/10 border border-rose-500/25 text-rose-400 px-2.5 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1.5 w-fit animate-pulse">
            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
            {isRu ? 'Очистка БД' : 'Clear DB'}
          </span>
        );
      default:
        return (
          <span className="bg-neutral-500/10 border border-neutral-500/25 text-neutral-400 px-2.5 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1.5 w-fit">
            {action}
          </span>
        );
    }
  };

  // Format Russian phone number: +7 (999) 999-99-99
  const formatPhoneNumber = (value: string) => {
    if (!value) return value;
    // Strip non-digit characters
    const phoneNumber = value.replace(/[^\d]/g, '');
    const phoneNumberLength = phoneNumber.length;

    // Handle starting digit (usually 7 or 8)
    if (phoneNumberLength <= 1) {
      return `+7 (`;
    }
    if (phoneNumberLength <= 4) {
      return `+7 (${phoneNumber.slice(1)}`;
    }
    if (phoneNumberLength <= 7) {
      return `+7 (${phoneNumber.slice(1, 4)}) ${phoneNumber.slice(4)}`;
    }
    if (phoneNumberLength <= 9) {
      return `+7 (${phoneNumber.slice(1, 4)}) ${phoneNumber.slice(4, 7)}-${phoneNumber.slice(7)}`;
    }
    return `+7 (${phoneNumber.slice(1, 4)}) ${phoneNumber.slice(4, 7)}-${phoneNumber.slice(7, 9)}-${phoneNumber.slice(9, 11)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhone(formatted);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || phone.length < 18 || !consentAccepted) return;

    setLoading(true);

    // Create random beautiful referral code
    const translit = name.toLowerCase()
      .replace(/а/g, 'a').replace(/б/g, 'b').replace(/в/g, 'v')
      .replace(/г/g, 'g').replace(/д/g, 'd').replace(/е/g, 'e')
      .replace(/ж/g, 'zh').replace(/з/g, 'z').replace(/и/g, 'i')
      .replace(/й/g, 'y').replace(/к/g, 'k').replace(/л/g, 'l')
      .replace(/м/g, 'm').replace(/н/g, 'n').replace(/о/g, 'o')
      .replace(/п/g, 'p').replace(/р/g, 'r').replace(/с/g, 's')
      .replace(/т/g, 't').replace(/у/g, 'u').replace(/ф/g, 'f')
      .replace(/х/g, 'h').replace(/ц/g, 'ts').replace(/ч/g, 'ch')
      .replace(/ш/g, 'sh').replace(/щ/g, 'sch').replace(/ъ/g, '').replace(/ы/g, 'y').replace(/ь/g, '').replace(/э/g, 'e').replace(/ю/g, 'yu').replace(/я/g, 'ya');
    
    const cleanName = translit.replace(/[^a-z]/g, '').slice(0, 10) || 'master';
    const randHash = Math.random().toString(36).substring(2, 6);
    const referralCode = `${cleanName}_${randHash}`;

    const savedRef = localStorage.getItem('slotis_referrer_code') || undefined;

    // Send data to Express backend server
    fetch("/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        email,
        phone,
        country: country || 'Россия',
        referralCode,
        referredBy: savedRef,
        role
      })
    })
    .then(res => res.json())
    .then(result => {
      const dbUser: DBUser = result.user;
      
      const newUser: WaitlistUser = {
        name: dbUser.name,
        email: dbUser.email,
        phone: dbUser.phone,
        country: dbUser.country || 'Россия',
        referralCode: dbUser.referralCode,
        referralsCount: dbUser.invitedNames ? dbUser.invitedNames.length : 0,
        queuePosition: 1420,
        referredBy: dbUser.referredBy,
        role: dbUser.role || 'specialist'
      };

      if (dbUser.invitedNames && dbUser.invitedNames.length > 0) {
        setSimulatedReferrals(dbUser.invitedNames);
        localStorage.setItem('slotis_simulated_referrals', JSON.stringify(dbUser.invitedNames));
      }

      localStorage.setItem('slotis_waitlist_user', JSON.stringify(newUser));
      setRegisteredUser(newUser);
      
      // Refresh local view of dbUsers if admin session is active
      if (adminToken) {
        fetchAdminUsers(adminToken);
      }

      setLoading(false);
    })
    .catch(err => {
      console.error("Backend request failed, running offline client fallback", err);
      // OFFLINE FALLBACK
      setTimeout(() => {
        const savedDb = localStorage.getItem('slotis_db_users');
        let currentDb: DBUser[] = [];
        if (savedDb) {
          try { currentDb = JSON.parse(savedDb); } catch (e) {}
        }

        let existingUser = currentDb.find(u => u.email.toLowerCase() === email.toLowerCase() || u.phone === phone);

        if (!existingUser) {
          const newDbUser: DBUser = {
            name,
            email,
            phone,
            country: country || 'Россия',
            referralCode,
            referredBy: savedRef,
            dateAdded: new Date().toISOString(),
            invitedNames: [],
            role
          };

          if (savedRef) {
            const referrerIndex = currentDb.findIndex(u => u.referralCode === savedRef);
            if (referrerIndex !== -1) {
              if (!currentDb[referrerIndex].invitedNames.includes(name)) {
                currentDb[referrerIndex].invitedNames = [...currentDb[referrerIndex].invitedNames, name];
              }
            }
          }

          currentDb.push(newDbUser);
          localStorage.setItem('slotis_db_users', JSON.stringify(currentDb));
          setDbUsers(currentDb);

          const newUser: WaitlistUser = {
            name,
            email,
            phone,
            country: country || 'Россия',
            referralCode,
            referralsCount: 0,
            queuePosition: 1420,
            referredBy: savedRef,
            role
          };
          localStorage.setItem('slotis_waitlist_user', JSON.stringify(newUser));
          setRegisteredUser(newUser);
        } else {
          const newUser: WaitlistUser = {
            name: existingUser.name,
            email: existingUser.email,
            phone: existingUser.phone,
            country: existingUser.country || 'Россия',
            referralCode: existingUser.referralCode,
            referralsCount: existingUser.invitedNames ? existingUser.invitedNames.length : 0,
            queuePosition: 1420,
            referredBy: existingUser.referredBy,
            role: existingUser.role || 'specialist'
          };
          
          if (existingUser.invitedNames && existingUser.invitedNames.length > 0) {
            setSimulatedReferrals(existingUser.invitedNames);
            localStorage.setItem('slotis_simulated_referrals', JSON.stringify(existingUser.invitedNames));
          }

          localStorage.setItem('slotis_waitlist_user', JSON.stringify(newUser));
          setRegisteredUser(newUser);
        }
        
        setLoading(false);
      }, 1000);
    });
  };

  const copyReferralLink = () => {
    if (!registeredUser) return;
    const link = `https://slotis.ru/join?ref=${registeredUser.referralCode}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Gamification feature: User simulates invite to see immediate position jumps!
  const handleSimulateReferral = () => {
    if (!registeredUser) return;

    const isRu = language === 'ru';
    const names = isRu ? [
      "Елена (Бьюти-специалист)", "Михаил (Массажист)", "Артем (Персональный тренер)", 
      "Кристина (Тату-художник)", "Анна (Частный коуч)", "Татьяна (Косметолог)"
    ] : [
      "Elena (Beauty specialist)", "Michael (Massage therapist)", "Artem (Personal trainer)", 
      "Christina (Tattoo artist)", "Anna (Private coach)", "Tatyana (Cosmetologist)"
    ];

    // Pick a name not already invited if possible
    let newRefName = names[simulatedReferrals.length % names.length];
    const updatedRefs = [...simulatedReferrals, newRefName];
    setSimulatedReferrals(updatedRefs);
    localStorage.setItem('slotis_simulated_referrals', JSON.stringify(updatedRefs));

    // Update waitlist user state - referrals count increments but queuePosition is static!
    const updatedUser = {
      ...registeredUser,
      referralsCount: registeredUser.referralsCount + 1,
      queuePosition: registeredUser.queuePosition
    };

    setRegisteredUser(updatedUser);
    localStorage.setItem('slotis_waitlist_user', JSON.stringify(updatedUser));

    // UPDATE EXCEL/LOCAL DB
    const savedDb = localStorage.getItem('slotis_db_users');
    let currentDb: DBUser[] = [];
    if (savedDb) {
      try { currentDb = JSON.parse(savedDb); } catch (e) {}
    }

    // 1. Find the current user in DB and add newRefName to their invitedNames list
    const currentUserIndex = currentDb.findIndex(u => u.email.toLowerCase() === registeredUser.email.toLowerCase());
    if (currentUserIndex !== -1) {
      if (!currentDb[currentUserIndex].invitedNames.includes(newRefName)) {
        currentDb[currentUserIndex].invitedNames = [...currentDb[currentUserIndex].invitedNames, newRefName];
      }
    } else {
      const myDbUser: DBUser = {
        name: registeredUser.name,
        email: registeredUser.email,
        phone: registeredUser.phone,
        country: registeredUser.country || 'Россия',
        referralCode: registeredUser.referralCode,
        referredBy: registeredUser.referredBy,
        dateAdded: new Date().toISOString(),
        invitedNames: [newRefName]
      };
      currentDb.push(myDbUser);
    }

    // 2. Add the simulated user as a real row in the database
    const randId = Math.random().toString(36).substring(2, 6);
    const simCode = `${newRefName.toLowerCase().replace(/[^a-z]/g, '') || 'sim'}_${randId}`;
    const simulatedUser: DBUser = {
      name: newRefName,
      email: `simulated_${randId}@slotis.ru`,
      phone: `+7 (999) 777-${Math.floor(Math.random() * 90 + 10)}-${Math.floor(Math.random() * 90 + 10)}`,
      country: registeredUser.country || 'Россия',
      referralCode: simCode,
      referredBy: registeredUser.referralCode,
      dateAdded: new Date().toISOString(),
      invitedNames: []
    };
    currentDb.push(simulatedUser);

    localStorage.setItem('slotis_db_users', JSON.stringify(currentDb));
    setDbUsers(currentDb);

    // Send simulation post to Express backend server
    fetch("/api/simulate-referral", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userEmail: registeredUser.email,
        newRefName
      })
    })
    .then(res => res.json())
    .then(() => {
      // Refresh local view of dbUsers if admin session is active
      if (adminToken) {
        fetchAdminUsers(adminToken);
      }
    })
    .catch(err => {
      console.error("Backend simulation post failed", err);
    });
  };

  // Reset local storage waitlist
  const handleReset = () => {
    localStorage.removeItem('slotis_waitlist_user');
    localStorage.removeItem('slotis_simulated_referrals');
    setRegisteredUser(null);
    setSimulatedReferrals([]);
    setName('');
    setEmail('');
    setPhone('');
    setCountry('');
    setConsentAccepted(false);
  };

  // Sharing links generator
  const getPromoText = () => {
    if (!registeredUser) return '';
    const isRu = language === 'ru';
    return isRu 
      ? `Я записалась в закрытую бету Slotis — ИИ-администратора, который сам закрывает пустые окна у бьюти-мастеров. По моей ссылке дают 3 месяца Премиума бесплатно: https://slotis.ru/join?ref=${registeredUser.referralCode}`
      : `I've signed up for the closed beta of Slotis - an AI assistant that automatically fills empty slots for beauty artists. Sign up using my link to get 3 months of free Premium: https://slotis.ru/join?ref=${registeredUser.referralCode}`;
  };

  const isRu = language === 'ru';
  const countryOptions = isRu ? [
    { value: 'Россия', label: 'Россия' },
    { value: 'СНГ', label: 'СНГ' },
    { value: 'ОАЭ', label: 'ОАЭ' },
    { value: 'Европа', label: 'Европа' },
    { value: 'Азия', label: 'Азия' },
    { value: 'Америка', label: 'Америка' }
  ] : [
    { value: 'Russia', label: 'Russia' },
    { value: 'CIS', label: 'CIS' },
    { value: 'UAE', label: 'UAE' },
    { value: 'Europe', label: 'Europe' },
    { value: 'Asia', label: 'Asia' },
    { value: 'America', label: 'America' }
  ];
  const shareText = isRu 
    ? 'Рекомендую ИИ-автопилот Slotis для записи клиентов!'
    : 'I recommend the Slotis AI autopilot for booking clients!';

  const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(`https://slotis.ru/join?ref=${registeredUser?.referralCode || ''}`)}&text=${encodeURIComponent(shareText)}`;
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(getPromoText())}`;

  // Gamification Badge / Title
  const getStatusBadge = (count: number) => {
    const isRu = language === 'ru';
    if (count === 0) return { 
      title: isRu ? "Участник клуба" : "Club Member", 
      perks: isRu ? "В очереди на закрытый бета-тест" : "In queue for closed beta", 
      progress: 0 
    };
    if (count >= 1 && count <= 7) return { 
      title: isRu ? "Бронзовый статус" : "Bronze Status", 
      perks: isRu ? "7 дней Premium-доступа бесплатно" : "7 days of free Premium access", 
      progress: 10 + Math.round((count / 7) * 30) 
    };
    if (count >= 8 && count <= 14) return { 
      title: isRu ? "Серебряный статус" : "Silver Status", 
      perks: isRu ? "14 дней Premium-доступа бесплатно" : "14 days of free Premium access", 
      progress: 45 + Math.round(((count - 7) / 7) * 40) 
    };
    return { 
      title: isRu ? "Золотой партнер 👑" : "Gold Partner 👑", 
      perks: isRu ? "Крутой бейдж + 6 месяцев Premium!" : "Cool profile badge + 6 months of Premium!", 
      progress: 100 
    };
  };

  const statusInfo = getStatusBadge(registeredUser?.referralsCount || 0);

  return (
    <section id="waitlist" className="py-24 relative overflow-hidden bg-transparent">
      {/* Decorative colored glow lights in background */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[200px] h-[200px] rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-violet-500/10 to-cyan-500/10 border border-violet-500/20 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-4 animate-pulse">
            <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
            {t('wlTag')}
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight mb-5">
            {t('wlTitlePre')}<span className="bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">{t('wlTitleGradient')}</span>
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base max-w-xl mx-auto">
            {t('wlSubtitle')}
          </p>
        </div>

        <div className="max-w-xl mx-auto">
          {/* Wellness Network Progress Bar */}
          <div className="mb-6 p-4 sm:p-5 rounded-3xl bg-neutral-900/40 border border-white/5 backdrop-blur-md relative overflow-hidden">
            {/* Top subtle shine line */}
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
            
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="flex items-center gap-1.5 text-xs text-neutral-400 font-medium">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                {t('wlNetworkProgress')}
              </span>
              <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-lg">
                {percent.toFixed(1)}%
              </span>
            </div>

            {/* Progress Bar Track */}
            <div className="w-full h-2 bg-neutral-950 rounded-full overflow-hidden border border-white/5 p-[1px] mb-2.5">
              <div 
                className="h-full bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>

            {/* Labels under track */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] sm:text-xs text-neutral-500">
              <span className="font-mono">
                {formatNetworkLabel()}
              </span>
              <span className="font-semibold text-pink-400/90 animate-pulse text-left sm:text-right">
                {language === 'ru' 
                  ? `🔥 Осталось всего ${remainingSlots.toLocaleString()} мест!` 
                  : `🔥 Only ${remainingSlots.toLocaleString()} spots left!`}
              </span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!registeredUser ? (
              // STEP 1: REGISTRATION FORM
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                className="glass-panel p-6 sm:p-10 rounded-3xl relative border-white/5 shadow-2xl"
              >
                {/* Decorative border gradient */}
                <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-violet-500/40 to-cyan-500/40 rounded-t-3xl" />

                <h3 className="font-display font-black text-2xl text-white mb-6 text-center">
                  {t('wlFormTitle')}
                </h3>

                <form onSubmit={handleFormSubmit} className="space-y-5">
                  {/* Role Selector */}
                  <div className="space-y-2 mb-2">
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-mono font-bold">
                      {isRu ? 'Я являюсь:' : 'I am a:'}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRole('specialist')}
                        className={`py-3 px-3 rounded-xl text-[11px] sm:text-xs font-bold transition-all duration-300 border flex items-center justify-center gap-2 cursor-pointer ${
                          role === 'specialist'
                            ? 'bg-violet-500/10 border-violet-500 text-white shadow-[0_0_15px_rgba(139,92,246,0.15)]'
                            : 'bg-white/[0.02] border-white/5 text-neutral-400 hover:text-white hover:border-white/10'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${role === 'specialist' ? 'bg-violet-400 animate-pulse' : 'bg-neutral-600'}`} />
                        {isRu ? 'Специалистом / Студией' : 'Specialist / Studio'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('client')}
                        className={`py-3 px-3 rounded-xl text-[11px] sm:text-xs font-bold transition-all duration-300 border flex items-center justify-center gap-2 cursor-pointer ${
                          role === 'client'
                            ? 'bg-cyan-500/10 border-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                            : 'bg-white/[0.02] border-white/5 text-neutral-400 hover:text-white hover:border-white/10'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${role === 'client' ? 'bg-cyan-400 animate-pulse' : 'bg-neutral-600'}`} />
                        {isRu ? 'Клиентом' : 'Client'}
                      </button>
                    </div>
                  </div>

                  {/* Name field */}
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-mono font-bold mb-1.5">
                      {t('wlFieldName')}
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-500" />
                      <input
                        type="text"
                        required
                        placeholder={t('wlFieldNamePlace')}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-white/[0.03] border border-white/10 focus:border-violet-500/50 rounded-xl py-3.5 pl-12 pr-4 text-sm text-white placeholder-neutral-500 outline-none transition-all duration-300"
                      />
                    </div>
                  </div>

                  {/* Email field */}
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-mono font-bold mb-1.5">
                      {t('wlFieldEmail')}
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-500" />
                      <input
                        type="email"
                        required
                        placeholder="kristina@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-white/[0.03] border border-white/10 focus:border-violet-500/50 rounded-xl py-3.5 pl-12 pr-4 text-sm text-white placeholder-neutral-500 outline-none transition-all duration-300"
                      />
                    </div>
                  </div>

                  {/* Phone field with mask */}
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-mono font-bold mb-1.5">
                      {t('wlFieldPhone')}
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-500" />
                      <input
                        type="tel"
                        required
                        placeholder={t('wlFieldPhonePlace')}
                        value={phone}
                        onChange={handlePhoneChange}
                        className="w-full bg-white/[0.03] border border-white/10 focus:border-violet-500/50 rounded-xl py-3.5 pl-12 pr-4 text-sm text-white placeholder-neutral-500 font-mono outline-none transition-all duration-300"
                      />
                    </div>
                    <p className="text-[10px] text-neutral-600 mt-1.5 leading-normal">
                      {t('wlPhoneNotice')}
                    </p>
                  </div>

                  {/* Country field */}
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-mono font-bold mb-1.5">
                      {t('wlFieldCountry')}
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-500 pointer-events-none" />
                      <select
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full bg-[#0c0c14] border border-white/10 focus:border-violet-500/50 rounded-xl py-3.5 pl-12 pr-10 text-sm text-white appearance-none outline-none transition-all duration-300"
                      >
                        <option value="" disabled className="bg-[#08080c] text-neutral-500">
                          {t('wlFieldCountryPlace')}
                        </option>
                        {countryOptions.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[#08080c] text-white">
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {/* Custom caret */}
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-neutral-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* FZ-152 Consent Checkbox */}
                  <div className="flex items-start gap-3 mt-4">
                    <input
                      type="checkbox"
                      id="consent-checkbox"
                      required
                      checked={consentAccepted}
                      onChange={(e) => setConsentAccepted(e.target.checked)}
                      className="mt-1 w-4 h-4 shrink-0 rounded border-white/15 bg-white/[0.03] text-violet-600 accent-violet-600 focus:ring-violet-500 focus:ring-opacity-25 cursor-pointer"
                    />
                    <label htmlFor="consent-checkbox" className="text-[11px] text-neutral-400 leading-snug cursor-pointer select-none">
                      {language === 'ru' ? (
                        <>
                          Я даю{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setConsentTab('consent');
                              setShowConsentModal(true);
                            }}
                            className="text-cyan-400 hover:text-cyan-300 underline font-medium transition-colors focus:outline-none cursor-pointer"
                          >
                            согласие на обработку персональных данных
                          </button>{' '}
                          в соответствии с ФЗ-152 и соглашаюсь с условиями{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setConsentTab('policy');
                              setShowConsentModal(true);
                            }}
                            className="text-cyan-400 hover:text-cyan-300 underline font-medium transition-colors focus:outline-none cursor-pointer"
                          >
                            политики конфиденциальности
                          </button>.
                        </>
                      ) : (
                        <>
                          I give my{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setConsentTab('consent');
                              setShowConsentModal(true);
                            }}
                            className="text-cyan-400 hover:text-cyan-300 underline font-medium transition-colors focus:outline-none cursor-pointer"
                          >
                            consent to the processing of personal data
                          </button>{' '}
                          and agree to the{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setConsentTab('policy');
                              setShowConsentModal(true);
                            }}
                            className="text-cyan-400 hover:text-cyan-300 underline font-medium transition-colors focus:outline-none cursor-pointer"
                          >
                            privacy policy
                          </button>.
                        </>
                      )}
                    </label>
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    disabled={loading || !name || !email || phone.length < 18 || !consentAccepted}
                    className="w-full relative overflow-hidden group py-4 px-6 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 bg-gradient-to-r from-violet-600 via-pink-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 shadow-xl shadow-violet-500/10 hover:shadow-violet-500/25 active:scale-98 disabled:opacity-50 disabled:pointer-events-none cursor-pointer mt-3"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      {loading ? (
                        <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 animate-pulse" />
                          {t('wlSubmitBtn')}
                        </>
                      )}
                    </span>
                    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000 ease-in-out" />
                  </button>

                  {/* Premium Security & FZ-152 Compliance Trust Badge */}
                  <div className="mt-4 p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" />
                    </div>
                    <div className="text-left">
                      <div className="text-[10px] font-bold text-neutral-200 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                        <span>{language === 'ru' ? 'Персональные данные защищены' : 'Data Protected'}</span>
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      </div>
                      <p className="text-[10px] text-neutral-400 mt-0.5 leading-tight">
                        {language === 'ru' 
                          ? 'Хранение локализовано в РФ (ФЗ-152). Шифрование трафика TLS/SSL и сквозной аудит доступа.'
                          : 'Storage localized in RU (FZ-152). Secure TLS/SSL encryption & complete access audit.'}
                      </p>
                    </div>
                  </div>
                </form>

                {/* Subtle link to Admin Panel */}
                {isAdminMode && (
                  <div className="text-center mt-5 pt-3 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => setShowAdminPanel(true)}
                      className="inline-flex items-center gap-1.5 text-[10px] text-neutral-500 hover:text-cyan-400 hover:underline cursor-pointer font-mono font-semibold transition-colors focus:outline-none"
                    >
                      <Database className="w-3 h-3" />
                      {language === 'ru' ? 'Открыть базу контактов (Excel)' : 'Open Contacts Database (Excel)'}
                    </button>
                  </div>
                )}
              </motion.div>
            ) : (
              // STEP 2: VIRAL SUCCESS SCREEN
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="glass-panel p-6 sm:p-10 rounded-3xl relative border-violet-500/20 shadow-2xl text-center"
              >
                {/* Glowing neon top bar */}
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-violet-500 via-pink-500 to-cyan-500 rounded-t-3xl" />

                {/* Animated Congrats Circle */}
                <div className="w-14 h-14 bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-full flex items-center justify-center mx-auto mb-5">
                  <Award className="w-7 h-7 animate-pulse text-cyan-400" />
                </div>

                <h3 className="font-display font-black text-2xl sm:text-3xl text-white mb-2 leading-tight">
                  {t('wlSuccessTitle').replace('{name}', registeredUser.name)}
                </h3>
                
                <p className="text-xs text-neutral-400 font-medium mb-6">
                  {t('wlSuccessSubtitle')}
                </p>

                {/* Main Queue status panel */}
                <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 mb-6 text-center space-y-3">
                  <div className="text-[11px] font-mono font-bold tracking-widest text-neutral-500 uppercase">
                    {t('wlQueueStatus')}
                  </div>
                  <div className="text-4xl sm:text-5xl font-display font-black bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent tracking-tight">
                    №{registeredUser.queuePosition.toLocaleString()}
                  </div>
                  
                  {/* Badge & Perk */}
                  <div className="pt-2 border-t border-white/5">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-violet-300 bg-violet-400/10 border border-violet-500/20 px-3 py-1 rounded-full uppercase tracking-wider mb-1">
                      👑 {statusInfo.title}
                    </span>
                    <p className="text-[11px] text-neutral-400 font-mono">
                      {t('wlPrivilege')} <span className="text-cyan-400 font-semibold">{statusInfo.perks}</span>
                    </p>
                  </div>
                </div>

                {/* Gamification Box */}
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-5 mb-6 text-left space-y-4">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-pink-400" />
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider font-display">
                      {t('wlBoostTitle')}
                    </h4>
                  </div>
                  
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    {t('wlBoostDesc')}
                  </p>

                  {/* Progress Bar towards Lifetime */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono text-neutral-400">
                      <span>{t('wlInvitedCount')} <strong className="text-pink-400">{registeredUser.referralsCount}</strong></span>
                      <span>{t('wlToGoal')} {Math.max(0, 15 - registeredUser.referralsCount)}</span>
                    </div>
                    
                    {/* Visual bar */}
                    <div className="w-full h-2 bg-neutral-900 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full transition-all duration-500"
                        style={{ width: `${statusInfo.progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[9px] font-mono text-neutral-600">
                      <span>{t('wlPerk1')}</span>
                      <span>{t('wlPerk2')}</span>
                      <span>{t('wlPerk3')}</span>
                      <span className="text-cyan-400">{t('wlPerk4')}</span>
                    </div>
                  </div>

                  {/* Simulated Friends Invites display */}
                  {simulatedReferrals.length > 0 && (
                    <div className="space-y-2 border-t border-white/5 pt-3 mt-2">
                      <div className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-wider">
                        {t('wlActiveInvites')}
                      </div>
                      <div className="space-y-1 max-h-[80px] overflow-y-auto pr-1">
                        {simulatedReferrals.map((refName, index) => (
                          <div key={index} className="flex items-center justify-between bg-neutral-900/40 border border-white/5 px-2.5 py-1 rounded text-[10px] font-mono text-neutral-300">
                            <span className="flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                              {refName}
                            </span>
                            <span className="text-emerald-400 font-bold flex items-center gap-1 text-[10px]">
                              {language === 'ru' ? 'Активен' : 'Active'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ref Link copying area */}
                  <div className="space-y-2 pt-2">
                    <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-mono font-bold">
                      {t('wlRefLink')}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        value={`https://slotis.ru/join?ref=${registeredUser.referralCode}`}
                        className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-300 font-mono select-all focus:outline-none"
                      />
                      <button
                        onClick={copyReferralLink}
                        className="px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-all cursor-pointer flex items-center justify-center"
                      >
                        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Instant Social Share Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <a
                      href={telegramShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#229ED9]/10 border border-[#229ED9]/30 text-xs font-semibold text-[#229ED9] hover:bg-[#229ED9]/20 transition-all text-center"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      {t('wlShareTg')}
                    </a>
                    
                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#25D366]/10 border border-[#25D366]/30 text-xs font-semibold text-[#25D366] hover:bg-[#25D366]/20 transition-all text-center"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      {t('wlShareWa')}
                    </a>
                  </div>

                  {/* Gamification simulation trigger for testing */}
                  <div className="pt-2 border-t border-white/5 text-center">
                    <button
                      onClick={handleSimulateReferral}
                      className="inline-flex items-center gap-1.5 text-[10px] font-bold text-cyan-400 bg-cyan-400/5 hover:bg-cyan-400/10 border border-cyan-400/20 px-3 py-2 rounded-lg cursor-pointer transition-all uppercase tracking-wider"
                    >
                      <UserPlus className="w-3 h-3 text-cyan-400" />
                      {t('wlBtnSim')}
                    </button>
                  </div>
                </div>

                {/* Reset button to test form again */}
                <div className="flex items-center justify-center gap-4 mt-4">
                  <button
                    onClick={handleReset}
                    className="text-[10px] text-neutral-600 hover:text-neutral-400 hover:underline cursor-pointer font-mono focus:outline-none"
                  >
                    {t('wlBtnReset')}
                  </button>
                  {isAdminMode && (
                    <>
                      <span className="text-neutral-800 text-xs">•</span>
                      <button
                        onClick={() => setShowAdminPanel(true)}
                        className="inline-flex items-center gap-1 text-[10px] text-cyan-500/80 hover:text-cyan-400 hover:underline cursor-pointer font-mono font-bold focus:outline-none"
                      >
                        <Database className="w-3 h-3 text-cyan-400" />
                        {language === 'ru' ? 'База контактов (Excel)' : 'Contact Base (Excel)'}
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* FZ-152 Compliance Consent Modal */}
      <AnimatePresence>
        {showConsentModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop with smooth blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConsentModal(false)}
              className="absolute inset-0 bg-[#020205]/85 backdrop-blur-md cursor-pointer"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="relative w-full max-w-2xl bg-[#08080c] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden text-left z-10 flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-cyan-400 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-display font-black text-white leading-none">
                      {language === 'ru' 
                        ? 'Правовое регулирование ПД' 
                        : 'Personal Data Legal Compliance'}
                    </h3>
                    <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-mono mt-1">
                      {language === 'ru' ? 'ФЗ-152 «О ПЕРСОНАЛЬНЫХ ДАННЫХ»' : 'REGULATORY COMPLIANCE'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowConsentModal(false)}
                  className="w-8 h-8 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 text-neutral-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Documents Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-white/[0.02] border border-white/5 rounded-2xl mb-4 w-fit shrink-0">
                <button
                  type="button"
                  onClick={() => setConsentTab('consent')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    consentTab === 'consent'
                      ? 'bg-gradient-to-r from-violet-600/20 to-cyan-600/20 border border-violet-500/30 text-white shadow-lg shadow-violet-500/5'
                      : 'border border-transparent text-neutral-400 hover:text-white hover:bg-white/[0.02]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  {language === 'ru' ? 'Согласие на обработку' : 'Consent Agreement'}
                </button>
                <button
                  type="button"
                  onClick={() => setConsentTab('policy')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    consentTab === 'policy'
                      ? 'bg-gradient-to-r from-violet-600/20 to-cyan-600/20 border border-violet-500/30 text-white shadow-lg shadow-violet-500/5'
                      : 'border border-transparent text-neutral-400 hover:text-white hover:bg-white/[0.02]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-violet-400" />
                  {language === 'ru' ? 'Политика конфиденциальности' : 'Privacy Policy'}
                </button>
              </div>

              {/* Scrollable Content Container */}
              <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed custom-scrollbar font-sans">
                {consentTab === 'consent' ? (
                  /* TAB 1: CONSENT AGREEMENT */
                  language === 'ru' ? (
                    <>
                      <p className="font-semibold text-white">
                        Настоящим, оставляя свои контактные данные на сайте SLOTIS, я свободно, своей волей и в своем интересе выражаю безусловное согласие на обработку моих персональных данных проекту SLOTIS (далее — Оператор) на следующих условиях:
                      </p>
                      
                      <div className="space-y-2 border-l-2 border-cyan-500/20 pl-3">
                        <p>
                          <strong>1. Перечень обрабатываемых данных:</strong> Имя (ФИО), адрес электронной почты (email), контактный номер телефона в международном формате.
                        </p>
                        <p>
                          <strong>2. Цели обработки:</strong> Регистрация Пользователя в закрытом листе ожидания (Waitlist) для получения раннего доступа к бета-тестированию ИИ-платформы SLOTIS; организация обратной связи, проведение опросов и маркетинговых исследований для улучшения пользовательского опыта; информирование о новостях проекта, запуске новых функций и специальных предложениях.
                        </p>
                        <p>
                          <strong>3. Перечень действий с данными:</strong> Сбор, систематизация, накопление, хранение, уточнение (обновление, изменение), использование, обезличивание, блокирование, удаление и уничтожение персональных данных. Данные обрабатываются как с использованием средств автоматизации, так и без них.
                        </p>
                        <p>
                          <strong>4. Срок действия согласия:</strong> Настоящее согласие действует с момента отправки формы до момента его отзыва.
                        </p>
                        <p>
                          <strong>5. Отзыв согласия:</strong> Вы можете в любой момент отозвать свое согласие, направив письменный запрос Оператору по адресу электронной почты проекта: <span className="text-cyan-400 font-mono">support@slotis.ru</span>. Ваши данные будут гарантированно и безвозвратно удалены из базы данных в течение 10 рабочих дней.
                        </p>
                      </div>

                      <p className="text-neutral-400 text-[11px] bg-neutral-900/40 p-3.5 rounded-2xl border border-white/5 leading-normal">
                        Мы высоко ценим конфиденциальность и гарантируем, что ваши персональные данные никогда не будут переданы сторонним лицам, проданы или использованы для нежелательной рекламы (спама). Все собранные контакты надежно защищены современными методами шифрования.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-white">
                        By submitting your contact information on the SLOTIS website, you voluntarily and knowingly consent to the processing of your personal data by SLOTIS (the "Operator") under the following conditions:
                      </p>
                      
                      <div className="space-y-2 border-l-2 border-cyan-500/20 pl-3">
                        <p>
                          <strong>1. Scope of Data:</strong> Name, email address, and contact telephone number.
                        </p>
                        <p>
                          <strong>2. Purpose of Processing:</strong> Registering the user in the closed Waitlist for early access to the SLOTIS AI platform beta; facilitating feedback, product interviews, and surveys; and sending project updates, announcements, and promotional perks.
                        </p>
                        <p>
                          <strong>3. Operations:</strong> Collection, recording, organization, accumulation, storage, correction (updates/modifications), retrieval, usage, anonymization, blocking, deletion, and destruction.
                        </p>
                        <p>
                          <strong>4. Term:</strong> Active from the moment of form submission until the consent is explicitly revoked.
                        </p>
                        <p>
                          <strong>5. Revocation:</strong> You can revoke this consent at any time by sending an email request to <span className="text-cyan-400 font-mono">support@slotis.ru</span>. Your information will be permanently deleted from our servers within 10 business days.
                        </p>
                      </div>

                      <p className="text-neutral-400 text-[11px] bg-neutral-900/40 p-3.5 rounded-2xl border border-white/5 leading-normal">
                        We deeply care about your privacy. We guarantee your data is encrypted, securely stored, and will never be shared, sold, or distributed to any third parties.
                      </p>
                    </>
                  )
                ) : (
                  /* TAB 2: PRIVACY POLICY & PROTECTION */
                  language === 'ru' ? (
                    <>
                      <p className="font-semibold text-white">
                        ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ И РЕГЛАМЕНТ БЕЗОПАСНОСТИ ПЕРСОНАЛЬНЫХ ДАННЫХ
                      </p>
                      
                      <div className="space-y-3 border-l-2 border-violet-500/20 pl-3">
                        <p>
                          <strong>1. Общие положения:</strong> Настоящая Политика определяет порядок обработки и защиты информации о физических лицах, пользующихся услугами веб-ресурса SLOTIS, в соответствии с Федеральным законом РФ № 152-ФЗ «О персональных данных».
                        </p>
                        <p>
                          <strong>2. Строгая локализация баз данных в РФ:</strong> 
                          <span className="text-emerald-400 font-medium"> В соответствии с требованиями ч. 5 ст. 18 ФЗ-152</span>, запись, систематизация, накопление, хранение, уточнение (обновление, изменение), извлечение персональных данных граждан Российской Федерации осуществляются исключительно на базах данных, физически размещенных на защищенном сервере на территории Российской Федерации (г. Москва). Трансграничная передача данных не производится.
                        </p>
                        <p>
                          <strong>3. Криптографическая защита трафика:</strong> Все передаваемые между вашим браузером и сервером данные шифруются с использованием промышленного стандарта SSL/TLS (HTTPS). Перехват персональных данных в процессе передачи по общественным сетям технически исключен.
                        </p>
                        <p>
                          <strong>4. Сквозной аудит доступа администраторов:</strong> Доступ к контактной базе пользователей защищен двухфакторной аутентификацией с шифрованием сессионных токенов. Каждое действие администратора (вход, просмотр, скачивание CSV, очистка базы) автоматически регистрируется в защищенном журнале событий (Audit Log) с записью IP-адреса и точного времени совершения действия, что предотвращает несанкционированный доступ и утечки.
                        </p>
                        <p>
                          <strong>5. Права субъектов данных:</strong> Вы имеете право на доступ к своим данным, их блокирование, изменение, перенос или полное уничтожение. Контакт для связи с ответственным за обработку персональных данных: <span className="text-cyan-400 font-mono">support@slotis.ru</span>.
                        </p>
                      </div>

                      <p className="text-neutral-400 text-[11px] bg-neutral-900/40 p-3.5 rounded-2xl border border-white/5 leading-normal">
                        Регулярный аудит архитектуры и логирования гарантирует полное соответствие нашего продукта требованиям регуляторов (Роскомнадзор) и обеспечивает высший класс защиты вашей конфиденциальности.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-white">
                        PRIVACY POLICY AND DATA PROTECTION REGULATION
                      </p>
                      
                      <div className="space-y-3 border-l-2 border-violet-500/20 pl-3">
                        <p>
                          <strong>1. General Provisions:</strong> This Policy defines the terms of personal data processing and protection on the SLOTIS platform, adhering strictly to the Federal Law of the Russian Federation No. 152-FZ "On Personal Data".
                        </p>
                        <p>
                          <strong>2. Mandatory Database Localization inside RU:</strong> 
                          <span className="text-emerald-400 font-medium"> Under Article 18.5 of FZ-152</span>, the collection, accumulation, storage, correction, and processing of personal data of Russian Federation citizens are strictly handled on database servers physically located in the Russian Federation (Moscow). No cross-border transfers occur.
                        </p>
                        <p>
                          <strong>3. Cryptographic Transit Protection:</strong> All communications between the browser and our servers are encrypted using high-grade SSL/TLS protocols (HTTPS) to prevent interception.
                        </p>
                        <p>
                          <strong>4. Strict Administrator Access Auditing:</strong> Access to the database is securely tokenized. Every administrator action (authorization, viewing data, CSV export, or clearing) is logged inside an immutable Audit Log containing exact timestamps and IP addresses, neutralizing leakage risks.
                        </p>
                        <p>
                          <strong>5. Data Subject Rights:</strong> You retain the right to query, edit, block, or completely delete your records at any time. Contact our data protection officer at <span className="text-cyan-400 font-mono">support@slotis.ru</span>.
                        </p>
                      </div>

                      <p className="text-neutral-400 text-[11px] bg-neutral-900/40 p-3.5 rounded-2xl border border-white/5 leading-normal">
                        Our strict architectural design and integrated live auditing guarantee total regulatory alignment and secure user privacy at all times.
                      </p>
                    </>
                  )
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 border-t border-white/5 pt-4 mt-4 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowConsentModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-xs sm:text-sm font-bold text-neutral-300 transition-colors cursor-pointer border border-neutral-800"
                >
                  {language === 'ru' ? 'Закрыть' : 'Close'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConsentAccepted(true);
                    setShowConsentModal(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-xs sm:text-sm font-bold text-white transition-all cursor-pointer shadow-lg shadow-violet-500/10"
                >
                  {language === 'ru' ? 'Принять и продолжить' : 'Accept and Continue'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Admin Panel Modal: Excel/Contact Database */}
      <AnimatePresence>
        {showAdminPanel && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            {/* Backdrop with smooth blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAdminPanel(false)}
              className="absolute inset-0 bg-[#020205]/75 backdrop-blur-xl cursor-pointer"
            />

            {/* Modal Body with Premium Glass-morphism */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className={`relative w-full border border-white/10 rounded-3xl p-6 sm:p-8 overflow-hidden text-left z-10 flex flex-col max-h-[90vh] transition-all duration-500 ${
                !adminToken 
                  ? 'max-w-md bg-neutral-900/40 backdrop-blur-2xl shadow-[0_0_50px_rgba(139,92,246,0.15)]' 
                  : 'max-w-5xl bg-neutral-950/30 backdrop-blur-3xl shadow-[0_0_80px_rgba(139,92,246,0.2)]'
              }`}
            >
              {/* Premium Ambient Light Glows */}
              <div className="absolute -top-40 -right-40 w-80 h-80 bg-violet-600/10 rounded-full blur-[120px] pointer-events-none select-none" />
              <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none select-none" />

              {!adminToken ? (
                <AdminAuth
                  onSuccess={(token) => {
                    setAdminToken(token);
                    sessionStorage.setItem('slotis_admin_token', token);
                    fetchAdminUsers(token);
                  }}
                  onClose={() => setShowAdminPanel(false)}
                  language={language}
                />
              ) : (
                /* AUTHENTICATED PANEL */
                <>
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                        <Database className="w-5 h-5 text-violet-400" />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-display font-black text-white leading-none">
                          {language === 'ru' ? 'База контактов Slotis (Excel)' : 'Slotis Waitlist Database (Excel)'}
                        </h3>
                        <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-mono mt-1">
                          {language === 'ru' ? 'Защищенная база данных контактов' : 'Secure client database'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {/* Download button */}
                      <button
                        onClick={() => {
                          const link = document.createElement("a");
                          link.setAttribute("href", `/api/export-xlsx?token=${adminToken}`);
                          link.setAttribute("download", "slotis_waitlist.xlsx");
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500 text-xs font-bold text-white transition-all cursor-pointer shadow-lg shadow-cyan-500/10"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {language === 'ru' ? 'Скачать Excel (XLSX)' : 'Export Excel (XLSX)'}
                      </button>

                  {/* Log Out button */}
                  <button
                    onClick={handleAdminLogout}
                    className="w-9 h-9 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/20 hover:border-orange-500/40 text-orange-400 flex items-center justify-center transition-all cursor-pointer"
                    title={language === 'ru' ? 'Выйти' : 'Log out'}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>

                  {/* Close button */}
                  <button
                    onClick={() => setShowAdminPanel(false)}
                    className="w-9 h-9 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 text-neutral-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tabs Selector */}
              <div className="flex items-center gap-1.5 p-1 bg-white/[0.03] border border-white/5 rounded-2xl mb-4 w-fit">
                <button
                  onClick={() => setActiveTab('users')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'users'
                      ? 'bg-gradient-to-r from-violet-600/20 to-cyan-600/20 border border-violet-500/30 text-white shadow-lg shadow-violet-500/5'
                      : 'border border-transparent text-neutral-400 hover:text-white hover:bg-white/[0.02]'
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  {language === 'ru' ? 'База контактов' : 'Contacts Database'}
                </button>
                <button
                  onClick={() => setActiveTab('audit')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'audit'
                      ? 'bg-gradient-to-r from-violet-600/20 to-cyan-600/20 border border-violet-500/30 text-white shadow-lg shadow-violet-500/5'
                      : 'border border-transparent text-neutral-400 hover:text-white hover:bg-white/[0.02]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {language === 'ru' ? 'Журнал аудита' : 'Audit Log'}
                </button>
              </div>

              {activeTab === 'users' ? (
                /* Table Container */
                <div className="flex-1 overflow-auto rounded-2xl border border-white/10 bg-white/[0.01] backdrop-blur-md custom-scrollbar shadow-inner shadow-black/40">
                  <table className="w-full text-left text-xs text-neutral-300 border-collapse cursor-default">
                    <thead className="sticky top-0 bg-neutral-950/80 backdrop-blur-md border-b border-white/10 text-neutral-400 uppercase tracking-wider text-[10px] font-mono z-20">
                      <tr>
                        <th className="px-4 py-3.5 font-bold">#</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'Имя' : 'Name'}</th>
                        <th className="px-4 py-3.5 font-bold">Email</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'Телефон' : 'Phone'}</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'Страна' : 'Country'}</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'Реф. Код' : 'Code'}</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'Кто пригласил' : 'Referred By'}</th>
                        <th className="px-4 py-3.5 font-bold text-cyan-400">{language === 'ru' ? 'Приглашенные коллеги' : 'Invited Colleagues'}</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'Дата регистрации' : 'Registration Date'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                      {dbUsers.map((user, index) => (
                        <tr key={index} className="hover:bg-white/[0.02] transition-colors">
                          <td className="px-4 py-3.5 font-mono text-neutral-500">{index + 1}</td>
                          <td className="px-4 py-3.5 font-bold text-white max-w-[150px] truncate">{user.name}</td>
                          <td className="px-4 py-3.5 font-mono text-neutral-400 max-w-[180px] truncate select-all">{user.email}</td>
                          <td className="px-4 py-3.5 font-mono text-neutral-400 select-all">{user.phone}</td>
                          <td className="px-4 py-3.5 text-neutral-300 font-medium">{user.country || 'Россия'}</td>
                          <td className="px-4 py-3.5 font-mono text-pink-400 font-semibold">{user.referralCode}</td>
                          <td className="px-4 py-3.5 font-mono text-neutral-500">
                            {user.referredBy ? (
                              <span className="bg-neutral-900 border border-white/5 px-2 py-0.5 rounded text-[11px] text-neutral-400">
                                {user.referredBy}
                              </span>
                            ) : (
                              <span className="text-neutral-600">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            {user.invitedNames && user.invitedNames.length > 0 ? (
                              <div className="flex flex-wrap gap-1 max-w-[250px]">
                                {user.invitedNames.map((invitedName, refIdx) => (
                                  <span key={refIdx} className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1">
                                    <span className="w-1 h-1 bg-cyan-400 rounded-full animate-pulse" />
                                    {invitedName}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-neutral-600 font-mono text-[11px]">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[11px] text-neutral-500">
                            {new Date(user.dateAdded).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}
                            <span className="text-neutral-700 ml-1.5">
                              {new Date(user.dateAdded).toLocaleTimeString(language === 'ru' ? 'ru-RU' : 'en-US', {hour: '2-digit', minute: '2-digit'})}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* Audit Log Table Container */
                <div className="flex-1 overflow-auto rounded-2xl border border-white/10 bg-white/[0.01] backdrop-blur-md custom-scrollbar shadow-inner shadow-black/40">
                  <table className="w-full text-left text-xs text-neutral-300 border-collapse cursor-default">
                    <thead className="sticky top-0 bg-neutral-950/80 backdrop-blur-md border-b border-white/10 text-neutral-400 uppercase tracking-wider text-[10px] font-mono z-20">
                      <tr>
                        <th className="px-4 py-3.5 font-bold">#</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'Время' : 'Timestamp'}</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'Пользователь' : 'User'}</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'Действие' : 'Action'}</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'Детали' : 'Details'}</th>
                        <th className="px-4 py-3.5 font-bold">{language === 'ru' ? 'IP-адрес' : 'IP Address'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                      {auditLogs.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-12 text-center text-neutral-500 font-mono">
                            {language === 'ru' ? 'История действий пуста' : 'No audit entries found'}
                          </td>
                        </tr>
                      ) : (
                        auditLogs.map((log, index) => (
                          <tr key={log.id || index} className="hover:bg-white/[0.02] transition-colors">
                            <td className="px-4 py-3.5 font-mono text-neutral-500">{index + 1}</td>
                            <td className="px-4 py-3.5 font-mono text-neutral-400">
                              {new Date(log.timestamp).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}
                              <span className="text-neutral-600 ml-1.5">
                                {new Date(log.timestamp).toLocaleTimeString(language === 'ru' ? 'ru-RU' : 'en-US')}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 font-mono text-violet-400 font-bold">{log.username}</td>
                            <td className="px-4 py-3.5">{getActionBadge(log.action)}</td>
                            <td className="px-4 py-3.5 text-neutral-300 font-sans max-w-[280px] truncate" title={log.details}>
                              {log.details}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-neutral-400 select-all">{log.ip}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Footer details */}
              <div className="mt-4 pt-3 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-neutral-500 font-sans">
                <p>
                  {language === 'ru' 
                    ? activeTab === 'users'
                      ? `Всего записей в базе: ${dbUsers.length}. Все сессии защищены сквозной авторизацией.`
                      : `Всего записей аудита: ${auditLogs.length}. Сквозное логирование активно.`
                    : activeTab === 'users'
                      ? `Total database records: ${dbUsers.length}. All active sessions are securely authorized.`
                      : `Total audit records: ${auditLogs.length}. Live security auditing is active.`}
                </p>
                <p className="font-mono text-[10px] text-neutral-600">
                  SLOTIS AUDIT ENGINE v1.0 (SECURE)
                </p>
              </div>
            </>
          )}
        </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
