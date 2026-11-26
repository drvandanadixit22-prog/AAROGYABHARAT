import React, { useState, useMemo, useEffect } from 'react';
import { Doctor, Specialty, ALL_SPECIALTIES, CORE_SPECIALTIES, SAMPLE_DOCTORS, UserIntake } from '../data/sampleData';
import { 
  Star, 
  Clock, 
  Calendar, 
  ShieldCheck, 
  ArrowRight, 
  X, 
  SlidersHorizontal, 
  ArrowUpDown, 
  CheckCircle2, 
  Stethoscope,
  ChevronRight,
  ChevronLeft,
  Info,
  Video,
  Trash2,
  BadgePercent,
  BellRing,
  AlertTriangle,
  Lock,
  Baby,
} from 'lucide-react';

import { Translations } from '../utils/translations';
import { 
  getSpecialtyDetails, 
  translateTimeSlot, 
  translateQualification, 
  translateLanguages 
} from '../utils/specialtyTranslations';
import { getSectionText, fmtText } from '../utils/uiSectionTranslations';
import {
  ActiveSubscription,
  calculateDiscountedFee,
  getSubscriptionUiText,
} from '../utils/subscriptionData';
import { CareReminder, VisitMode } from '../utils/privacyAndReminders';

interface DoctorConsultationProps {
  intake: UserIntake;
  onOpenIntake: () => void;
  onNavigateToPortals?: () => void;
  initialSpecialtyId?: string;
  t?: Translations;
  currentLanguage?: string;
  activeSubscription?: ActiveSubscription | null;
  onOpenSubscriptions?: () => void;
  onBookingConfirmed?: (booking: {
    ref: string;
    doctorName: string;
    specialtyName: string;
    slot: string;
    patientName: string;
    patientAge: string;
    visitReason: string;
  }) => void;
  careReminders?: CareReminder[];
  privacyShieldActive?: boolean;
  onOpenPrivacyReminders?: () => void;
  onMarkBookedAppointmentMissed?: (booking: {
    ref: string;
    doctorName: string;
    specialtyId: string;
    specialtyName: string;
    slot: string;
  }) => void;
  recoveryVisitRequest?: {
    specialtyId: string;
    reason: string;
    visitMode: VisitMode;
  } | null;
  onClearRecoveryVisitRequest?: () => void;
}

interface BookedAppointment {
  ref: string;
  doctorId: string;
  doctorName: string;
  specialtyId: string;
  specialtyName: string;
  fee: number;
  slot: string;
  patientName: string;
  patientAge: string;
  visitReason: string;
  bookedAt: string;
}

const SPOKEN_LANGUAGES = [
  'English',
  'Hindi',
  'Punjabi',
  'Urdu',
  'Gujarati',
  'Marathi',
  'Tamil',
  'Telugu',
  'Kannada',
  'Malayalam',
  'Bengali',
];

