import React, { useState, useEffect, lazy, Suspense, useCallback } from 'react';
import { Medicine, MedicineOrder, SAMPLE_ORDERS, UserIntake } from './data/sampleData';
import { Header, ActiveTab } from './components/Header';
import { getTranslations } from './utils/translations';
import { EmergencyBanner } from './components/EmergencyBanner';
import { IntakeModal } from './components/IntakeModal';
import { DoctorConsultation } from './components/DoctorConsultation';
import { FloatingHealthAssistant } from './components/FloatingHealthAssistant';
import { MedicineOrderModal } from './components/MedicineOrderModal';
import { PortalLoginView } from './components/PortalLoginView';
import { PlatformTourModal } from './components/PlatformTourModal';
import { PrivacyAndRemindersModal } from './components/PrivacyAndRemindersModal';
import { ActiveSubscription, getSubscriptionUiText } from './utils/subscriptionData';
import { getSectionText } from './utils/uiSectionTranslations';
import { CartItem, calculateCartTotals } from './utils/medicineOrderUtils';
import { AuthUser } from './types/auth';
import {
  PrivacySettings,
  CareReminder,
  VisitMode,
  STORAGE_CARE_REMINDERS_KEY,
  STORAGE_EXPIRY_REMINDERS_KEY,
  loadPrivacySettings,
  savePrivacySettings,
  getInitialCareReminders,
  syncPregnancyReminders,
  getReminderSummaryCounts,
  getOffsetDateIso,
  notifyExpiryRemindersUpdated,
} from './utils/privacyAndReminders';
import {
  isWelcomeJingleMuted,
  setWelcomeJingleMuted,
  setupMobileWelcomeAutoplay,
  playAarogyaBharatWelcome,
} from './utils/welcomeJingle';
import { Heart, PhoneCall, HeartHandshake } from 'lucide-react';

// Lazy-loaded feature portals so initial load and tab switching stay ultra-fast
const ChildCareSection = lazy(() =>
  import('./components/ChildCareSection').then(m => ({ default: m.ChildCareSection }))
);
const ElderlyCareSection = lazy(() =>
  import('./components/ElderlyCareSection').then(m => ({ default: m.ElderlyCareSection }))
);
const MedicinesSection = lazy(() =>
  import('./components/MedicinesSection').then(m => ({ default: m.MedicinesSection }))
);
const DeliveryTracker = lazy(() =>
  import('./components/DeliveryTracker').then(m => ({ default: m.DeliveryTracker }))
);
const LeadershipPortal = lazy(() =>
  import('./components/LeadershipPortal').then(m => ({ default: m.LeadershipPortal }))
);
const FeedbackSection = lazy(() =>
  import('./components/FeedbackSection').then(m => ({ default: m.FeedbackSection }))
);
const DoctorPortalAndBackendGuide = lazy(() =>
  import('./components/DoctorPortalAndBackendGuide').then(m => ({ default: m.DoctorPortalAndBackendGuide }))
);
const StressReliefGamePortal = lazy(() =>
  import('./components/StressReliefGamePortal').then(m => ({ default: m.StressReliefGamePortal }))
);
const SubscriptionsSection = lazy(() =>
  import('./components/SubscriptionsSection').then(m => ({ default: m.SubscriptionsSection }))
);
const HeartWellnessModal = lazy(() =>
  import('./components/HeartWellnessModal').then(m => ({ default: m.HeartWellnessModal }))
);
const ExpiryDateReminderSection = lazy(() =>
  import('./components/ExpiryDateReminderSection').then(m => ({ default: m.ExpiryDateReminderSection }))
);

const STORAGE_CART_KEY = 'aarogya_cart_v1';
const STORAGE_WISHLIST_KEY = 'aarogya_medicine_wishlist_v1';

const TAB_LABELS: Record<ActiveTab, string> = {
  doctors: 'Doctor Consultation',
  subscriptions: 'Health Subscriptions',
  child: 'Child Care & Pediatrics',
  elderly: 'Elderly Care',
  medicines: 'Medicines & Safety',
  expiryReminder: 'Expiry Date Reminder',
  orders: 'Orders & Home Remedies',
  leadership: 'Leadership',
  feedback: 'Feedback',
  stressGame: 'Wellness Arcade (Games & Yoga)',
  doctorPortal: 'Doctor Portal',
};

