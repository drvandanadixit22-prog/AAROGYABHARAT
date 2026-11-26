export interface PrivacySettings {
  hideSensitiveOnScreen: boolean;
  doctorOnlyConsent: boolean;
  appointmentRemindersEnabled: boolean;
  pregnancyCareNotifications: boolean;
}

export type ReminderCategory = 'pregnancy' | 'appointment' | 'followup' | 'vaccination';
export type ReminderStatus = 'upcoming' | 'missed' | 'rescheduled' | 'completed';
export type VisitMode = 'Online Video' | 'Clinic Visit' | 'Home Visit';

export interface CareReminder {
  id: string;
  title: string;
  category: ReminderCategory;
  specialtyId: string;
  specialtyName: string;
  doctorName: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // e.g. "10:30 AM"
  status: ReminderStatus;
  visitType: VisitMode;
  notes: string;
  isPregnancyRelated?: boolean;
  bookedRef?: string;
}

export const STORAGE_PRIVACY_KEY = 'aarogya_privacy_v1';
export const STORAGE_CARE_REMINDERS_KEY = 'aarogya_care_reminders_v1';
export const STORAGE_EXPIRY_REMINDERS_KEY = 'aarogya_expiry_reminders_v1';
export const EXPIRY_UPDATED_EVENT = 'aarogya-expiry-updated';

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  hideSensitiveOnScreen: false,
  doctorOnlyConsent: true,
  appointmentRemindersEnabled: true,
  pregnancyCareNotifications: true,
};

export interface ExternalHelpline {
  id: string;
  number: string;
  label: string;
  description: string;
  badge: string;
  urgent?: boolean;
}

export const EXTERNAL_AMBULANCE_HELPLINES: ExternalHelpline[] = [
  {
    id: 'ambulance-108',
    number: '108',
    label: '108 Emergency Ambulance (External Govt. / EMRI)',
    description:
      'Free 24/7 emergency ambulance, accident trauma, cardiac & critical care transport across India. Not operated by AarogyaBharat.',
    badge: 'Ambulance · Free 24/7',
    urgent: true,
  },
  {
    id: 'maternal-102',
    number: '102',
    label: '102 Pregnancy Ambulance (Janani Express — Free Govt. Service)',
    description:
      'Dedicated external free ambulance helpline for pregnant women, labour emergencies, and newborn baby hospital transport.',
    badge: 'Pregnancy & Baby Ambulance',
    urgent: true,
  },
  {
    id: 'erss-112',
    number: '112',
    label: '112 National Emergency Response (ERSS India)',
    description:
      'Single pan-India external emergency helpline dispatching nearest ambulance, police, and rescue services.',
    badge: 'All-in-One Emergency',
    urgent: true,
  },
  {
    id: 'health-104',
    number: '104',
    label: '104 State Health & Medical Advice Helpline',
    description:
      'External public health helpline for non-emergency doctor advice, fever triage, and pregnancy care guidance.',
    badge: 'Govt. Health Helpline',
  },
  {
    id: 'telemanas-14416',
    number: '14416',
    label: '14416 / 1800-891-4416 Tele-MANAS Crisis Line',
    description:
      'Free 24/7 Ministry of Health mental health & emotional distress support in 20+ Indian languages.',
    badge: 'Mental Health 24/7',
  },
];

export function loadPrivacySettings(): PrivacySettings {
  if (typeof window === 'undefined') return DEFAULT_PRIVACY_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_PRIVACY_KEY);
    if (raw) {
      return { ...DEFAULT_PRIVACY_SETTINGS, ...(JSON.parse(raw) as Partial<PrivacySettings>) };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PRIVACY_SETTINGS;
}

export function savePrivacySettings(settings: PrivacySettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_PRIVACY_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function getOffsetDateIso(offsetDays: number, referenceDate: Date = new Date()): string {
  const copy = new Date(referenceDate);
  copy.setDate(copy.getDate() + offsetDays);
  const year = copy.getFullYear();
  const month = String(copy.getMonth() + 1).padStart(2, '0');
  const day = String(copy.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function buildDefaultPregnancyReminders(referenceDate: Date = new Date()): CareReminder[] {
  return [
    {
      id: 'rem-anc-missed',
      title: 'Prenatal ANC Checkup & BP Screening',
      category: 'pregnancy',
      specialtyId: 'gynecology',
      specialtyName: 'Obstetrics & Gynecology (OB/GYN)',
      doctorName: 'Dr. Meera Kulkarni',
      scheduledDate: getOffsetDateIso(-1, referenceDate),
      scheduledTime: '10:30 AM',
      status: 'missed',
      visitType: 'Clinic Visit',
      notes: 'Routine blood pressure, hemoglobin, fetal heartbeat check, and iron-folic acid review.',
      isPregnancyRelated: true,
    },
    {
      id: 'rem-anc-upcoming',
      title: 'Prenatal Ultrasound & Gestational Check',
      category: 'pregnancy',
      specialtyId: 'gynecology',
      specialtyName: 'Obstetrics & Gynecology (OB/GYN)',
      doctorName: 'Dr. Kavita Joshi',
      scheduledDate: getOffsetDateIso(5, referenceDate),
      scheduledTime: '11:00 AM',
      status: 'upcoming',
      visitType: 'Clinic Visit',
      notes: 'Upcoming maternity milestone checkup so no prenatal visit is missed.',
      isPregnancyRelated: true,
    },
  ];
}

export function getInitialCareReminders(
  isPregnantOrNursing: boolean,
  referenceDate: Date = new Date()
): CareReminder[] {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_CARE_REMINDERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CareReminder[];
        if (Array.isArray(parsed)) {
          return syncPregnancyReminders(parsed, isPregnantOrNursing, referenceDate);
        }
      }
    } catch {
      // ignore
    }
  }

  const base: CareReminder[] = [
    {
      id: 'rem-routine-check',
      title: 'Follow-Up Preventive Health Check',
      category: 'followup',
      specialtyId: 'general-medicine',
      specialtyName: 'General Medicine / GP',
      doctorName: 'Dr. Rajeshwar Sharma',
      scheduledDate: getOffsetDateIso(2, referenceDate),
      scheduledTime: '04:00 PM',
      status: 'upcoming',
      visitType: 'Online Video',
      notes: 'General vitals & prescription review.',
      isPregnancyRelated: false,
    },
  ];

  return syncPregnancyReminders(base, isPregnantOrNursing, referenceDate);
}