export const DoctorConsultation: React.FC<DoctorConsultationProps> = ({
  intake,
  initialSpecialtyId,
  t,
  currentLanguage = 'en',
  activeSubscription = null,
  onOpenSubscriptions,
  onBookingConfirmed,
  careReminders = [],
  privacyShieldActive = false,
  onOpenPrivacyReminders,
  onMarkBookedAppointmentMissed,
  recoveryVisitRequest,
  onClearRecoveryVisitRequest,
}) => {
  const subUi = getSubscriptionUiText(currentLanguage);
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<string>(initialSpecialtyId || 'all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [spokenLanguageFilter, setSpokenLanguageFilter] = useState<string>('all');
  const [doctorSort, setDoctorSort] = useState<'rating' | 'fee-asc' | 'experience'>('rating');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 24;

  const [selectedDoctorForProfile, setSelectedDoctorForProfile] = useState<Doctor | null>(null);
  const [reviewSort, setReviewSort] = useState<'rating' | 'date'>('rating');

  // Side-by-side comparison (up to 3 doctors) + inline notice
  const [comparisonDoctorIds, setComparisonDoctorIds] = useState<string[]>([]);
  const [isComparingOpen, setIsComparingOpen] = useState<boolean>(false);
  const [compareLimitNotice, setCompareLimitNotice] = useState<string | null>(null);

  // Persistent Booked Appointments
  const [appointments, setAppointments] = useState<BookedAppointment[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('aarogya_appointments_v1');
        if (saved) return JSON.parse(saved) as BookedAppointment[];
      } catch {
        // ignore storage failure
      }
    }
    return [];
  });
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState<boolean>(false);
  const [activeCallRef, setActiveCallRef] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('aarogya_appointments_v1', JSON.stringify(appointments));
    } catch {
      // ignore
    }
  }, [appointments]);

  // 5-Step Booking Flow State
  const [bookingStep, setBookingStep] = useState<number | null>(null); // null = modal closed, 1-5
  const [bookingSpecialty, setBookingSpecialty] = useState<Specialty | null>(null);
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [bookingSlot, setBookingSlot] = useState<string>('');
  const [bookingDocSearch, setBookingDocSearch] = useState<string>('');
  const [patientName, setPatientName] = useState<string>('Rahul Dixit');
  const [patientAge, setPatientAge] = useState<string>(intake.age ? String(intake.age) : '32');
  const [visitReason, setVisitReason] = useState<string>('Fever and mild body ache for 2 days');
  const [bookingRefNumber, setBookingRefNumber] = useState<string>('');

  React.useEffect(() => {
    if (initialSpecialtyId) {
      setSelectedSpecialtyId(initialSpecialtyId);
      setCurrentPage(1);
    }
  }, [initialSpecialtyId]);

  React.useEffect(() => {
    if (!recoveryVisitRequest) return;
    const spec =
      ALL_SPECIALTIES.find(s => s.id === recoveryVisitRequest.specialtyId) || CORE_SPECIALTIES[0];
    setSelectedSpecialtyId(spec.id);
    setBookingSpecialty(spec);
    setBookingDoctor(null);
    setBookingSlot('');
    setVisitReason(
      `${recoveryVisitRequest.visitMode}: ${recoveryVisitRequest.reason}`
    );
    setBookingStep(2);
    onClearRecoveryVisitRequest?.();
  }, [recoveryVisitRequest, onClearRecoveryVisitRequest]);

  const st = getSectionText(currentLanguage);
  const missedCareReminders = careReminders.filter(r => r.status === 'missed');
  const pregnancyCareReminders = careReminders.filter(
    r => r.isPregnancyRelated && r.status !== 'completed'
  );

  const specialtyCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of SAMPLE_DOCTORS) {
      counts[d.specialtyId] = (counts[d.specialtyId] || 0) + 1;
    }
    return counts;
  }, []);

  // Filtered & sorted doctors list
  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = SAMPLE_DOCTORS.filter(doc => {
      const specDetails = getSpecialtyDetails(doc.specialtyId, currentLanguage, doc.specialtyName, '');
      const matchesSpecialty = selectedSpecialtyId === 'all' || doc.specialtyId === selectedSpecialtyId;
      const matchesLanguage =
        spokenLanguageFilter === 'all' || doc.languages.includes(spokenLanguageFilter);
      const matchesSearch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialtyName.toLowerCase().includes(q) ||
        specDetails.name.toLowerCase().includes(q) ||
        doc.qualification.toLowerCase().includes(q);
      return matchesSpecialty && matchesLanguage && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (doctorSort === 'fee-asc') {
        return a.consultationFee - b.consultationFee || b.rating - a.rating;
      }
      if (doctorSort === 'experience') {
        return b.experienceYears - a.experienceYears || b.rating - a.rating;
      }
      return b.rating - a.rating || b.reviewCount - a.reviewCount;
    });
  }, [selectedSpecialtyId, searchQuery, spokenLanguageFilter, doctorSort, currentLanguage]);

  const totalPages = Math.max(1, Math.ceil(filteredDoctors.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedDoctors = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredDoctors.slice(start, start + pageSize);
  }, [filteredDoctors, safeCurrentPage, pageSize]);

  // Comparison toggle (no window.alert — uses inline notice state)
  const toggleComparison = (id: string) => {
    if (comparisonDoctorIds.includes(id)) {
      setComparisonDoctorIds(comparisonDoctorIds.filter(x => x !== id));
      setCompareLimitNotice(null);
    } else {
      if (comparisonDoctorIds.length >= 3) {
        setCompareLimitNotice(st.compareLimitNotice);
        return;
      }
      setCompareLimitNotice(null);
      setComparisonDoctorIds([...comparisonDoctorIds, id]);
    }
  };

  // Doctors selected for comparison
  const comparedDoctors = useMemo(() => {
    return SAMPLE_DOCTORS.filter(d => comparisonDoctorIds.includes(d.id));
  }, [comparisonDoctorIds]);

  // Sorted reviews for selected doctor profile
  const sortedReviews = useMemo(() => {
    if (!selectedDoctorForProfile) return [];
    return [...selectedDoctorForProfile.reviews].sort((a, b) => {
      if (reviewSort === 'rating') {
        return b.rating - a.rating;
      }
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [selectedDoctorForProfile, reviewSort]);

  // Launch booking for a specific doctor
  const startBooking = (doctor: Doctor) => {
    const spec = ALL_SPECIALTIES.find(s => s.id === doctor.specialtyId) || {
      id: doctor.specialtyId,
      name: doctor.specialtyName,
      description: '',
      core: true,
    };
    setBookingSpecialty(spec);
    setBookingDoctor(doctor);
    setBookingSlot(doctor.nextSlot);
    if (intake.age) {
      setPatientAge(String(intake.age));
    }
    setBookingStep(3); // Start directly at slot selection if doctor already picked
  };

  // Launch general booking
  const startGeneralBooking = () => {
    setBookingStep(1);
    setBookingSpecialty(CORE_SPECIALTIES[0]);
    setBookingDoctor(null);
    setBookingSlot('');
  };

  const handleConfirmBooking = () => {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const ref = `SW-DOC-${randomNum}`;
    setBookingRefNumber(ref);
    if (bookingDoctor) {
      const discounted = calculateDiscountedFee(bookingDoctor.consultationFee, activeSubscription);
      const nextBooking: BookedAppointment = {
        ref,
        doctorId: bookingDoctor.id,
        doctorName: bookingDoctor.name,
        specialtyId: bookingDoctor.specialtyId,
        specialtyName: bookingDoctor.specialtyName,
        fee: discounted.finalFee,
        slot: bookingSlot || bookingDoctor.nextSlot,
        patientName: patientName.trim() || 'Patient',
        patientAge: patientAge || '30',
        visitReason: visitReason.trim() || 'Online consultation',
        bookedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setAppointments(prev => [nextBooking, ...prev]);
      onBookingConfirmed?.({
        ref: nextBooking.ref,
        doctorName: nextBooking.doctorName,
        specialtyName: nextBooking.specialtyName,
        slot: nextBooking.slot,
        patientName: nextBooking.patientName,
        patientAge: nextBooking.patientAge,
        visitReason: nextBooking.visitReason,
      });
    }
    setBookingStep(5);
  };

  return (
    <div className="space-y-6">
      {/* Intro Hero with Value Proposition */}
      <div className="bg-linear-to-br from-[#26336b] via-[#1b2452] to-[#5d311c] text-[#fbf8f3] rounded-2xl p-6 sm:p-8 border border-[#323f6b] shadow-md relative overflow-hidden">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fbf8f3]/15 text-[#efe5d5] text-xs font-bold uppercase tracking-wider mb-3 border border-[#fbf8f3]/25">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            {st.verifiedSpecBadge}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#fbf8f3] tracking-tight">
            {t ? t.consultHeroTitle : 'Consult Top Doctors Online at Lower Clinic Fees'}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#efe5d5]/90 leading-relaxed">
            {t ? t.consultHeroSubtitle : 'Connect directly with verified specialists across 32 medical specialties with 50+ doctors in every department. Transparent consultation fees in rupees (₹), zero clinic waiting lines, and safe prescription guidance.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={startGeneralBooking}
              className="px-5 py-2.5 bg-[#fbf8f3] hover:bg-[#f2e8d7] text-[#26336b] font-bold text-sm rounded-xl shadow-md transition flex items-center gap-2 active:scale-95"
            >
              <span>{t ? t.bookConsultButton : 'Book an Online Consultation'}</span>
              <ArrowRight className="w-4 h-4 text-[#8a4626]" />
            </button>

            <button
              type="button"
              data-testid="my-bookings-btn"
              onClick={() => setIsMyBookingsOpen(true)}
              className="px-4 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-[#fbf8f3] font-semibold text-sm rounded-xl shadow-xs transition flex items-center gap-2"
            >
              <Calendar className="w-4 h-4 text-amber-300" />
              <span>My Bookings ({appointments.length})</span>
            </button>

            {onOpenSubscriptions && (
              <button
                type="button"
                data-testid="consult-subscriptions-cta"
                onClick={onOpenSubscriptions}
                className="px-4 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-[#fbf8f3] font-semibold text-sm rounded-xl shadow-xs transition flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <BadgePercent className="w-4 h-4 text-amber-300" />
                <span>
                  {activeSubscription
                    ? `${subUi.planNames[activeSubscription.tierId].name} (${activeSubscription.discountPercent}% OFF)`
                    : `${subUi.navLabel} (30%–50% OFF)`}
                </span>
              </button>
            )}

            {comparisonDoctorIds.length > 0 && (
              <button
                onClick={() => setIsComparingOpen(true)}
                className="px-4 py-2.5 bg-[#8a4626] hover:bg-[#70371c] border border-[#b07b55] text-[#fbf8f3] font-semibold text-sm rounded-xl shadow-xs transition flex items-center gap-2"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>
                  {fmtText(st.compareSelectedFmt, { count: comparisonDoctorIds.length })}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Missed Appointment Recovery & Pregnancy Care Reminder Banner */}
      {(missedCareReminders.length > 0 || intake.isPregnantOrNursing || privacyShieldActive) && (
        <div className="space-y-3" data-testid="consult-care-reminders-banner">
          {missedCareReminders.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/35 border-2 border-rose-300 dark:border-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="text-xs space-y-1">
                  <div className="font-extrabold text-sm text-rose-900 dark:text-rose-100">
                    Missed Appointment Reminder: {missedCareReminders[0].title}
                  </div>
                  <p className="text-rose-800 dark:text-rose-200">
                    You missed your visit with <strong>{missedCareReminders[0].doctorName}</strong> (
                    <span className="font-mono">{missedCareReminders[0].scheduledDate} · {missedCareReminders[0].scheduledTime}</span>
                    ). Book a clinic, home, or online visit now so you don&apos;t fall behind on care.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="consult-make-recovery-visit-btn"
                  onClick={() => {
                    const rem = missedCareReminders[0];
                    const spec = ALL_SPECIALTIES.find(s => s.id === rem.specialtyId) || CORE_SPECIALTIES[0];
                    setBookingSpecialty(spec);
                    setBookingDoctor(null);
                    setVisitReason(`Recovery Visit for missed appointment: ${rem.title}`);
                    setBookingStep(2);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs"
                >
                  Make a Visit Now →
                </button>
                {onOpenPrivacyReminders && (
                  <button
                    type="button"
                    onClick={onOpenPrivacyReminders}
                    className="px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-700 bg-white dark:bg-[#13182b] text-rose-800 dark:text-rose-200 text-xs font-semibold"
                  >
                    All Reminders ({missedCareReminders.length} Missed)
                  </button>
                )}
              </div>
            </div>
          )}

          {(intake.isPregnantOrNursing || privacyShieldActive) && (
            <div className="p-3.5 rounded-2xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#323f6b] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                {intake.isPregnantOrNursing && (
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#8a4626] dark:text-amber-300">
                    <Baby className="w-4 h-4 shrink-0" />
                    <span>
                      {privacyShieldActive
                        ? 'Confidential Care Reminders Active'
                        : `Pregnancy / ANC Care Reminders Active (${pregnancyCareReminders.length} scheduled)`}
                    </span>
                  </span>
                )}
                {privacyShieldActive && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#edf0fb] dark:bg-[#232c4d] text-[#26336b] dark:text-indigo-200 font-bold">
                    <Lock className="w-3 h-3" />
                    <span>Medical Privacy Shield ON</span>
                  </span>
                )}
              </div>
              {onOpenPrivacyReminders && (
                <button
                  type="button"
                  onClick={onOpenPrivacyReminders}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#26336b] text-white font-bold text-xs"
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>Manage Reminders &amp; Privacy</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Specialty Filter Tabs (Core Featured + All) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#221912] dark:text-white flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-[#26336b] dark:text-indigo-300" />
              {t ? t.specialtiesHeading : 'Specialties & Doctor Directory'}
            </h2>
            <p className="text-xs text-[#6d5948] dark:text-slate-400">
              {st.filterSubtitle}
            </p>
          </div>

          {/* Search, Spoken Language & Sort Controls */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              data-testid="doctor-search-input"
              placeholder={t ? t.searchPlaceholder : 'Search doctor or specialty...'}
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full sm:w-56 px-3.5 py-1.5 text-xs sm:text-sm rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#13182b] text-[#221912] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
            />

            <select
              aria-label="Filter by language spoken"
              data-testid="doctor-lang-filter"
              value={spokenLanguageFilter}
              onChange={e => {
                setSpokenLanguageFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 text-xs sm:text-sm rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#13182b] text-[#221912] dark:text-slate-200 font-medium"
            >
              <option value="all">{st.allLanguagesOption}</option>
              {SPOKEN_LANGUAGES.map(lang => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort doctors"
              data-testid="doctor-sort-select"
              value={doctorSort}
              onChange={e => {
                setDoctorSort(e.target.value as 'rating' | 'fee-asc' | 'experience');
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 text-xs sm:text-sm rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#13182b] text-[#221912] dark:text-slate-200 font-medium"
            >
              <option value="rating">{st.sortTopRated}</option>
              <option value="fee-asc">{st.sortLowestFee}</option>
              <option value="experience">{st.sortExperienced}</option>
            </select>
          </div>
        </div>

        {/* Inline compare-limit warning (replaces window.alert) */}
        {compareLimitNotice && (
          <div
            role="status"
            data-testid="compare-limit-notice"
            className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2"
          >
            <span className="font-semibold flex items-center gap-1.5">
              <Info className="w-4 h-4 text-amber-600 shrink-0" />
              {compareLimitNotice}
            </span>
            <button
              type="button"
              onClick={() => setCompareLimitNotice(null)}
              className="p-1 text-amber-700 hover:text-amber-900 dark:text-amber-300"
              aria-label="Dismiss notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Featured Specialties Tabs (all 32 specialties, 50+ each) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => {
              setSelectedSpecialtyId('all');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition shrink-0 ${
              selectedSpecialtyId === 'all'
                ? 'bg-[#26336b] dark:bg-indigo-300 text-[#fbf8f3] dark:text-[#0a0d18] shadow-xs'
                : 'bg-[#fffdf9] dark:bg-[#13182b] text-[#221912] dark:text-slate-300 border border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
            }`}
          >
            {st.allSpecialtiesLabel} ({SAMPLE_DOCTORS.length})
          </button>

          {ALL_SPECIALTIES.map(spec => {
            const count = specialtyCounts[spec.id] || 0;
            const isSelected = selectedSpecialtyId === spec.id;
            const specDetails = getSpecialtyDetails(spec.id, currentLanguage, spec.name, spec.description);
            return (
              <button
                key={spec.id}
                data-testid={`specialty-chip-${spec.id}`}
                onClick={() => {
                  setSelectedSpecialtyId(spec.id);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition shrink-0 ${
                  isSelected
                    ? 'bg-[#26336b] text-white shadow-xs'
                    : 'bg-[#fffdf9] dark:bg-[#13182b] text-[#221912] dark:text-slate-300 border border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
                }`}
              >
                {specDetails.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results & Pagination Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6d5948] dark:text-slate-400 bg-[#fffdf9] dark:bg-[#13182b]/80 px-4 py-2.5 rounded-xl border border-[#e2d5c0] dark:border-[#273154]">
        <span data-testid="doctor-count-summary">
          {filteredDoctors.length === 0
            ? st.zeroDoctorsFound
            : fmtText(st.showingDoctorsFmt, {
                from: (safeCurrentPage - 1) * pageSize + 1,
                to: Math.min(safeCurrentPage * pageSize, filteredDoctors.length),
                total: filteredDoctors.length,
              })}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safeCurrentPage <= 1}
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            className="px-2.5 py-1 rounded-lg border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#221912] dark:text-slate-200 font-semibold disabled:opacity-40 flex items-center gap-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> {st.prevBtn}
          </button>
          <span className="font-semibold font-mono text-[#221912] dark:text-slate-300">
            {fmtText(st.pageOfFmt, { page: safeCurrentPage, total: totalPages })}
          </span>
          <button
            type="button"
            disabled={safeCurrentPage >= totalPages}
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            className="px-2.5 py-1 rounded-lg border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#221912] dark:text-slate-200 font-semibold disabled:opacity-40 flex items-center gap-1"
          >
            {st.nextBtn} <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Doctor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="doctors-grid">
        {paginatedDoctors.map(doctor => {
          const isComparing = comparisonDoctorIds.includes(doctor.id);
          const specDetails = getSpecialtyDetails(doctor.specialtyId, currentLanguage, doctor.specialtyName, '');
          const translatedSlot = translateTimeSlot(doctor.nextSlot, currentLanguage);
          const translatedQual = translateQualification(doctor.qualification, currentLanguage);
          const translatedLangs = translateLanguages(doctor.languages, currentLanguage);

          return (
            <div
              key={doctor.id}
              className="bg-[#fffdf9] dark:bg-[#13182b]/95 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                {/* Header row: Specialty & Compare checkbox */}
                <div className="flex items-center justify-between text-xs mb-3 gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-200 font-medium text-[11px] truncate">
                    {specDetails.name}
                  </span>
                  <label className="flex items-center gap-1.5 cursor-pointer text-[#6d5948] dark:text-slate-400 hover:text-[#221912] select-none shrink-0">
                    <input
                      type="checkbox"
                      checked={isComparing}
                      onChange={() => toggleComparison(doctor.id)}
                      className="rounded border-[#d6c5ab] text-[#26336b] focus:ring-[#26336b]"
                    />
                    <span className="text-[11px] font-medium">{t ? t.compareBtn : 'Compare'}</span>
                  </label>
                </div>

                {/* Doctor Name & Qualifications */}
                <h3 className="font-bold text-base text-[#221912] dark:text-white">
                  {doctor.name}
                </h3>
                <p className="text-xs text-[#6d5948] dark:text-slate-400 mt-0.5">
                  {translatedQual}
                </p>

                {/* Metrics: Experience, Rating, Reviews */}
                <div className="mt-3 flex items-center gap-3 text-xs text-[#5d473a] dark:text-slate-300">
                  <div className="flex items-center gap-1 font-semibold font-mono text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{doctor.rating}</span>
                    <span className="text-[#8a7560] dark:text-slate-400 font-normal">({doctor.reviewCount})</span>
                  </div>
                  <span>•</span>
                  <span className="font-mono">
                    {doctor.experienceYears} {st.expYearsLabel}
                  </span>
                </div>

                {/* Fee and Next Slot */}
                <div className="mt-4 p-3 rounded-xl bg-[#f4ebd9]/60 dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6d5948] dark:text-slate-400">{t ? t.consultFee : 'Consultation Fee:'}</span>
                    {(() => {
                      const feeInfo = calculateDiscountedFee(doctor.consultationFee, activeSubscription);
                      return (
                        <span className="font-extrabold font-mono text-sm text-[#26336b] dark:text-indigo-300 tabular-nums">
                          {feeInfo.discountPercent > 0 && (
                            <span className="line-through text-xs font-normal text-[#8a7560] dark:text-slate-400 mr-1.5">
                              ₹{feeInfo.originalFee}
                            </span>
                          )}
                          <span>₹{feeInfo.finalFee}</span>
                          {feeInfo.discountPercent > 0 && (
                            <span className="ml-1.5 text-[11px] font-bold text-[#8a4626] dark:text-amber-300">
                              (-{feeInfo.discountPercent}%)
                            </span>
                          )}
                        </span>
                      );
                    })()}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6d5948] dark:text-slate-400">{t ? t.nextSlot : 'Next Available Slot:'}</span>
                    <span className="font-medium text-[#221912] dark:text-slate-200 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#8a4626] dark:text-amber-300" />
                      {translatedSlot}
                    </span>
                  </div>
                </div>

                {/* Languages spoken */}
                <div className="mt-3 flex items-center gap-1 text-[11px] text-[#6d5948] dark:text-slate-400">
                  <span>{st.languagesLabel}</span>
                  <span className="font-medium text-[#221912] dark:text-slate-300">
                    {translatedLangs}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-[#ebe0cd] dark:border-[#273154] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDoctorForProfile(doctor)}
                  className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-[#221912] dark:text-slate-300 bg-[#f4ebd9] dark:bg-[#181f36] hover:bg-[#e8dac0] dark:hover:bg-[#273154] transition text-center"
                >
                  {t ? t.viewProfileBtn : 'View Profile & Reviews'}
                </button>
                <button
                  type="button"
                  onClick={() => startBooking(doctor)}
                  className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-white bg-[#26336b] hover:bg-[#1d2754] shadow-xs transition text-center active:scale-95"
                >
                  {t ? t.bookSlotBtn : 'Book Slot'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredDoctors.length === 0 && (
        <div className="text-center py-12 bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154]">
          <p className="text-[#6d5948] dark:text-slate-400 text-sm">
            {st.zeroDoctorsFound}
          </p>
        </div>
      )}

      {/* Bottom Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={safeCurrentPage <= 1}
            onClick={() => {
              setCurrentPage(p => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#13182b] text-xs font-semibold text-[#221912] dark:text-slate-200 disabled:opacity-40 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> {st.prevBtn}
          </button>
          <span className="px-3 py-1.5 rounded-xl bg-[#edf0fb] dark:bg-[#1e2647] border border-[#b7c2ef] dark:border-[#3c4a7d] text-xs font-bold font-mono text-[#26336b] dark:text-indigo-200">
            {fmtText(st.pageOfFmt, { page: safeCurrentPage, total: totalPages })}
          </span>
          <button
            type="button"
            disabled={safeCurrentPage >= totalPages}
            onClick={() => {
              setCurrentPage(p => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#13182b] text-xs font-semibold text-[#221912] dark:text-slate-200 disabled:opacity-40 flex items-center gap-1"
          >
            {st.nextBtn} <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* My Bookings Drawer/Modal */}
      {isMyBookingsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="my-bookings-modal"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-2xl rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
            <div className="bg-[#f4ebd9]/70 dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-[#221912] dark:text-white">
                  My Scheduled Consultations ({appointments.length})
                </h3>
                <p className="text-xs text-[#6d5948] dark:text-slate-400">
                  View active video/chat consultation slots or cancel bookings.
                </p>
              </div>
              <button
                onClick={() => setIsMyBookingsOpen(false)}
                className="p-1.5 text-[#6d5948] hover:text-[#221912] dark:hover:text-slate-200 rounded-lg hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3 max-h-[65vh] overflow-y-auto">
              {appointments.length === 0 ? (
                <div className="text-center py-8 space-y-3 text-xs text-[#6d5948] dark:text-slate-400">
                  <Calendar className="w-10 h-10 text-[#26336b] dark:text-indigo-300 mx-auto opacity-75" />
                  <p>No active consultations scheduled yet. Book a doctor slot to see it saved here.</p>
                </div>
              ) : (
                appointments.map(appt => (
                  <div
                    key={appt.ref}
                    className="p-4 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36] space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-200">
                          {appt.ref}
                        </span>
                        <h4 className="font-bold text-sm text-[#221912] dark:text-white mt-1">
                          {appt.doctorName}
                        </h4>
                        <div className="text-[11px] text-[#8a4626] dark:text-amber-300 font-semibold">
                          {appt.specialtyName} · ₹{appt.fee}
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="font-bold text-[#26336b] dark:text-indigo-300">{appt.slot}</div>
                        <div className="text-[10px] text-[#6d5948] dark:text-slate-400">
                          Patient: {appt.patientName} ({appt.patientAge}y)
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#ebe0cd] dark:border-[#273154]">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveCallRef(prev => (prev === appt.ref ? null : appt.ref))}
                          className="px-3 py-1.5 rounded-lg bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold flex items-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>{activeCallRef === appt.ref ? 'Waiting Room Ready ✓' : 'Join Video / Chat Room'}</span>
                        </button>

                        {onMarkBookedAppointmentMissed && (
                          <button
                            type="button"
                            onClick={() => {
                              onMarkBookedAppointmentMissed({
                                ref: appt.ref,
                                doctorName: appt.doctorName,
                                specialtyId: appt.specialtyId,
                                specialtyName: appt.specialtyName,
                                slot: appt.slot,
                              });
                              setIsMyBookingsOpen(false);
                              onOpenPrivacyReminders?.();
                            }}
                            className="px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 font-semibold flex items-center gap-1"
                          >
                            <BellRing className="w-3.5 h-3.5" />
                            <span>Mark Missed &amp; Reschedule</span>
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setAppointments(prev => prev.filter(x => x.ref !== appt.ref))}
                        className="px-3 py-1.5 rounded-lg text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-semibold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Drawer/Modal (2 or 3 doctors) */}
      {isComparingOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-4xl rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
            <div className="bg-[#f4ebd9]/70 dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-[#221912] dark:text-white">
                  {st.compareModalTitle}
                </h3>
                <p className="text-xs text-[#6d5948] dark:text-slate-400">
                  {st.compareModalSub}
                </p>
              </div>
              <button
                onClick={() => setIsComparingOpen(false)}
                className="p-1.5 text-[#6d5948] hover:text-[#221912] dark:hover:text-slate-200 rounded-lg hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-x-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-[500px]">
                {comparedDoctors.map(doc => {
                  const specDetails = getSpecialtyDetails(doc.specialtyId, currentLanguage, doc.specialtyName, '');
                  const translatedSlot = translateTimeSlot(doc.nextSlot, currentLanguage);
                  const translatedQual = translateQualification(doc.qualification, currentLanguage);
                  const translatedLangs = translateLanguages(doc.languages, currentLanguage);

                  return (
                    <div
                      key={doc.id}
                      className="p-4 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36] space-y-4"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#26336b] dark:text-indigo-300 uppercase tracking-wide">
                          {specDetails.name}
                        </div>
                        <h4 className="font-bold text-base text-[#221912] dark:text-white mt-0.5">
                          {doc.name}
                        </h4>
                        <p className="text-xs text-[#6d5948] dark:text-slate-400">{translatedQual}</p>
                      </div>

                      <div className="space-y-2 text-xs divide-y divide-[#ebe0cd] dark:divide-[#273154]">
                        <div className="pt-2 flex justify-between">
                          <span className="text-[#6d5948] dark:text-slate-400">{t ? t.consultFee : 'Consultation Fee:'}</span>
                          <span className="font-extrabold font-mono text-sm text-[#26336b] dark:text-indigo-300 tabular-nums">
                            ₹{calculateDiscountedFee(doc.consultationFee, activeSubscription).finalFee}
                          </span>
                        </div>
                        <div className="pt-2 flex justify-between">
                          <span className="text-[#6d5948] dark:text-slate-400">{st.experienceLabel}</span>
                          <span className="font-semibold text-[#221912] dark:text-slate-200">
                            {doc.experienceYears} {st.yearsUnit}
                          </span>
                        </div>
                        <div className="pt-2 flex justify-between">
                          <span className="text-[#6d5948] dark:text-slate-400">{st.ratingReviewsLabel}</span>
                          <span className="font-semibold text-amber-500 flex items-center gap-1">
                            ★ {doc.rating} ({doc.reviewCount})
                          </span>
                        </div>
                        <div className="pt-2 flex justify-between">
                          <span className="text-[#6d5948] dark:text-slate-400">{t ? t.nextSlot : 'Next Slot:'}</span>
                          <span className="font-semibold text-[#221912] dark:text-slate-200">
                            {translatedSlot}
                          </span>
                        </div>
                        <div className="pt-2 flex justify-between">
                          <span className="text-[#6d5948] dark:text-slate-400">{st.languagesLabel}</span>
                          <span className="font-medium text-[#221912] dark:text-slate-300">
                            {translatedLangs}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setIsComparingOpen(false);
                          startBooking(doc);
                        }}
                        className="w-full py-2 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold text-xs rounded-xl shadow-xs transition"
                      >
                        {fmtText(st.bookDoctorFmt, { name: doc.name })}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 bg-[#f4ebd9]/60 dark:bg-[#181f36] border-t border-[#e2d5c0] dark:border-[#273154] flex justify-between items-center text-xs">
              <button
                onClick={() => setComparisonDoctorIds([])}
                className="text-rose-600 hover:underline font-medium"
              >
                {st.clearComparisons}
              </button>
              <button
                onClick={() => setIsComparingOpen(false)}
                className="px-4 py-2 bg-[#26336b] text-white rounded-lg font-medium"
              >
                {st.doneBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Profile & Reviews Modal */}
      {selectedDoctorForProfile && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-2xl rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
            <div className="bg-[#f4ebd9]/70 dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-[#26336b] dark:text-indigo-300 uppercase tracking-wide">
                  {getSpecialtyDetails(selectedDoctorForProfile.specialtyId, currentLanguage, selectedDoctorForProfile.specialtyName, '').name}
                </span>
                <h3 className="font-bold text-lg text-[#221912] dark:text-white">
                  {selectedDoctorForProfile.name}
                </h3>
                <p className="text-xs text-[#6d5948] dark:text-slate-400">
                  {translateQualification(selectedDoctorForProfile.qualification, currentLanguage)}
                </p>
              </div>
              <button
                onClick={() => setSelectedDoctorForProfile(null)}
                className="p-1.5 text-[#6d5948] hover:text-[#221912] dark:hover:text-slate-200 rounded-lg hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Profile Overview */}
              <div className="grid grid-cols-3 gap-3 p-3.5 bg-[#f4ebd9]/50 dark:bg-[#181f36] rounded-xl text-center text-xs">
                <div>
                  <div className="text-[#6d5948] dark:text-slate-400 font-medium">{st.experienceLabel.replace(/:$/, '')}</div>
                  <div className="text-base font-bold font-mono text-[#221912] dark:text-white mt-0.5">
                    {selectedDoctorForProfile.experienceYears} {st.yearsUnit}
                  </div>
                </div>
                <div>
                  <div className="text-[#6d5948] dark:text-slate-400 font-medium">{st.feeLabel}</div>
                  <div className="text-base font-bold font-mono text-[#26336b] dark:text-indigo-300 mt-0.5 tabular-nums">
                    ₹{calculateDiscountedFee(selectedDoctorForProfile.consultationFee, activeSubscription).finalFee}
                  </div>
                </div>
                <div>
                  <div className="text-[#6d5948] dark:text-slate-400 font-medium">{st.ratingLabel}</div>
                  <div className="text-base font-bold font-mono text-amber-500 mt-0.5">
                    ★ {selectedDoctorForProfile.rating}
                  </div>
                </div>
              </div>

              {/* Patient Feedback Reviews Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-sm text-[#221912] dark:text-white flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                    {fmtText(st.patientReviewsFmt, { count: selectedDoctorForProfile.reviews.length })}
                  </h4>

                  <div className="flex items-center gap-1 text-xs">
                    <ArrowUpDown className="w-3.5 h-3.5 text-[#8a7560]" />
                    <span className="text-[#6d5948] dark:text-slate-400">{st.sortLabel}</span>
                    <button
                      onClick={() => setReviewSort('rating')}
                      className={`px-2 py-0.5 rounded font-medium ${
                        reviewSort === 'rating'
                          ? 'bg-[#edf0fb] text-[#26336b] dark:bg-[#1e2647] dark:text-indigo-200'
                          : 'text-[#6d5948] dark:text-slate-400 hover:bg-black/5'
                      }`}
                    >
                      {st.highestRating}
                    </button>
                    <button
                      onClick={() => setReviewSort('date')}
                      className={`px-2 py-0.5 rounded font-medium ${
                        reviewSort === 'date'
                          ? 'bg-[#edf0fb] text-[#26336b] dark:bg-[#1e2647] dark:text-indigo-200'
                          : 'text-[#6d5948] dark:text-slate-400 hover:bg-black/5'
                      }`}
                    >
                      {st.mostRecent}
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {sortedReviews.map(rev => (
                    <div
                      key={rev.id}
                      className="p-3.5 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36] text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#221912] dark:text-slate-200">
                          {rev.author}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-amber-500">★ {rev.rating}/5</span>
                          <span className="text-[#8a7560] dark:text-slate-400">{rev.date}</span>
                        </div>
                      </div>
                      <p className="text-[#5d473a] dark:text-slate-300 italic">
                        "{rev.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#f4ebd9]/60 dark:bg-[#181f36] border-t border-[#e2d5c0] dark:border-[#273154] flex justify-end gap-3">
              <button
                onClick={() => setSelectedDoctorForProfile(null)}
                className="px-4 py-2 border border-[#d6c5ab] dark:border-[#323f6b] text-[#5d473a] dark:text-slate-300 rounded-xl text-xs font-semibold"
              >
                {st.closeBtn}
              </button>
              <button
                onClick={() => {
                  const doc = selectedDoctorForProfile;
                  setSelectedDoctorForProfile(null);
                  startBooking(doc);
                }}
                className="px-5 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white rounded-xl text-xs font-semibold shadow-xs"
              >
                {fmtText(st.bookConsultFeeFmt, {
                  fee: calculateDiscountedFee(selectedDoctorForProfile.consultationFee, activeSubscription).finalFee,
                })}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5-Step Booking Modal per Spec */}
      {bookingStep !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-xl rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
            {/* Step Indicator Header */}
            <div className="bg-[#f4ebd9]/70 dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase text-[#26336b] dark:text-indigo-300 tracking-wider">
                  {fmtText(st.stepOf5Fmt, { step: bookingStep })}
                </div>
                <h3 className="font-bold text-base text-[#221912] dark:text-white">
                  {bookingStep === 1 && st.step1Title}
                  {bookingStep === 2 && st.step2Title}
                  {bookingStep === 3 && st.step3Title}
                  {bookingStep === 4 && st.step4Title}
                  {bookingStep === 5 && st.step5Title}
                </h3>
              </div>
              <button
                onClick={() => setBookingStep(null)}
                className="p-1.5 text-[#6d5948] hover:text-[#221912] dark:hover:text-slate-200 rounded-lg hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step 1: Choose Specialty */}
            {bookingStep === 1 && (
              <div className="p-6 space-y-4">
                <p className="text-xs text-[#6d5948] dark:text-slate-400">
                  {st.step1Prompt}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
                  {ALL_SPECIALTIES.map(spec => {
                    const specDetails = getSpecialtyDetails(spec.id, currentLanguage, spec.name, spec.description);
                    return (
                      <button
                        key={spec.id}
                        onClick={() => {
                          setBookingSpecialty(spec);
                          setBookingStep(2);
                        }}
                        className={`p-3 rounded-xl border text-left transition flex items-start justify-between ${
                          bookingSpecialty?.id === spec.id
                            ? 'border-[#26336b] bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-white font-semibold'
                            : 'border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b] bg-[#fffdf9] dark:bg-[#181f36] text-[#221912] dark:text-slate-200'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-bold">{specDetails.name}</div>
                          <div className="text-[11px] text-[#6d5948] dark:text-slate-400 line-clamp-1">{specDetails.description}</div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#8a7560] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Choose Doctor */}
            {bookingStep === 2 && (
              <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#6d5948] dark:text-slate-400">
                    {st.specialtyLabel}{' '}
                    <strong className="text-[#221912] dark:text-slate-200">
                      {bookingSpecialty ? getSpecialtyDetails(bookingSpecialty.id, currentLanguage, bookingSpecialty.name, '').name : ''}
                    </strong>
                  </span>
                  <button
                    onClick={() => {
                      setBookingDocSearch('');
                      setBookingStep(1);
                    }}
                    className="text-[#26336b] dark:text-indigo-300 hover:underline font-semibold"
                  >
                    {st.changeSpecialty}
                  </button>
                </div>

                <input
                  type="text"
                  value={bookingDocSearch}
                  onChange={e => setBookingDocSearch(e.target.value)}
                  placeholder={st.filterDoctorsPlaceholder}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#0e1222] text-[#221912] dark:text-white"
                />

                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {SAMPLE_DOCTORS.filter(
                    d =>
                      (!bookingSpecialty || d.specialtyId === bookingSpecialty.id) &&
                      (!bookingDocSearch.trim() ||
                        d.name.toLowerCase().includes(bookingDocSearch.toLowerCase()) ||
                        d.qualification.toLowerCase().includes(bookingDocSearch.toLowerCase()))
                  ).map(doc => {
                    const translatedQual = translateQualification(doc.qualification, currentLanguage);
                    const translatedSlot = translateTimeSlot(doc.nextSlot, currentLanguage);
                    return (
                      <div
                        key={doc.id}
                        onClick={() => {
                          setBookingDoctor(doc);
                          setBookingSlot(doc.nextSlot);
                          setBookingStep(3);
                        }}
                        className="p-3.5 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36] hover:border-[#26336b] cursor-pointer transition flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-sm text-[#221912] dark:text-white">{doc.name}</div>
                          <div className="text-xs text-[#6d5948] dark:text-slate-400">{translatedQual} · {doc.experienceYears} {st.yearsUnit}</div>
                          <div className="mt-1 text-xs text-amber-500 font-semibold">★ {doc.rating} ({doc.reviewCount})</div>
                        </div>
                        <div className="text-right">
                          <div className="font-extrabold font-mono text-[#26336b] dark:text-indigo-300 text-sm tabular-nums">
                            ₹{calculateDiscountedFee(doc.consultationFee, activeSubscription).finalFee}
                          </div>
                          <div className="text-[11px] text-[#8a7560] dark:text-slate-400 mt-1">{translatedSlot}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 3: Choose Time Slot */}
            {bookingStep === 3 && (
              <div className="p-6 space-y-4">
                <div className="p-3 bg-[#edf0fb] dark:bg-[#1e2647] border border-[#b7c2ef] dark:border-[#3c4a7d] rounded-xl text-xs flex justify-between items-center">
                  <div>
                    <span className="text-[#6d5948] dark:text-slate-400">{st.selectedDoctorLabel}</span>
                    <div className="font-bold text-[#221912] dark:text-white">{bookingDoctor?.name}</div>
                    <div className="text-[11px] text-[#26336b] dark:text-indigo-200 tabular-nums">
                      {bookingDoctor ? getSpecialtyDetails(bookingDoctor.specialtyId, currentLanguage, bookingDoctor.specialtyName, '').name : ''} · {t ? t.consultFee : 'Fee:'} ₹{bookingDoctor ? calculateDiscountedFee(bookingDoctor.consultationFee, activeSubscription).finalFee : 0}
                    </div>
                  </div>
                  <button onClick={() => setBookingStep(2)} className="text-xs text-[#26336b] dark:text-indigo-300 hover:underline font-semibold">
                    {st.changeBtn}
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5d473a] dark:text-slate-300 mb-2">
                    {st.availableSlotsLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {[
                      bookingDoctor?.nextSlot || 'Today, 2:30 PM',
                      'Today, 4:00 PM',
                      'Today, 6:30 PM',
                      'Tomorrow, 10:00 AM',
                      'Tomorrow, 11:30 AM',
                      'Tomorrow, 4:15 PM',
                    ].map(slot => {
                      const displayedSlot = translateTimeSlot(slot, currentLanguage);
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setBookingSlot(slot)}
                          className={`p-2.5 rounded-xl border text-center transition font-medium ${
                            bookingSlot === slot
                              ? 'bg-[#26336b] text-white border-[#26336b] font-bold shadow-xs'
                              : 'bg-[#fffdf9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b] text-[#221912] dark:text-slate-200'
                          }`}
                        >
                          {displayedSlot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex justify-between items-center">
                  <button
                    onClick={() => setBookingStep(2)}
                    className="text-xs text-[#6d5948] dark:text-slate-400 hover:underline"
                  >
                    ← {st.backBtn}
                  </button>
                  <button
                    onClick={() => setBookingStep(4)}
                    disabled={!bookingSlot}
                    className="px-5 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-semibold rounded-xl shadow-xs disabled:opacity-50"
                  >
                    {st.continuePatientBtn}
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Patient Details */}
            {bookingStep === 4 && (
              <form
                onSubmit={e => {
                  e.preventDefault();
                  handleConfirmBooking();
                }}
                className="p-6 space-y-4 text-xs"
              >
                <div>
                  <label className="block font-semibold text-[#5d473a] dark:text-slate-300 mb-1">
                    {st.patientNameLabel} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={e => setPatientName(e.target.value)}
                    placeholder={st.fullNamePlaceholder}
                    className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#0e1222] text-[#221912] dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#5d473a] dark:text-slate-300 mb-1">
                    {st.patientAgeLabel} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="125"
                    value={patientAge}
                    onChange={e => setPatientAge(e.target.value)}
                    placeholder={st.ageFieldLabel}
                    className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#0e1222] text-[#221912] dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#5d473a] dark:text-slate-300 mb-1">
                    {st.visitReasonLabel} <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={visitReason}
                    onChange={e => setVisitReason(e.target.value)}
                    placeholder={st.visitReasonPlaceholder}
                    className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#0e1222] text-[#221912] dark:text-white"
                  />
                </div>

                <div className="p-3 bg-[#f4ebd9]/60 dark:bg-[#181f36] rounded-xl border border-[#e2d5c0] dark:border-[#273154] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[#6d5948] dark:text-slate-400">{st.doctorLabel}</span>
                    <span className="font-semibold text-[#221912] dark:text-slate-200">{bookingDoctor?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6d5948] dark:text-slate-400">{st.appointmentSlotLabel}</span>
                    <span className="font-semibold text-[#221912] dark:text-slate-200">
                      {bookingSlot ? translateTimeSlot(bookingSlot, currentLanguage) : ''}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6d5948] dark:text-slate-400">{t ? t.consultFee : 'Consultation Fee:'}</span>
                    <span className="font-bold font-mono text-[#26336b] dark:text-indigo-300 text-sm tabular-nums">
                      ₹{bookingDoctor ? calculateDiscountedFee(bookingDoctor.consultationFee, activeSubscription).finalFee : 0}
                    </span>
                  </div>
                </div>

                <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                  <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <span>
                    <strong>{st.prototypePaymentTitle}</strong>{' '}
                    {st.prototypePaymentBody}
                  </span>
                </div>

                <div className="pt-2 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => setBookingStep(3)}
                    className="text-[#6d5948] dark:text-slate-400 hover:underline"
                  >
                    ← {st.backBtn}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold rounded-xl shadow-xs"
                  >
                    {st.confirmGenerateBtn}
                  </button>
                </div>
              </form>
            )}

            {/* Step 5: Confirmation */}
            {bookingStep === 5 && (
              <div className="p-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <div>
                  <h4 className="text-lg font-bold text-[#221912] dark:text-white">
                    {st.appointmentConfirmedTitle}
                  </h4>
                  <p className="text-xs text-[#6d5948] dark:text-slate-400 mt-1">
                    {st.appointmentConfirmedSub}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#edf0fb]/80 dark:bg-[#181f36] border border-[#b7c2ef] dark:border-[#3c4a7d] text-xs space-y-2 text-left max-w-sm mx-auto">
                  <div className="flex justify-between items-center border-b border-[#b7c2ef]/60 dark:border-[#273154] pb-2">
                    <span className="text-[#6d5948] dark:text-slate-400">{st.bookingRefLabel}</span>
                    <span className="font-mono font-bold text-[#26336b] dark:text-indigo-200 text-sm">
                      {bookingRefNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6d5948] dark:text-slate-400">{st.doctorLabel}</span>
                    <span className="font-semibold text-[#221912] dark:text-slate-200">{bookingDoctor?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6d5948] dark:text-slate-400">{st.specialtyLabel}</span>
                    <span className="font-semibold text-[#221912] dark:text-slate-200">
                      {bookingDoctor ? getSpecialtyDetails(bookingDoctor.specialtyId, currentLanguage, bookingDoctor.specialtyName, '').name : ''}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6d5948] dark:text-slate-400">{st.appointmentSlotLabel}</span>
                    <span className="font-semibold text-[#221912] dark:text-slate-200">
                      {bookingSlot ? translateTimeSlot(bookingSlot, currentLanguage) : ''}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6d5948] dark:text-slate-400">{st.patientLabel}</span>
                    <span className="font-semibold text-[#221912] dark:text-slate-200">
                      {patientName} ({patientAge} {st.yearsUnit})
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-[#b7c2ef]/60 dark:border-[#273154] pt-2">
                    <span className="font-bold text-[#221912] dark:text-slate-300">{t ? t.consultFee : 'Consultation Fee:'}</span>
                    <span className="font-extrabold font-mono text-base text-[#26336b] dark:text-indigo-300 tabular-nums">
                      ₹{bookingDoctor ? calculateDiscountedFee(bookingDoctor.consultationFee, activeSubscription).finalFee : 0}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-[#8a7560] dark:text-slate-400">
                  {st.noPaymentNote}
                </p>

                <div className="pt-2 flex justify-center gap-2">
                  <button
                    onClick={() => {
                      setBookingStep(null);
                      setIsMyBookingsOpen(true);
                    }}
                    className="px-4 py-2.5 border border-[#b7c2ef] dark:border-[#3c4a7d] text-[#26336b] dark:text-indigo-200 font-semibold text-xs rounded-xl"
                  >
                    View My Bookings
                  </button>
                  <button
                    onClick={() => setBookingStep(null)}
                    className="px-6 py-2.5 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold text-xs rounded-xl shadow-xs"
                  >
                    {st.doneBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
