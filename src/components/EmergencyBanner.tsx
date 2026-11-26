import React, { useEffect, useState } from 'react';
import {
  PhoneCall,
  ShieldAlert,
  HeartHandshake,
  AlertTriangle,
  Ambulance,
  Clock,
  Video,
  QrCode,
  X,
  ExternalLink,
} from 'lucide-react';
import { Translations } from '../utils/translations';
import {
  EXTERNAL_AMBULANCE_HELPLINES,
  EXPIRY_UPDATED_EVENT,
  readStoredExpirySummary,
  StoredExpirySummary,
} from '../utils/privacyAndReminders';

interface EmergencyBannerProps {
  onOpenDistressModal?: () => void;
  onOpenExpiryReminder?: () => void;
  isExpiryReminderActive?: boolean;
  showExpiryActions?: boolean;
  t?: Translations;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({
  onOpenDistressModal,
  onOpenExpiryReminder,
  isExpiryReminderActive = false,
  showExpiryActions = true,
  t,
}) => {
  const [isHelplinesModalOpen, setIsHelplinesModalOpen] = useState(false);
  const [expirySummary, setExpirySummary] = useState<StoredExpirySummary>(() =>
    readStoredExpirySummary()
  );

  useEffect(() => {
    const refresh = () => setExpirySummary(readStoredExpirySummary());
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener(EXPIRY_UPDATED_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(EXPIRY_UPDATED_EVENT, refresh);
    };
  }, []);

  return (
    <>
      <div className="relative z-40">
        {/* 1. Universal Emergency & External Ambulance Helpline Line */}
        <div
          data-testid="emergency-line"
          className="bg-linear-to-r from-red-800 via-rose-800 to-red-900 text-white shadow-md text-xs sm:text-sm"
        >
          <div className="max-w-7xl mx-auto px-4 py-2 sm:py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2">
            <div className="flex items-start sm:items-center gap-2 font-medium leading-snug">
              <ShieldAlert className="w-4 h-4 shrink-0 text-amber-300 mt-0.5 sm:mt-0" />
              <span>
                {t
                  ? t.emergencyAlert
                  : 'Medical Emergency? Signs: Chest pain, breathing difficulty, stroke signs, severe bleeding.'}{' '}
                · External Govt. Ambulance Helplines (Not AarogyaBharat): 108 / 102 / 112
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="tel:108"
                data-testid="emergency-ambulance-108-link"
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-300 hover:bg-amber-200 text-red-950 font-extrabold rounded shadow-sm transition-transform active:scale-95"
                title="External Govt. Emergency Ambulance Service (Not AarogyaBharat)"
              >
                <Ambulance className="w-3.5 h-3.5 shrink-0" />
                <span>{t ? t.ambulance : 'Ambulance: 108'} (Ext.)</span>
              </a>

              <a
                href="tel:102"
                data-testid="emergency-maternal-102-link"
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-950/80 hover:bg-red-950 text-white font-semibold rounded border border-white/25 transition"
                title="External Free Pregnancy & Newborn Ambulance Helpline (Janani Express 102)"
              >
                <Ambulance className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>Pregnancy Ambulance: 102</span>
              </a>

              <a
                href="tel:112"
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-white text-red-800 hover:bg-red-50 font-bold rounded shadow-sm transition-transform active:scale-95"
                title="National Unified Emergency Number (All India)"
              >
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span>{t ? t.callEmergency : 'Call 112'}</span>
              </a>

              <button
                type="button"
                data-testid="all-external-helplines-btn"
                onClick={() => setIsHelplinesModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/15 hover:bg-white/25 text-white font-semibold rounded border border-white/25 transition"
                title="View all external ambulance & govt. emergency helpline numbers"
              >
                <ExternalLink className="w-3 h-3 text-amber-200 shrink-0" />
                <span>All Helplines</span>
              </button>

              <button
                type="button"
                onClick={onOpenDistressModal}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/20 hover:bg-white/30 text-white font-medium rounded backdrop-blur-xs transition"
                title="Mental Health & Crisis Helpline (Tele-MANAS)"
              >
                <HeartHandshake className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                <span>{t ? t.teleManas : 'Tele-MANAS: 14416'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2. Prominent Red "Expiry Date Reminder" Line Directly Under the Emergency / Ambulance Bar */}
        <div
          data-testid="expiry-under-emergency-line"
          className="bg-linear-to-r from-red-600 via-rose-600 to-red-700 text-white border-t border-white/25 border-b-2 border-red-950/35 shadow-sm"
        >
          <div className="max-w-7xl mx-auto px-4 py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white text-red-700 font-extrabold text-xs sm:text-sm uppercase tracking-wide shadow-xs shrink-0">
                <Clock className="w-4 h-4 shrink-0" />
                <span>Expiry Date Reminder</span>
              </span>

              <span className="text-sm sm:text-base font-bold leading-snug text-white">
                Check medicine expiry dates — make a video or upload a video before taking any dose.
              </span>

              {expirySummary.total > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/25 border border-white/25 font-mono text-xs font-bold text-amber-200">
                  {expirySummary.expiredCount > 0 ? (
                    <span className="text-amber-300">
                      {expirySummary.expiredCount} Expired!
                    </span>
                  ) : expirySummary.expiringSoonCount > 0 ? (
                    <span className="text-amber-200">
                      {expirySummary.expiringSoonCount} Expiring Soon
                    </span>
                  ) : (
                    <span>{expirySummary.total} Tracked</span>
                  )}
                  {expirySummary.nextExpiringName && expirySummary.nextExpiringDate && (
                    <span className="hidden md:inline text-red-100 font-normal">
                      · Next: {expirySummary.nextExpiringName} ({expirySummary.nextExpiringDate})
                    </span>
                  )}
                </span>
              )}
            </div>

            {showExpiryActions && onOpenExpiryReminder && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="expiry-line-reminder-btn"
                  onClick={onOpenExpiryReminder}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm shadow-sm transition active:scale-95 ${
                    isExpiryReminderActive
                      ? 'bg-amber-300 text-red-950 ring-2 ring-white'
                      : 'bg-white hover:bg-amber-100 text-red-700'
                  }`}
                >
                  <Video className="w-4 h-4 shrink-0" />
                  <span>
                    {isExpiryReminderActive
                      ? 'Expiry Date Reminder Open ✓'
                      : 'Expiry Date Reminder (Make / Upload Video) →'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* External Ambulance & Public Emergency Helplines Modal */}
      {isHelplinesModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="external-helplines-modal"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-xl rounded-3xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
            <div className="bg-red-700 text-white px-6 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Ambulance className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg">
                    External Ambulance &amp; Emergency Helplines
                  </h3>
                  <p className="text-xs text-red-100">
                    Official public emergency dispatch numbers (not operated by AarogyaBharat).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsHelplinesModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 text-white"
                aria-label="Close helplines modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[68vh] overflow-y-auto">
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200">
                <strong>Direct External Dispatch:</strong> These toll-free numbers connect straight to government &amp; emergency ambulance control rooms across India — not AarogyaBharat&apos;s consultation desk.
              </div>

              {EXTERNAL_AMBULANCE_HELPLINES.map(line => (
                <div
                  key={line.id}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    line.urgent
                      ? 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200 dark:border-rose-900'
                      : 'bg-[#fffdf9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-extrabold text-red-700 dark:text-rose-300">
                        {line.number}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#f4ebd9] dark:bg-[#232c4d] text-[#8a4626] dark:text-amber-300 text-[10px] font-bold uppercase">
                        {line.badge}
                      </span>
                    </div>
                    <div className="font-bold text-xs sm:text-sm text-[#251b14] dark:text-white">
                      {line.label}
                    </div>
                    <p className="text-xs text-[#5a4638] dark:text-slate-300 leading-relaxed">
                      {line.description}
                    </p>
                  </div>

                  <a
                    href={`tel:${line.number}`}
                    className="px-4 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-extrabold whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Dial {line.number}</span>
                  </a>
                </div>
              ))}
            </div>

            <div className="px-5 py-3.5 bg-[#f4ebd9]/60 dark:bg-[#181f36] border-t border-[#e2d5c0] dark:border-[#273154] flex justify-end">
              <button
                type="button"
                onClick={() => setIsHelplinesModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#26336b] text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