export function syncPregnancyReminders(
  existing: CareReminder[],
  isPregnantOrNursing: boolean,
  referenceDate: Date = new Date()
): CareReminder[] {
  const normalized = evaluateMissedStatuses(existing, referenceDate);
  if (!isPregnantOrNursing) return normalized;

  const hasPregnancyReminder = normalized.some(r => r.isPregnancyRelated);
  if (hasPregnancyReminder) return normalized;

  return [...buildDefaultPregnancyReminders(referenceDate), ...normalized];
}

export function evaluateMissedStatuses(
  reminders: CareReminder[],
  referenceDate: Date = new Date()
): CareReminder[] {
  const todayIso = getOffsetDateIso(0, referenceDate);
  return reminders.map(rem => {
    if (rem.status === 'upcoming' && rem.scheduledDate && rem.scheduledDate < todayIso) {
      return { ...rem, status: 'missed' };
    }
    return rem;
  });
}

export function getReminderSummaryCounts(reminders: CareReminder[]): {
  missedCount: number;
  upcomingCount: number;
  pregnancyCount: number;
  missedReminders: CareReminder[];
  upcomingReminders: CareReminder[];
} {
  const missedReminders = reminders.filter(r => r.status === 'missed');
  const upcomingReminders = reminders.filter(
    r => r.status === 'upcoming' || r.status === 'rescheduled'
  );
  const pregnancyCount = reminders.filter(
    r => r.isPregnancyRelated && r.status !== 'completed'
  ).length;

  return {
    missedCount: missedReminders.length,
    upcomingCount: upcomingReminders.length,
    pregnancyCount,
    missedReminders,
    upcomingReminders,
  };
}

export interface StoredExpirySummary {
  total: number;
  expiredCount: number;
  expiringSoonCount: number;
  nextExpiringName?: string;
  nextExpiringDate?: string;
}

export function readStoredExpirySummary(referenceDate: Date = new Date()): StoredExpirySummary {
  if (typeof window === 'undefined') {
    return { total: 0, expiredCount: 0, expiringSoonCount: 0 };
  }
  try {
    const raw = localStorage.getItem(STORAGE_EXPIRY_REMINDERS_KEY);
    const items: { medicineName: string; expiryDate: string }[] = raw
      ? (JSON.parse(raw) as { medicineName: string; expiryDate: string }[])
      : [
          { medicineName: 'Paracetamol 500mg', expiryDate: '2027-11-30' },
          { medicineName: 'Amoxicillin 250mg', expiryDate: '2027-06-15' },
        ];

    if (!Array.isArray(items) || items.length === 0) {
      return { total: 0, expiredCount: 0, expiringSoonCount: 0 };
    }

    let expiredCount = 0;
    let expiringSoonCount = 0;
    let earliest: { medicineName: string; expiryDate: string; days: number } | null = null;

    for (const item of items) {
      const target = new Date(item.expiryDate);
      if (Number.isNaN(target.getTime())) continue;
      const days = Math.ceil((target.getTime() - referenceDate.getTime()) / (1000 * 60 * 60 * 24));
      if (days < 0) expiredCount += 1;
      else if (days <= 45) expiringSoonCount += 1;

      if (!earliest || days < earliest.days) {
        earliest = { medicineName: item.medicineName, expiryDate: item.expiryDate, days };
      }
    }

    return {
      total: items.length,
      expiredCount,
      expiringSoonCount,
      nextExpiringName: earliest?.medicineName,
      nextExpiringDate: earliest?.expiryDate,
    };
  } catch {
    return { total: 0, expiredCount: 0, expiringSoonCount: 0 };
  }
}

export function notifyExpiryRemindersUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EXPIRY_UPDATED_EVENT));
  }
}