function SectionLoader() {
  return (
    <div className="p-8 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] animate-pulse space-y-3">
      <div className="h-5 w-48 rounded bg-[#f4ebd9] dark:bg-[#181f36]" />
      <div className="h-4 w-full max-w-xl rounded bg-[#f4ebd9] dark:bg-[#181f36]" />
      <div className="h-32 w-full rounded-xl bg-[#f4ebd9]/70 dark:bg-[#181f36]" />
    </div>
  );
}

export default function App() {
  // Auth state held strictly in React memory (Bearer token never saved to localStorage)
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string>('');

  const [activeTab, setActiveTab] = useState<ActiveTab>('doctors');
  const [medicinesSubTab, setMedicinesSubTab] = useState<
    'scanner' | 'compare' | 'wishlist' | 'combos'
  >('scanner');
  const [isPublicExpiryModalOpen, setIsPublicExpiryModalOpen] = useState<boolean>(false);
  const [consultInitialSpecialty, setConsultInitialSpecialty] = useState<string | undefined>(undefined);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);

  // Lifted Bag (Cart) & Wishlist state so Header Bag/Wishlist stay 100% synced everywhere
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      if (saved) return JSON.parse(saved) as CartItem[];
    } catch {
      // ignore
    }
    return [];
  });
  const [isOrderModalOpen, setIsOrderModalOpen] = useState<boolean>(false);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return ['med-1', 'med-4'];
    try {
      const saved = localStorage.getItem(STORAGE_WISHLIST_KEY);
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore
    }
    return ['med-1', 'med-4'];
  });

  // Session Health Intake State
  const [intake, setIntake] = useState<UserIntake>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('aarogya_intake_v1');
        if (saved) return JSON.parse(saved) as UserIntake;
      } catch {
        // fallback to default
      }
    }
    return {
      age: 11,
      weight: 42,
      medicalConditions: [],
      currentMedicines: [],
      isPregnantOrNursing: false,
      knownAllergies: [],
    };
  });

  const [isIntakeModalOpen, setIsIntakeModalOpen] = useState<boolean>(false);
  const [isHeartModalOpen, setIsHeartModalOpen] = useState<boolean>(false);
  const [isTourOpen, setIsTourOpen] = useState<boolean>(false);
  const [isPrivacyRemindersOpen, setIsPrivacyRemindersOpen] = useState<boolean>(false);
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>(() =>
    loadPrivacySettings()
  );
  const [careReminders, setCareReminders] = useState<CareReminder[]>(() =>
    getInitialCareReminders(intake.isPregnantOrNursing)
  );
  const [recoveryVisitRequest, setRecoveryVisitRequest] = useState<{
    specialtyId: string;
    reason: string;
    visitMode: VisitMode;
  } | null>(null);
  const [highlightChildNotice, setHighlightChildNotice] = useState<boolean>(false);
  const [isLargeText, setIsLargeText] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('aarogya_large_text_v1') === 'true';
    }
    return false;
  });
  const [isDistressModalOpen, setIsDistressModalOpen] = useState<boolean>(false);
  const [currentLanguage, setCurrentLanguage] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('aarogya_lang_v1') || 'en';
    }
    return 'en';
  });
  const [isWelcomeMuted, setIsWelcomeMuted] = useState<boolean>(() => isWelcomeJingleMuted());
  const [isWelcomeChimeActive, setIsWelcomeChimeActive] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('swastha_theme');
      if (saved) return saved === 'dark';
    }
    return false;
  });

  const [orders, setOrders] = useState<MedicineOrder[]>(() => {
    if (typeof window === 'undefined') return SAMPLE_ORDERS;
    try {
      const saved = localStorage.getItem('aarogya_orders_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as MedicineOrder[];
      }
    } catch {
      // fallback
    }
    return SAMPLE_ORDERS;
  });
  const [selectedOrderId, setSelectedOrderId] = useState<string>(() => orders[0]?.id || SAMPLE_ORDERS[0].id);

  const [activeSubscription, setActiveSubscription] = useState<ActiveSubscription | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = localStorage.getItem('aarogya_subscription_v1');
      if (saved) return JSON.parse(saved) as ActiveSubscription;
    } catch {
      // ignore storage error
    }
    return null;
  });

  const t = getTranslations(currentLanguage);
  const st = getSectionText(currentLanguage);
  const subUi = getSubscriptionUiText(currentLanguage);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      if (activeSubscription) {
        localStorage.setItem('aarogya_subscription_v1', JSON.stringify(activeSubscription));
      } else {
        localStorage.removeItem('aarogya_subscription_v1');
      }
    } catch {
      // ignore storage quota
    }
  }, [activeSubscription]);

  useEffect(() => {
    try {
      localStorage.setItem('aarogya_orders_v1', JSON.stringify(orders));
    } catch {
      // ignore storage quota
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('aarogya_intake_v1', JSON.stringify(intake));
    } catch {
      // ignore storage errors
    }
  }, [intake]);

  useEffect(() => {
    savePrivacySettings(privacySettings);
  }, [privacySettings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CARE_REMINDERS_KEY, JSON.stringify(careReminders));
    } catch {
      // ignore storage quota
    }
  }, [careReminders]);

  useEffect(() => {
    if (intake.isPregnantOrNursing) {
      setCareReminders(prev => syncPregnancyReminders(prev, true));
    }
  }, [intake.isPregnantOrNursing]);

  useEffect(() => {
    try {
      localStorage.setItem('aarogya_lang_v1', currentLanguage);
    } catch {
      // ignore
    }
  }, [currentLanguage]);

  useEffect(() => {
    try {
      localStorage.setItem('aarogya_large_text_v1', String(isLargeText));
    } catch {
      // ignore
    }
  }, [isLargeText]);

  useEffect(() => {
    const cleanup = setupMobileWelcomeAutoplay(() => {
      setIsWelcomeChimeActive(true);
      window.setTimeout(() => setIsWelcomeChimeActive(false), 3100);
    });
    return cleanup;
  }, []);

  const handleReplayOrToggleWelcome = () => {
    if (isWelcomeMuted) {
      setWelcomeJingleMuted(false);
      setIsWelcomeMuted(false);
    }
    setIsWelcomeChimeActive(true);
    void playAarogyaBharatWelcome({ force: true });
    window.setTimeout(() => setIsWelcomeChimeActive(false), 3100);
  };

  const handleToggleWelcomeMute = () => {
    const nextMuted = !isWelcomeMuted;
    setWelcomeJingleMuted(nextMuted);
    setIsWelcomeMuted(nextMuted);
    if (!nextMuted) {
      setIsWelcomeChimeActive(true);
      void playAarogyaBharatWelcome({ force: true });
      window.setTimeout(() => setIsWelcomeChimeActive(false), 3100);
    } else {
      setIsWelcomeChimeActive(false);
    }
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      localStorage.setItem('swastha_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      localStorage.setItem('swastha_theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = currentLanguage === 'ur' ? 'rtl' : 'ltr';
  }, [currentLanguage]);

  useEffect(() => {
    if (isLargeText) {
      document.documentElement.style.fontSize = '120%';
    } else {
      document.documentElement.style.fontSize = '100%';
    }
  }, [isLargeText]);

  // Sync patient live consulting presence with doctors whenever they navigate or update intake
  const syncPatientPresence = useCallback(
    async (sectionLabel: string, specialtyLabel?: string) => {
      if (!authUser || authUser.role !== 'patient' || !authToken) return;
      try {
        await fetch('/api/patient/presence', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            patientName: authUser.name,
            age: intake.age,
            weight: intake.weight,
            medicalConditions: intake.medicalConditions,
            knownAllergies: intake.knownAllergies,
            privacyShield: privacySettings.doctorOnlyConsent || privacySettings.hideSensitiveOnScreen,
            consultingSection: sectionLabel,
            consultingSpecialty: specialtyLabel,
          }),
        });
      } catch {
        // silent presence retry on next action
      }
    },
    [authUser, authToken, intake, privacySettings]
  );

  useEffect(() => {
    if (authUser?.role === 'patient' && authToken) {
      void syncPatientPresence(TAB_LABELS[activeTab] || 'Patient Portal', consultInitialSpecialty);
    }
  }, [authUser, authToken, activeTab, consultInitialSpecialty, syncPatientPresence]);

  const handleAuthenticated = (user: AuthUser, token: string) => {
    setAuthUser(user);
    setAuthToken(token);
    if (user.role === 'doctor') {
      setActiveTab('doctorPortal');
    } else {
      if (user.age || user.weight) {
        setIntake(prev => ({
          ...prev,
          age: user.age ?? prev.age,
          weight: user.weight ?? prev.weight,
        }));
      }
      setActiveTab('doctors');
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // ignore
      }
    }
    setAuthUser(null);
    setAuthToken('');
    setIsChatOpen(false);
    setIsOrderModalOpen(false);
  };

  const handleOpenIntakeForChild = () => {
    setHighlightChildNotice(true);
    setIsIntakeModalOpen(true);
  };

  const handleOpenGeneralIntake = () => {
    setHighlightChildNotice(false);
    setIsIntakeModalOpen(true);
  };

  const handleNavigateToConsultWithSpecialty = (specialtyId?: string) => {
    setConsultInitialSpecialty(specialtyId);
    setActiveTab('doctors');
  };

  const handleOpenHeartWithMusic = () => {
    handleReplayOrToggleWelcome();
    setIsHeartModalOpen(true);
  };

  // Bag (Cart) & Wishlist handlers
  const handleAddToCart = (medicine: Medicine, openModalImmediately: boolean = false) => {
    setCart(prev => {
      const existing = prev.find(i => i.medicine.id === medicine.id);
      if (existing) {
        return openModalImmediately
          ? prev
          : prev.map(i =>
              i.medicine.id === medicine.id ? { ...i, quantity: i.quantity + 1 } : i
            );
      }
      return [...prev, { medicine, quantity: 1 }];
    });
    if (openModalImmediately) {
      setIsOrderModalOpen(true);
    }
  };

  const handleUpdateCartQty = (medicineId: string, delta: number) => {
    setCart(prev =>
      prev
        .map(item =>
          item.medicine.id === medicineId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (medicineId: string) => {
    setCart(prev => prev.filter(item => item.medicine.id !== medicineId));
  };

  const handleToggleWishlist = (medicineId: string) => {
    setWishlistIds(prev =>
      prev.includes(medicineId) ? prev.filter(id => id !== medicineId) : [...prev, medicineId]
    );
  };

  const handleOrderCreated = (newOrder: MedicineOrder) => {
    setCart([]);
    setOrders(prev => [newOrder, ...prev]);
    setSelectedOrderId(newOrder.id);
  };

  const handleNavigateToOrders = (orderId: string) => {
    setIsOrderModalOpen(false);
    setSelectedOrderId(orderId);
    setActiveTab('orders');
  };

  const handleBookingConfirmed = async (booking: {
    ref: string;
    doctorName: string;
    specialtyName: string;
    slot: string;
    patientName: string;
    patientAge: string;
    visitReason: string;
  }) => {
    setCareReminders(prev => [
      {
        id: `rem-book-${booking.ref}`,
        title: `Consultation with ${booking.doctorName}`,
        category: intake.isPregnantOrNursing && booking.specialtyName.toLowerCase().includes('gyne') ? 'pregnancy' : 'appointment',
        specialtyId: consultInitialSpecialty || 'general-medicine',
        specialtyName: booking.specialtyName,
        doctorName: booking.doctorName,
        scheduledDate: getOffsetDateIso(booking.slot.toLowerCase().includes('tomorrow') ? 1 : 0),
        scheduledTime: booking.slot,
        status: 'upcoming',
        visitType: 'Online Video',
        notes: booking.visitReason,
        isPregnancyRelated: intake.isPregnantOrNursing,
        bookedRef: booking.ref,
      },
      ...prev,
    ]);

    if (!authToken || authUser?.role !== 'patient') return;
    try {
      await fetch('/api/consultations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(booking),
      });
    } catch {
      // ignore transient error
    }
  };

  const handleTogglePregnancyMode = (enabled: boolean) => {
    setIntake(prev => ({ ...prev, isPregnantOrNursing: enabled }));
    if (enabled) {
      setCareReminders(prev => syncPregnancyReminders(prev, true));
    }
  };

  const handleClearLocalHealthData = () => {
    try {
      localStorage.removeItem('aarogya_intake_v1');
      localStorage.removeItem('aarogya_appointments_v1');
      localStorage.removeItem(STORAGE_CARE_REMINDERS_KEY);
      localStorage.removeItem(STORAGE_EXPIRY_REMINDERS_KEY);
      notifyExpiryRemindersUpdated();
    } catch {
      // ignore
    }
    setIntake({
      age: undefined,
      weight: undefined,
      medicalConditions: [],
      currentMedicines: [],
      isPregnantOrNursing: false,
      knownAllergies: [],
    });
    setCareReminders([]);
  };

  const reminderSummary = getReminderSummaryCounts(careReminders);
  const { totalQuantity, totalAmount } = calculateCartTotals(cart);

  // Separate Patient Login vs Doctor Login Gate (with Universal Emergency & Expiry Date Reminder Line visible)
  if (!authUser) {
    return (
      <div className="min-h-screen flex flex-col">
        <EmergencyBanner
          onOpenDistressModal={() => setIsDistressModalOpen(true)}
          onOpenExpiryReminder={() => setIsPublicExpiryModalOpen(true)}
          isExpiryReminderActive={isPublicExpiryModalOpen}
          showExpiryActions={true}
          t={t}
        />
        <div className="flex-1">
          <PortalLoginView
            onAuthenticated={handleAuthenticated}
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
            defaultAge={intake.age}
            defaultWeight={intake.weight}
          />
        </div>
        {isPublicExpiryModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6"
          >
            <div className="w-full max-w-6xl bg-[#fbf8f3] dark:bg-[#0d1120] rounded-3xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] p-4 sm:p-6 my-4">
              <Suspense fallback={<SectionLoader />}>
                <ExpiryDateReminderSection
                  isCompactModal
                  onBack={() => setIsPublicExpiryModalOpen(false)}
                />
              </Suspense>
            </div>
          </div>
        )}
        {isDistressModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          >
            <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-lg rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-[#221912] dark:text-white">{st.teleManasTitle}</h3>
                  <p className="text-xs text-[#6d5948] dark:text-slate-400">{st.teleManasSub}</p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 space-y-2 leading-relaxed">
                <p>{st.teleManasBody}</p>
                <div className="font-bold text-sm font-mono">{t.teleManas} · 1800-891-4416</div>
                <p className="text-[11px] opacity-90">{st.teleManasHours}</p>
              </div>
              <div className="flex justify-between items-center pt-2">
                <a
                  href="tel:14416"
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <PhoneCall className="w-3.5 h-3.5" /> {st.call14416Now}
                </a>
                <button
                  type="button"
                  onClick={() => setIsDistressModalOpen(false)}
                  className="px-4 py-2 border border-[#d6c5ab] dark:border-[#273154] text-[#5d473a] dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-[#f4ebd9] dark:hover:bg-[#181f36]"
                >
                  {st.closeBtn}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const isDoctor = authUser.role === 'doctor';

  return (
    <div className="min-h-screen bg-linear-to-b from-[#fbf8f3] via-[#faf6ee] to-[#f2e8d7]/60 dark:from-[#0a0d18] dark:via-[#0d1120] dark:to-[#080b14] text-[#221912] dark:text-[#f5efe2] transition-colors duration-200">
      {/* 1. Universal Emergency & External Ambulance Helpline Banner + Red Expiry Date Reminder Line directly underneath */}
      <EmergencyBanner
        onOpenDistressModal={() => setIsDistressModalOpen(true)}
        showExpiryActions={!isDoctor}
        isExpiryReminderActive={activeTab === 'expiryReminder'}
        onOpenExpiryReminder={() => setActiveTab('expiryReminder')}
        t={t}
      />

      {/* 2. Top Navigation & Brand Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        intake={intake}
        onOpenIntake={handleOpenGeneralIntake}
        isLargeText={isLargeText}
        setIsLargeText={setIsLargeText}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        currentLanguage={currentLanguage}
        setCurrentLanguage={setCurrentLanguage}
        t={t}
        isWelcomeMuted={isWelcomeMuted}
        isWelcomeChimeActive={isWelcomeChimeActive}
        onReplayWelcome={handleReplayOrToggleWelcome}
        onToggleWelcomeMute={handleToggleWelcomeMute}
        onOpenHeartModal={handleOpenHeartWithMusic}
        bagCount={totalQuantity}
        bagTotalAmount={totalAmount}
        wishlistCount={wishlistIds.length}
        onOpenBag={() => setIsOrderModalOpen(true)}
        onOpenWishlist={() => {
          setActiveTab('medicines');
          setMedicinesSubTab('wishlist');
        }}
        onOpenTour={() => setIsTourOpen(true)}
        missedReminderCount={reminderSummary.missedCount}
        activeReminderCount={reminderSummary.upcomingCount + reminderSummary.missedCount}
        privacyShieldActive={privacySettings.hideSensitiveOnScreen}
        onOpenPrivacyReminders={() => setIsPrivacyRemindersOpen(true)}
        authUser={authUser}
        onLogout={() => void handleLogout()}
      />

      {/* 3. Main Content Container — Strictly Role-Separated */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {isDoctor ? (
          <Suspense fallback={<SectionLoader />}>
            <DoctorPortalAndBackendGuide
              currentLanguage={currentLanguage}
              t={t}
              authUser={authUser}
              authToken={authToken}
            />
          </Suspense>
        ) : (
          <Suspense fallback={<SectionLoader />}>
            {activeTab === 'doctors' && (
              <DoctorConsultation
                intake={intake}
                onOpenIntake={handleOpenGeneralIntake}
                initialSpecialtyId={consultInitialSpecialty}
                t={t}
                currentLanguage={currentLanguage}
                activeSubscription={activeSubscription}
                onOpenSubscriptions={() => setActiveTab('subscriptions')}
                onBookingConfirmed={b => void handleBookingConfirmed(b)}
                careReminders={careReminders}
                privacyShieldActive={privacySettings.hideSensitiveOnScreen}
                onOpenPrivacyReminders={() => setIsPrivacyRemindersOpen(true)}
                onMarkBookedAppointmentMissed={booking => {
                  setCareReminders(prev => [
                    {
                      id: `rem-missed-${booking.ref}`,
                      title: `Follow-up for ${booking.doctorName}`,
                      category: intake.isPregnantOrNursing ? 'pregnancy' : 'appointment',
                      specialtyId: booking.specialtyId,
                      specialtyName: booking.specialtyName,
                      doctorName: booking.doctorName,
                      scheduledDate: getOffsetDateIso(-1),
                      scheduledTime: booking.slot,
                      status: 'missed',
                      visitType: 'Clinic Visit',
                      notes: `Marked missed from booking ${booking.ref}. Ready to reschedule a clinic, home, or online visit.`,
                      isPregnancyRelated: intake.isPregnantOrNursing,
                      bookedRef: booking.ref,
                    },
                    ...prev.filter(r => r.bookedRef !== booking.ref),
                  ]);
                }}
                recoveryVisitRequest={recoveryVisitRequest}
                onClearRecoveryVisitRequest={() => setRecoveryVisitRequest(null)}
              />
            )}

            {activeTab === 'subscriptions' && (
              <SubscriptionsSection
                activeSubscription={activeSubscription}
                onActivateSubscription={sub => setActiveSubscription(sub)}
                onCancelSubscription={() => setActiveSubscription(null)}
                onBrowseDoctorsWithDiscount={() => setActiveTab('doctors')}
                currentLanguage={currentLanguage}
              />
            )}

            {activeTab === 'child' && (
              <ChildCareSection
                intake={intake}
                onOpenIntake={handleOpenIntakeForChild}
                onNavigateToConsult={handleNavigateToConsultWithSpecialty}
                t={t}
                currentLanguage={currentLanguage}
              />
            )}

            {activeTab === 'elderly' && (
              <ElderlyCareSection
                onOpenAssistant={() => setIsChatOpen(true)}
                onNavigateToConsult={handleNavigateToConsultWithSpecialty}
                isLargeText={isLargeText}
                setIsLargeText={setIsLargeText}
                t={t}
                currentLanguage={currentLanguage}
              />
            )}

            {activeTab === 'medicines' && (
              <MedicinesSection
                activeSubTab={medicinesSubTab}
                setActiveSubTab={setMedicinesSubTab}
                t={t}
                currentLanguage={currentLanguage}
                cart={cart}
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
                onOpenBagModal={() => setIsOrderModalOpen(true)}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            {activeTab === 'expiryReminder' && (
              <ExpiryDateReminderSection onBack={() => setActiveTab('doctors')} />
            )}

            {activeTab === 'orders' && (
              <DeliveryTracker
                intake={intake}
                onOpenIntake={handleOpenGeneralIntake}
                t={t}
                currentLanguage={currentLanguage}
                orders={orders}
                onUpdateOrders={setOrders}
                selectedOrderId={selectedOrderId}
                onSelectOrderId={setSelectedOrderId}
              />
            )}

            {activeTab === 'leadership' && (
              <LeadershipPortal
                t={t}
                currentLanguage={currentLanguage}
                onNavigateToFeedback={() => setActiveTab('feedback')}
              />
            )}

            {activeTab === 'stressGame' && (
              <StressReliefGamePortal
                t={t}
                currentLanguage={currentLanguage}
              />
            )}

            {activeTab === 'feedback' && (
              <FeedbackSection
                t={t}
                currentLanguage={currentLanguage}
              />
            )}
          </Suspense>
        )}
      </main>

      {/* Persistent Global Floating AI Health Assistant (Patient mode) */}
      {!isDoctor && (
        <FloatingHealthAssistant
          intake={intake}
          onOpenIntake={handleOpenGeneralIntake}
          t={t}
          currentLanguage={currentLanguage}
          isOpen={isChatOpen}
          setIsOpen={setIsChatOpen}
        />
      )}

      {/* Global Medicine Bag Checkout Modal (Accessible from Header Bag button anywhere) */}
      {!isDoctor && (
        <MedicineOrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          cart={cart}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onOrderCreated={handleOrderCreated}
          onTrackOrder={handleNavigateToOrders}
          currentLanguage={currentLanguage}
        />
      )}

      {/* Intake Modal */}
      <IntakeModal
        isOpen={isIntakeModalOpen}
        onClose={() => setIsIntakeModalOpen(false)}
        intake={intake}
        onSaveIntake={newIntake => setIntake(newIntake)}
        highlightChildNotice={highlightChildNotice}
        currentLanguage={currentLanguage}
      />

      {/* Heart, Country BMI & Weight-Loss Wellness Modal */}
      {isHeartModalOpen && (
        <Suspense fallback={null}>
          <HeartWellnessModal
            isOpen={isHeartModalOpen}
            onClose={() => setIsHeartModalOpen(false)}
            intake={intake}
            currentLanguage={currentLanguage}
            onOpenWeightLossYoga={() => {
              setIsHeartModalOpen(false);
              setActiveTab('stressGame');
            }}
            onOpenCardiology={() => {
              setIsHeartModalOpen(false);
              handleNavigateToConsultWithSpecialty('cardiology');
            }}
            onOpenIntake={handleOpenGeneralIntake}
            onReplayWelcome={handleReplayOrToggleWelcome}
          />
        </Suspense>
      )}

      {/* Interactive Video & Text Platform Tour Modal */}
      <PlatformTourModal
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        canNavigate={!isDoctor}
        onNavigate={(tab, subTab) => {
          setActiveTab(tab);
          if (tab === 'medicines' && subTab) {
            setMedicinesSubTab(subTab);
          }
        }}
      />

      {/* Medical Privacy & Pregnancy / Missed-Appointment Care Reminders Modal */}
      {!isDoctor && (
        <PrivacyAndRemindersModal
          isOpen={isPrivacyRemindersOpen}
          onClose={() => setIsPrivacyRemindersOpen(false)}
          privacySettings={privacySettings}
          onUpdatePrivacy={setPrivacySettings}
          isPregnantOrNursing={intake.isPregnantOrNursing}
          onTogglePregnancyMode={handleTogglePregnancyMode}
          reminders={careReminders}
          onAddReminder={rem =>
            setCareReminders(prev => [{ ...rem, id: `rem-${Date.now()}` }, ...prev])
          }
          onMarkMissed={id =>
            setCareReminders(prev =>
              prev.map(r => (r.id === id ? { ...r, status: 'missed' } : r))
            )
          }
          onMarkCompleted={id =>
            setCareReminders(prev =>
              prev.map(r => (r.id === id ? { ...r, status: 'completed' } : r))
            )
          }
          onRescheduleReminder={(id, nextDate, nextTime, visitType) =>
            setCareReminders(prev =>
              prev.map(r =>
                r.id === id
                  ? {
                      ...r,
                      scheduledDate: nextDate,
                      scheduledTime: nextTime,
                      visitType,
                      status: 'rescheduled',
                    }
                  : r
              )
            )
          }
          onDeleteReminder={id =>
            setCareReminders(prev => prev.filter(r => r.id !== id))
          }
          onBookRecoveryVisit={(rem, visitMode) => {
            setIsPrivacyRemindersOpen(false);
            setRecoveryVisitRequest({
              specialtyId: rem.specialtyId || 'general-medicine',
              reason: `Recovery Visit for missed appointment: ${rem.title}`,
              visitMode,
            });
            setActiveTab('doctors');
          }}
          onClearLocalHealthData={handleClearLocalHealthData}
        />
      )}

      {/* Tele-MANAS Distress & Mental Health Hotline Modal */}
      {isDistressModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-lg rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-[#221912] dark:text-white">
                  {st.teleManasTitle}
                </h3>
                <p className="text-xs text-[#6d5948] dark:text-slate-400">
                  {st.teleManasSub}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 space-y-2 leading-relaxed">
              <p>{st.teleManasBody}</p>
              <div className="font-bold text-sm font-mono">
                {t.teleManas} · 1800-891-4416
              </div>
              <p className="text-[11px] opacity-90">{st.teleManasHours}</p>
            </div>

            <div className="flex justify-between items-center pt-2">
              <a
                href="tel:14416"
                className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
              >
                <PhoneCall className="w-3.5 h-3.5" /> {st.call14416Now}
              </a>
              <button
                onClick={() => setIsDistressModalOpen(false)}
                className="px-4 py-2 border border-[#d6c5ab] dark:border-[#273154] text-[#5d473a] dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-[#f4ebd9] dark:hover:bg-[#181f36]"
              >
                {st.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer with Copyright Udaipur */}
      <footer className="mt-16 bg-[#fffdf9] dark:bg-[#13182b] border-t border-[#e2d5c0] dark:border-[#273154] py-8 px-4 sm:px-6 text-xs text-[#5d473a] dark:text-stone-400">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenHeartWithMusic}
                aria-label="Play Aarogya Bharat and open Heart Wellness"
                className="w-7 h-7 rounded-lg bg-linear-to-tr from-[#8a4626] to-[#26336b] text-[#fbf8f3] flex items-center justify-center transition hover:scale-105 shadow-xs"
              >
                <Heart className="w-3.5 h-3.5 fill-white" />
              </button>
              <span className="font-bold text-[#221912] dark:text-[#f5efe2]">
                {t.appName}
              </span>
              <span>· {st.udaipurLocation}</span>
            </div>

            {!isDoctor && (
              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => setActiveTab('subscriptions')}
                  className="text-[#26336b] dark:text-indigo-300 hover:underline font-semibold"
                >
                  {subUi.navLabel}
                </button>
                <span>•</span>
                <button
                  onClick={() => setActiveTab('elderly')}
                  className="text-[#26336b] dark:text-indigo-300 hover:underline font-semibold"
                >
                  {t.elderlySubTab}
                </button>
                <span>•</span>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-[#26336b] dark:text-indigo-300 hover:underline font-semibold"
                >
                  {t.ordersSubTab}
                </button>
                <span>•</span>
                <button
                  onClick={() => setActiveTab('leadership')}
                  className="text-[#26336b] dark:text-indigo-300 hover:underline font-semibold"
                >
                  {t.leadershipSubTab}
                </button>
                <span>•</span>
                <button
                  onClick={() => setActiveTab('feedback')}
                  className="text-[#26336b] dark:text-indigo-300 hover:underline font-semibold"
                >
                  {t.feedbackSubTab}
                </button>
                <span>•</span>
                <button
                  onClick={handleOpenGeneralIntake}
                  className="hover:underline font-medium"
                >
                  {t.intakeProfile}
                </button>
                <span>•</span>
                <button
                  onClick={() => setIsTourOpen(true)}
                  className="text-[#8a4626] dark:text-amber-300 hover:underline font-semibold"
                >
                  Video &amp; Text Tour
                </button>
                <span>•</span>
                <span>{st.emergencyShort}</span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#ebe0cd] dark:border-[#273154] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px]">
            <p className="font-medium text-[#5d473a] dark:text-stone-400">
              {t.copyrightUdaipur}
            </p>
            <p className="italic font-display text-sm text-[#7c614f] dark:text-amber-200/80">
              {t.verse}
            </p>
          </div>

          <div className="p-3 bg-[#f4ebd9] dark:bg-[#181f36] rounded-xl border border-[#e2d5c0] dark:border-[#273154] text-[11px] leading-relaxed">
            <strong>{st.disclaimerTitle}</strong> {st.disclaimerBody}
          </div>
        </div>
      </footer>
    </div>
  );
}
