import React, { useState, useMemo } from 'react';
import { UserIntake } from '../data/sampleData';
import { ALL_LANGUAGES, Translations } from '../utils/translations';
import { getSectionText } from '../utils/uiSectionTranslations';
import { getSubscriptionUiText } from '../utils/subscriptionData';
import { AuthUser } from '../types/auth';
import {
  Stethoscope,
  Baby,
  Pill,
  UserPlus,
  Truck,
  Building2,
  MessageSquareHeart,
  UserCheck,
  AlertCircle,
  Eye,
  Heart,
  Globe,
  Check,
  Search,
  Sparkles,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  BadgePercent,
  ShoppingBag,
  LogOut,
  ShieldCheck,
  Film,
  BellRing,
  Lock,
} from 'lucide-react';

export type ActiveTab =
  | 'doctors'
  | 'subscriptions'
  | 'child'
  | 'elderly'
  | 'medicines'
  | 'expiryReminder'
  | 'orders'
  | 'leadership'
  | 'feedback'
  | 'stressGame'
  | 'doctorPortal';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  intake: UserIntake;
  onOpenIntake: () => void;
  isLargeText: boolean;
  setIsLargeText: (val: boolean | ((prev: boolean) => boolean)) => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  currentLanguage: string;
  setCurrentLanguage: (lang: string) => void;
  t: Translations;
  isWelcomeMuted?: boolean;
  isWelcomeChimeActive?: boolean;
  onReplayWelcome?: () => void;
  onToggleWelcomeMute?: () => void;
  onOpenHeartModal?: () => void;
  // Bag & Wishlist quick actions under language & near profile
  bagCount: number;
  bagTotalAmount: number;
  wishlistCount: number;
  onOpenBag: () => void;
  onOpenWishlist: () => void;
  onOpenTour?: () => void;
  missedReminderCount?: number;
  activeReminderCount?: number;
  privacyShieldActive?: boolean;
  onOpenPrivacyReminders?: () => void;
  // Separate Patient vs Doctor Auth
  authUser: AuthUser;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  intake,
  onOpenIntake,
  isLargeText,
  setIsLargeText,
  isDarkMode,
  setIsDarkMode,
  currentLanguage,
  setCurrentLanguage,
  t,
  isWelcomeMuted = false,
  isWelcomeChimeActive = false,
  onReplayWelcome,
  onToggleWelcomeMute,
  onOpenHeartModal,
  bagCount,
  bagTotalAmount,
  wishlistCount,
  onOpenBag,
  onOpenWishlist,
  onOpenTour,
  missedReminderCount = 0,
  activeReminderCount = 0,
  privacyShieldActive = false,
  onOpenPrivacyReminders,
  authUser,
  onLogout,
}) => {
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [langSearch, setLangSearch] = useState('');
  const hasIntake = intake.age !== undefined && intake.weight !== undefined;
  const st = getSectionText(currentLanguage);
  const subUi = getSubscriptionUiText(currentLanguage);

  const isDoctor = authUser.role === 'doctor';
  const activeLangObj = ALL_LANGUAGES.find(l => l.code === currentLanguage) || ALL_LANGUAGES[0];

  const filteredLanguages = useMemo(() => {
    if (!langSearch.trim()) return ALL_LANGUAGES;
    const q = langSearch.toLowerCase();
    return ALL_LANGUAGES.filter(
      l =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.stateOrRegion.toLowerCase().includes(q) ||
        l.group.toLowerCase().includes(q)
    );
  }, [langSearch]);

  // Patient nav excludes doctorPortal completely; Doctor nav focuses on Doctor Portal & Backend
  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = isDoctor
    ? [
        { id: 'doctorPortal', label: 'Doctor Portal & Backend', icon: <Stethoscope className="w-4 h-4 shrink-0" /> },
      ]
    : [
        { id: 'doctors', label: t.navDoctors, icon: <Stethoscope className="w-4 h-4 shrink-0" /> },
        { id: 'subscriptions', label: subUi.navLabel, icon: <BadgePercent className="w-4 h-4 shrink-0" /> },
        { id: 'child', label: t.navChildCare, icon: <Baby className="w-4 h-4 shrink-0" /> },
        { id: 'elderly', label: t.elderlySubTab, icon: <UserPlus className="w-4 h-4 shrink-0" /> },
        { id: 'medicines', label: t.navMedicines, icon: <Pill className="w-4 h-4 shrink-0" /> },
        { id: 'orders', label: t.ordersSubTab, icon: <Truck className="w-4 h-4 shrink-0" /> },
        { id: 'leadership', label: t.leadershipSubTab, icon: <Building2 className="w-4 h-4 shrink-0" /> },
        { id: 'stressGame', label: 'Wellness Arcade', icon: <Sparkles className="w-4 h-4 shrink-0" /> },
        { id: 'feedback', label: t.feedbackSubTab, icon: <MessageSquareHeart className="w-4 h-4 shrink-0" /> },
      ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#fbf8f3]/95 dark:bg-[#0e1222]/95 backdrop-blur-md border-b border-[#e2d5c0] dark:border-[#273154] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Top brand & session toolbar */}
          <div className="py-3 flex flex-col lg:flex-row lg:items-start justify-between gap-3">
            {/* Logo & Interactive Heart Wellness Emblem + Brand Home Link */}
            <div className="flex items-center justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  data-testid="header-heart-btn"
                  onClick={() => (onOpenHeartModal ? onOpenHeartModal() : setActiveTab(isDoctor ? 'doctorPortal' : 'doctors'))}
                  aria-label="Open Aarogya Heart, BMI and Wellness Check"
                  title="Play Aarogya Bharat & Open Heart, BMI & Wellness Center"
                  className="w-10 h-10 rounded-xl bg-linear-to-tr from-[#8a4626] to-[#26336b] text-[#fbf8f3] flex items-center justify-center shadow-md hover:scale-105 hover:ring-2 hover:ring-[#8a4626]/40 transition-all cursor-pointer focus:outline-hidden shrink-0"
                >
                  <Heart className="w-5 h-5 fill-white" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab(isDoctor ? 'doctorPortal' : 'doctors')}
                  className="text-left group focus:outline-hidden"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-xl tracking-tight text-[#251b14] dark:text-[#f5efe6] group-hover:text-[#26336b] dark:group-hover:text-indigo-300 transition-colors">
                      Aarogya<span className="text-[#26336b] dark:text-indigo-300">Bharat</span>
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#f4ebd9] dark:bg-[#1a223b] text-[#8a4626] dark:text-amber-300 uppercase tracking-wider border border-[#e2d5c0] dark:border-[#323f6b]">
                      {isDoctor ? 'Doctor Portal' : 'Udaipur'}
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-[#6b5344] dark:text-slate-400 font-display italic tracking-normal line-clamp-1">
                    {t.verse}
                  </p>
                </button>
              </div>
            </div>

            {/* Right Toolbar: Language Switcher on top, Bag & Wishlist right under Language & near Profile */}
            <div className="flex flex-col items-start lg:items-end gap-2 w-full lg:w-auto">
              {/* Row 1: Language Switcher + Accessibility + Theme + Welcome Music */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {/* Direct Instant Language Switcher */}
                <div className="inline-flex flex-wrap items-center rounded-xl p-0.5 bg-[#f4ebd9] dark:bg-[#161c33] border border-[#dcccb3] dark:border-[#2c385f] text-[11px] sm:text-xs font-semibold shadow-xs">
                  <button
                    type="button"
                    onClick={() => setCurrentLanguage('en')}
                    className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                      currentLanguage === 'en'
                        ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                        : 'text-[#5a4638] dark:text-slate-300 hover:text-[#251b14] dark:hover:text-white'
                    }`}
                    title="Switch to English"
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentLanguage('hi')}
                    className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                      currentLanguage === 'hi'
                        ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                        : 'text-[#5a4638] dark:text-slate-300 hover:text-[#251b14] dark:hover:text-white'
                    }`}
                    title="हिन्दी में बदलें"
                  >
                    हिन्दी
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentLanguage('sa')}
                    className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                      currentLanguage === 'sa'
                        ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                        : 'text-[#5a4638] dark:text-slate-300 hover:text-[#251b14] dark:hover:text-white'
                    }`}
                    title="संस्कृतम् भाषायां परिवर्तयतु"
                  >
                    संस्कृतम्
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentLanguage('ur')}
                    className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                      currentLanguage === 'ur'
                        ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                        : 'text-[#5a4638] dark:text-slate-300 hover:text-[#251b14] dark:hover:text-white'
                    }`}
                    title="اردو میں تبدیل کریں"
                  >
                    اردو
                  </button>
                  <button
                    type="button"
                    data-testid="more-languages-btn"
                    onClick={() => setIsLangModalOpen(true)}
                    className={`px-2 py-1 rounded-lg transition flex items-center gap-1 whitespace-nowrap ${
                      !['en', 'hi', 'sa', 'ur'].includes(currentLanguage)
                        ? 'bg-[#26336b] text-[#fbf8f3] font-bold'
                        : 'text-[#8a4626] dark:text-amber-300 hover:text-[#26336b] dark:hover:text-white'
                    }`}
                    title="More regional languages and dialects"
                  >
                    <Globe className="w-3 h-3 shrink-0" />
                    <span>{!['en', 'hi', 'sa', 'ur'].includes(currentLanguage) ? activeLangObj.nativeName : `${st.moreLabel} ▼`}</span>
                  </button>
                </div>

                {/* Text Size Scaler (+20%) */}
                <button
                  type="button"
                  onClick={() => setIsLargeText(prev => !prev)}
                  aria-label="Toggle larger text for accessibility"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition whitespace-nowrap shrink-0 ${
                    isLargeText
                      ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-400 dark:border-amber-700 text-amber-950 dark:text-amber-200 font-bold ring-2 ring-amber-400/30'
                      : 'bg-[#fffdf9] dark:bg-[#161c33] border-[#dcccb3] dark:border-[#2c385f] text-[#5a4638] dark:text-slate-300 hover:bg-[#f4ebd9]'
                  }`}
                  title="Scale all text by +20% for elderly and accessibility"
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">{t.textSize}</span>
                  <span>{isLargeText ? t.textSizeLarge : t.textSizeStandard}</span>
                </button>

                {/* Dark / Light Theme Toggle Button */}
                <button
                  type="button"
                  onClick={() => setIsDarkMode(prev => !prev)}
                  aria-label="Toggle light or dark theme"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition shadow-xs whitespace-nowrap shrink-0 ${
                    isDarkMode
                      ? 'bg-[#161c33] border-[#2c385f] text-amber-300 hover:bg-[#1e2645]'
                      : 'bg-[#f6ead6] border-[#d8b88a] text-[#8a4626] hover:bg-[#efe0c6]'
                  }`}
                  title={isDarkMode ? st.lightModeLabel : st.darkModeLabel}
                >
                  {isDarkMode ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                      <span>{st.lightModeLabel}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[#8a4626] shrink-0" />
                      <span>{st.darkModeLabel}</span>
                    </>
                  )}
                </button>

                {/* Aarogya Bharat Welcome Chime Control */}
                {onReplayWelcome && (
                  <div className="inline-flex items-center rounded-xl border border-[#dcccb3] dark:border-[#2c385f] bg-[#f4ebd9] dark:bg-[#161c33] shadow-xs overflow-hidden shrink-0">
                    <button
                      type="button"
                      data-testid="welcome-jingle-btn"
                      onClick={onReplayWelcome}
                      title="Play Aarogya Bharat welcome music"
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                        isWelcomeChimeActive
                          ? 'bg-[#26336b] text-[#fbf8f3]'
                          : 'text-[#26336b] dark:text-indigo-200 hover:bg-[#e8dac2] dark:hover:bg-[#1e2645]'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden xl:inline">Aarogya Bharat</span>
                    </button>
                    {onToggleWelcomeMute && (
                      <button
                        type="button"
                        data-testid="welcome-jingle-mute-btn"
                        onClick={onToggleWelcomeMute}
                        aria-label={isWelcomeMuted ? 'Unmute welcome music' : 'Mute welcome music'}
                        title={isWelcomeMuted ? 'Unmute welcome music' : 'Mute welcome music'}
                        className="px-2 py-1.5 text-[#8a4626] dark:text-amber-300 hover:bg-[#e8dac2] dark:hover:bg-[#1e2645] border-l border-[#dcccb3] dark:border-[#2c385f]"
                      >
                        {isWelcomeMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Row 2 (Under Language & Near Profile): Bag, Wishlist, Session Profile, and Role Account Switcher */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {!isDoctor && (
                  <>
                    {/* Wishlist Quick Button */}
                    <button
                      type="button"
                      data-testid="header-wishlist-btn"
                      onClick={onOpenWishlist}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#dcccb3] dark:border-[#2c385f] bg-[#fffdf9] dark:bg-[#161c33] text-[#251b14] dark:text-slate-200 hover:border-rose-400 hover:bg-rose-50/60 dark:hover:bg-rose-950/30 transition shadow-xs whitespace-nowrap shrink-0"
                      title="Open Saved Medicine Wishlist"
                    >
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" />
                      <span>Wishlist</span>
                      <span className="tabular-nums font-mono font-bold text-[#8a4626] dark:text-amber-300">
                        ({wishlistCount})
                      </span>
                    </button>

                    {/* Medicine Bag Quick Button */}
                    <button
                      type="button"
                      data-testid="header-bag-btn"
                      onClick={onOpenBag}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition shadow-xs whitespace-nowrap shrink-0 ${
                        bagCount > 0
                          ? 'bg-[#8a4626] border-[#8a4626] text-white hover:bg-[#72381d]'
                          : 'bg-[#fffdf9] dark:bg-[#161c33] border-[#dcccb3] dark:border-[#2c385f] text-[#251b14] dark:text-slate-200 hover:border-[#26336b]'
                      }`}
                      title="Open Medicine Bag & Checkout"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                      <span>Bag</span>
                      <span className="tabular-nums font-mono font-bold">
                        ({bagCount}{bagCount > 0 ? ` · ₹${bagTotalAmount}` : ''})
                      </span>
                    </button>

                    {/* App Video & Text Tour Button */}
                    {onOpenTour && (
                      <button
                        type="button"
                        data-testid="header-app-tour-btn"
                        onClick={onOpenTour}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold border border-amber-400 bg-amber-300 hover:bg-amber-200 text-[#221912] transition shadow-xs whitespace-nowrap shrink-0"
                        title="Watch the interactive Video Tour or read the Text Tour of AarogyaBharat"
                      >
                        <Film className="w-3.5 h-3.5 shrink-0 text-[#8a4626]" />
                        <span>Watch Video Tour</span>
                      </button>
                    )}

                    {/* Privacy & Care Reminders Quick Button */}
                    {onOpenPrivacyReminders && (
                      <button
                        type="button"
                        data-testid="header-privacy-reminders-btn"
                        onClick={onOpenPrivacyReminders}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition shadow-xs whitespace-nowrap shrink-0 ${
                          missedReminderCount > 0
                            ? 'bg-rose-600 border-rose-600 text-white hover:bg-rose-700'
                            : 'bg-[#fffdf9] dark:bg-[#161c33] border-[#dcccb3] dark:border-[#2c385f] text-[#251b14] dark:text-slate-200 hover:border-[#26336b]'
                        }`}
                        title="Medical Privacy Controls, Pregnancy Care & Missed Appointment Reminders"
                      >
                        {privacyShieldActive ? (
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <BellRing className={`w-3.5 h-3.5 shrink-0 ${missedReminderCount > 0 ? 'text-amber-200' : 'text-[#8a4626] dark:text-amber-300'}`} />
                        )}
                        <span>Privacy &amp; Reminders</span>
                        {missedReminderCount > 0 ? (
                          <span className="px-1.5 py-0.2 rounded-full bg-white text-rose-700 font-mono font-extrabold text-[10px]">
                            {missedReminderCount} Missed
                          </span>
                        ) : activeReminderCount > 0 ? (
                          <span className="tabular-nums font-mono font-bold opacity-85">
                            ({activeReminderCount})
                          </span>
                        ) : null}
                      </button>
                    )}

                    {/* Session Intake Profile Badge */}
                    <button
                      type="button"
                      data-testid="header-profile-btn"
                      onClick={onOpenIntake}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition shadow-xs whitespace-nowrap shrink-0 ${
                        hasIntake
                          ? 'bg-[#edf0fb] dark:bg-[#18203c] border-[#bcc6ef] dark:border-[#323f6b] text-[#26336b] dark:text-indigo-200 hover:bg-[#e2e7f9]'
                          : 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 hover:bg-rose-100'
                      }`}
                      title="Health Intake Form is required before dosage calculation"
                    >
                      {hasIntake ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300 shrink-0" />
                          <span>{privacyShieldActive ? 'Private Profile' : t.intakeProfile}</span>
                          <span className="tabular-nums font-mono">
                            {privacyShieldActive ? 'Protected' : `${intake.age}y, ${intake.weight}kg`}
                          </span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                          <span>{t.setProfile}</span>
                        </>
                      )}
                    </button>
                  </>
                )}

                {/* Active Account Role Indicator + Logout / Switch Login */}
                <div className="inline-flex items-center rounded-xl border border-[#dcccb3] dark:border-[#2c385f] bg-[#f4ebd9] dark:bg-[#161c33] shadow-xs overflow-hidden shrink-0">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-[#251b14] dark:text-slate-200 whitespace-nowrap">
                    <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${isDoctor ? 'text-[#8a4626] dark:text-amber-300' : 'text-[#26336b] dark:text-indigo-300'}`} />
                    <span>{authUser.name}</span>
                    <span className="text-[10px] font-mono uppercase text-[#6b5344] dark:text-slate-400">
                      · {isDoctor ? 'Doctor' : 'Patient'}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="header-logout-btn"
                    onClick={onLogout}
                    title="Sign out or switch between Patient and Doctor login"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#8a4626] dark:text-amber-300 hover:bg-[#e8dac2] dark:hover:bg-[#1e2645] border-l border-[#dcccb3] dark:border-[#2c385f] whitespace-nowrap"
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                    <span>Switch / Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Separated Top-Level Navigation Tabs */}
          <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto py-2 scrollbar-none border-t border-[#ebe0cd] dark:border-[#212a4a]">
            {navItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition shrink-0 ${
                    isActive
                      ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                      : 'text-[#5a4638] dark:text-slate-300 hover:text-[#251b14] dark:hover:text-white hover:bg-[#f4ebd9] dark:hover:bg-[#161c33]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Comprehensive Multi-Language & Multi-Dialect Selection Modal */}
      {isLangModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-2xl rounded-3xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 space-y-4 my-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#e5d8c3] dark:border-[#273154]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-300 flex items-center justify-center">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-[#251b14] dark:text-[#f5efe6]">
                    {t.selectLanguage}
                  </h3>
                  <p className="text-xs text-[#6b5344] dark:text-slate-400 font-light">
                    {st.langModalSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLangModalOpen(false)}
                className="text-[#6b5344] hover:text-[#251b14] dark:hover:text-white text-sm px-2.5 py-1 rounded-lg hover:bg-[#f4ebd9] dark:hover:bg-[#1e2647]"
              >
                ✕
              </button>
            </div>

            {/* Language Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#8a4626] absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder={t.searchLanguage}
                value={langSearch}
                onChange={e => setLangSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#0e1222] text-[#251b14] dark:text-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
              />
            </div>

            {/* Quick Popular Pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[#6b5344] text-[11px] font-medium mr-1">{st.mainLanguagesLabel}</span>
              {[
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिन्दी (Hindi)' },
                { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
                { code: 'mr', label: 'मराठी (Marathi)' },
                { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
                { code: 'bn', label: 'বাংলা (Bengali)' },
                { code: 'ta', label: 'தமிழ் (Tamil)' },
                { code: 'sa', label: 'संस्कृतम् (Sanskrit)' },
                { code: 'mew', label: 'मेवाड़ी (Mewari)' },
              ].map(qp => (
                <button
                  type="button"
                  key={qp.code}
                  onClick={() => {
                    setCurrentLanguage(qp.code);
                    setIsLangModalOpen(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition ${
                    currentLanguage === qp.code
                      ? 'bg-[#26336b] text-[#fbf8f3] border-[#26336b]'
                      : 'bg-[#fffdf9] dark:bg-[#181f36] border-[#dcccb3] dark:border-[#2c385f] text-[#5a4638] dark:text-slate-300 hover:border-[#8a4626]'
                  }`}
                >
                  {qp.label}
                </button>
              ))}
            </div>

            {/* Scrollable Language Grid grouped by region */}
            <div className="max-h-80 overflow-y-auto pr-1 space-y-4">
              {['Classical & National', 'North & Central India', 'Western India', 'Southern India', 'Eastern & NE India', 'Rajasthan Dialects'].map(groupName => {
                const groupLangs = filteredLanguages.filter(l => l.group === groupName);
                if (groupLangs.length === 0) return null;

                return (
                  <div key={groupName} className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#8a4626] dark:text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3" />
                      <span>{groupName}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {groupLangs.map(lang => {
                        const isSelected = currentLanguage === lang.code;
                        return (
                          <button
                            type="button"
                            key={lang.code}
                            data-testid={`lang-option-${lang.code}`}
                            onClick={() => {
                              setCurrentLanguage(lang.code);
                              setIsLangModalOpen(false);
                            }}
                            className={`p-3 rounded-xl border text-left transition flex items-center justify-between ${
                              isSelected
                                ? 'border-[#26336b] bg-[#edf0fb] dark:bg-[#1e2647] font-bold text-[#26336b] dark:text-indigo-200 shadow-xs'
                                : 'border-[#e2d5c0] dark:border-[#273154] hover:border-[#8a4626] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-slate-200'
                            }`}
                          >
                            <div>
                              <div className="text-sm font-bold flex items-center gap-1.5">
                                <span>{lang.nativeName}</span>
                                <span className="text-[11px] font-normal text-[#6b5344] dark:text-slate-400">({lang.name})</span>
                              </div>
                              <div className="text-[10px] text-[#6b5344] dark:text-slate-400 font-light truncate max-w-[200px]">
                                {lang.stateOrRegion}
                              </div>
                            </div>
                            {isSelected && <Check className="w-4 h-4 text-[#26336b] dark:text-indigo-300 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#e5d8c3] dark:border-[#273154] flex justify-between items-center text-xs text-[#6b5344] dark:text-slate-400">
              <span>{filteredLanguages.length} {st.languagesAvailableSuffix}</span>
              <button
                type="button"
                onClick={() => setIsLangModalOpen(false)}
                className="px-5 py-2 bg-[#26336b] hover:bg-[#1d2754] text-[#fbf8f3] rounded-xl text-xs font-semibold shadow-xs"
              >
                {st.doneBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
