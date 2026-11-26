import React, { useState } from 'react';
import {
  CareReminder,
  PrivacySettings,
  ReminderCategory,
  VisitMode,
  getOffsetDateIso,
} from '../utils/privacyAndReminders';
import {
  ShieldCheck,
  Lock,
  EyeOff,
  BellRing,
  CalendarClock,
  AlertTriangle,
  Baby,
  CheckCircle2,
  Plus,
  Trash2,
  X,
  Stethoscope,
  Home,
  Video,
  Building2,
} from 'lucide-react';

interface PrivacyAndRemindersModalProps {
  isOpen: boolean;
  onClose: () => void;
  privacySettings: PrivacySettings;
  onUpdatePrivacy: (next: PrivacySettings) => void;
  isPregnantOrNursing: boolean;
  onTogglePregnancyMode: (enabled: boolean) => void;
  reminders: CareReminder[];
  onAddReminder: (reminder: Omit<CareReminder, 'id'>) => void;
  onMarkMissed: (id: string) => void;
  onMarkCompleted: (id: string) => void;
  onRescheduleReminder: (id: string, nextDate: string, nextTime: string, visitType: VisitMode) => void;
  onDeleteReminder: (id: string) => void;
  onBookRecoveryVisit: (reminder: CareReminder, visitType: VisitMode) => void;
  onClearLocalHealthData: () => void;
}

const CATEGORY_OPTIONS: { value: ReminderCategory; label: string; specialtyId: string; specialtyName: string }[] = [
  {
    value: 'pregnancy',
    label: 'Pregnancy / Prenatal (ANC) Checkup',
    specialtyId: 'gynecology',
    specialtyName: 'Obstetrics & Gynecology (OB/GYN)',
  },
  {
    value: 'appointment',
    label: 'Doctor Consultation Appointment',
    specialtyId: 'general-medicine',
    specialtyName: 'General Medicine / GP',
  },
  {
    value: 'followup',
    label: 'Follow-Up / Vitals Review',
    specialtyId: 'cardiology',
    specialtyName: 'Cardiology',
  },
  {
    value: 'vaccination',
    label: 'Child / Pregnancy Vaccination',
    specialtyId: 'pediatrics',
    specialtyName: 'Pediatrics',
  },
];

export const PrivacyAndRemindersModal: React.FC<PrivacyAndRemindersModalProps> = ({
  isOpen,
  onClose,
  privacySettings,
  onUpdatePrivacy,
  isPregnantOrNursing,
  onTogglePregnancyMode,
  reminders,
  onAddReminder,
  onMarkMissed,
  onMarkCompleted,
  onRescheduleReminder,
  onDeleteReminder,
  onBookRecoveryVisit,
  onClearLocalHealthData,
}) => {
  const [activeSection, setActiveSection] = useState<'reminders' | 'privacy'>('reminders');
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmClearData, setConfirmClearData] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  // Add reminder form fields
  const [title, setTitle] = useState('Prenatal ANC & Blood Pressure Checkup');
  const [category, setCategory] = useState<ReminderCategory>(isPregnantOrNursing ? 'pregnancy' : 'appointment');
  const [doctorName, setDoctorName] = useState('Dr. Meera Kulkarni');
  const [scheduledDate, setScheduledDate] = useState(() => getOffsetDateIso(2));
  const [scheduledTime, setScheduledTime] = useState('10:30 AM');
  const [visitType, setVisitType] = useState<VisitMode>('Clinic Visit');
  const [notes, setNotes] = useState('');

  // Recovery / reschedule inline picker
  const [recoveringId, setRecoveringId] = useState<string | null>(null);
  const [recoveryVisitMode, setRecoveryVisitMode] = useState<VisitMode>('Clinic Visit');
  const [recoveryDate, setRecoveryDate] = useState(() => getOffsetDateIso(1));
  const [recoveryTime, setRecoveryTime] = useState('11:00 AM');

  if (!isOpen) return null;

  const missedReminders = reminders.filter(r => r.status === 'missed');
  const upcomingReminders = reminders.filter(r => r.status === 'upcoming' || r.status === 'rescheduled');
  const completedReminders = reminders.filter(r => r.status === 'completed');

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !scheduledDate) return;
    const catMeta = CATEGORY_OPTIONS.find(c => c.value === category) || CATEGORY_OPTIONS[1];
    const todayIso = getOffsetDateIso(0);
    onAddReminder({
      title: title.trim(),
      category,
      specialtyId: catMeta.specialtyId,
      specialtyName: catMeta.specialtyName,
      doctorName: doctorName.trim() || 'Assigned Specialist',
      scheduledDate,
      scheduledTime,
      status: scheduledDate < todayIso ? 'missed' : 'upcoming',
      visitType,
      notes: notes.trim() || 'Reminder created to make sure you never miss your care visit.',
      isPregnancyRelated: category === 'pregnancy',
    });
    setNotes('');
    setShowAddForm(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="privacy-reminders-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-3xl rounded-3xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
        {/* Header */}
        <div className="bg-[#f4ebd9] dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#26336b] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#251b14] dark:text-[#fbf8f3]">
                Care Reminders &amp; Medical Privacy
              </h2>
              <p className="text-xs text-[#6b5344] dark:text-slate-300">
                Pregnancy &amp; appointment reminders, missed-visit recovery, and strict health privacy controls.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reminders and privacy dialog"
            className="p-2 rounded-xl text-[#6b5344] hover:text-[#251b14] dark:text-slate-300 dark:hover:text-white hover:bg-black/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Switcher */}
        <div className="px-6 pt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#e2d5c0] dark:border-[#273154] pb-3 bg-[#fffdf9] dark:bg-[#13182b]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="tab-care-reminders"
              onClick={() => setActiveSection('reminders')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeSection === 'reminders'
                  ? 'bg-[#26336b] text-white shadow-xs'
                  : 'bg-[#f4ebd9] dark:bg-[#181f36] text-[#5a4638] dark:text-slate-300'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>
                Appointment Reminders ({upcomingReminders.length + missedReminders.length})
              </span>
              {missedReminders.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-mono">
                  {missedReminders.length} Missed
                </span>
              )}
            </button>

            <button
              type="button"
              data-testid="tab-medical-privacy"
              onClick={() => setActiveSection('privacy')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeSection === 'privacy'
                  ? 'bg-[#26336b] text-white shadow-xs'
                  : 'bg-[#f4ebd9] dark:bg-[#181f36] text-[#5a4638] dark:text-slate-300'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Medical Privacy</span>
            </button>
          </div>

          <button
            type="button"
            data-testid="toggle-pregnancy-care-btn"
            onClick={() => onTogglePregnancyMode(!isPregnantOrNursing)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
              isPregnantOrNursing
                ? 'bg-[#8a4626] text-white border-[#8a4626]'
                : 'bg-[#f4ebd9] dark:bg-[#181f36] text-[#5a4638] dark:text-slate-200 border-[#dcccb3] dark:border-[#323f6b]'
            }`}
          >
            <Baby className="w-3.5 h-3.5" />
            <span>
              {isPregnantOrNursing ? 'Pregnancy / ANC Mode: ON' : 'Enable Pregnancy Care Reminders'}
            </span>
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {activeSection === 'reminders' ? (
            <>
              {/* Missed Appointments Alert Section */}
              {missedReminders.length > 0 && (
                <div className="space-y-3" data-testid="missed-appointments-panel">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Missed Appointment Alerts — Let&apos;s Make a Visit</span>
                  </div>

                  {missedReminders.map(rem => (
                    <div
                      key={rem.id}
                      className="p-4 rounded-2xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/30 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold uppercase">
                              Missed Appointment
                            </span>
                            {rem.isPregnancyRelated && (
                              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 text-[10px] font-bold">
                                Pregnancy / ANC Priority
                              </span>
                            )}
                          </div>
                          <h3 className="font-bold text-sm text-[#251b14] dark:text-white">
                            {rem.title}
                          </h3>
                          <p className="text-xs text-rose-900 dark:text-rose-200 font-medium">
                            You missed your scheduled {rem.visitType.toLowerCase()} with{' '}
                            <strong>{rem.doctorName}</strong> ({rem.specialtyName}) on{' '}
                            <span className="font-mono font-bold">
                              {rem.scheduledDate} · {rem.scheduledTime}
                            </span>
                            . We can make a recovery visit for it right now.
                          </p>
                          {rem.notes && (
                            <p className="text-[11px] text-[#5a4638] dark:text-slate-300">
                              {rem.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {recoveringId === rem.id ? (
                        <div className="p-3 rounded-xl bg-white dark:bg-[#13182b] border border-rose-200 dark:border-rose-900 space-y-3 text-xs">
                          <div className="font-bold text-[#251b14] dark:text-white">
                            Schedule Recovery Visit for &ldquo;{rem.title}&rdquo;
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[11px] font-semibold mb-1 text-[#5a4638] dark:text-slate-300">
                                Visit Type
                              </label>
                              <select
                                value={recoveryVisitMode}
                                onChange={e => setRecoveryVisitMode(e.target.value as VisitMode)}
                                className="w-full px-2.5 py-2 rounded-lg border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-xs"
                              >
                                <option value="Clinic Visit">Clinic Visit</option>
                                <option value="Home Visit">Home Visit</option>
                                <option value="Online Video">Online Video Consult</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold mb-1 text-[#5a4638] dark:text-slate-300">
                                New Date
                              </label>
                              <input
                                type="date"
                                value={recoveryDate}
                                onChange={e => setRecoveryDate(e.target.value)}
                                className="w-full px-2.5 py-2 rounded-lg border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold mb-1 text-[#5a4638] dark:text-slate-300">
                                Preferred Time
                              </label>
                              <input
                                type="text"
                                value={recoveryTime}
                                onChange={e => setRecoveryTime(e.target.value)}
                                className="w-full px-2.5 py-2 rounded-lg border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-xs"
                              />
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setRecoveringId(null)}
                              className="px-3 py-1.5 rounded-lg border border-[#dcccb3] dark:border-[#323f6b] text-[#5a4638] dark:text-slate-300 font-semibold"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onRescheduleReminder(rem.id, recoveryDate, recoveryTime, recoveryVisitMode);
                                setRecoveringId(null);
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-[#8a4626] hover:bg-[#72381d] text-white font-bold"
                            >
                              Confirm Rescheduled Visit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRecoveringId(null);
                                onBookRecoveryVisit(rem, recoveryVisitMode);
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-[#26336b] hover:bg-[#1d2754] text-white font-bold"
                            >
                              Book with Doctor Directory →
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            data-testid={`make-visit-btn-${rem.id}`}
                            onClick={() => {
                              setRecoveringId(rem.id);
                              setRecoveryVisitMode(rem.visitType);
                            }}
                            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                          >
                            <Stethoscope className="w-3.5 h-3.5" />
                            <span>Make a Recovery Visit Now</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onBookRecoveryVisit(rem, 'Clinic Visit')}
                            className="px-3.5 py-2 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-semibold flex items-center gap-1.5"
                          >
                            <Building2 className="w-3.5 h-3.5" />
                            <span>Book Doctor Slot</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onMarkCompleted(rem.id)}
                            className="px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-white dark:bg-[#181f36] text-xs font-semibold text-[#5a4638] dark:text-slate-200"
                          >
                            Already Visited ✓
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Add New Appointment / Pregnancy Reminder */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-sm text-[#251b14] dark:text-white flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4 text-[#26336b] dark:text-indigo-300" />
                  <span>Upcoming &amp; Rescheduled Care Reminders ({upcomingReminders.length})</span>
                </h3>
                <button
                  type="button"
                  data-testid="add-care-reminder-btn"
                  onClick={() => setShowAddForm(s => !s)}
                  className="px-3.5 py-2 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Reminder</span>
                </button>
              </div>

              {showAddForm && (
                <form
                  onSubmit={handleCreateReminder}
                  className="p-4 rounded-2xl bg-[#f4ebd9]/70 dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#323f6b] space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold mb-1 text-[#251b14] dark:text-white">
                        Reminder Title
                      </label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-white dark:bg-[#0e1222]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-[#251b14] dark:text-white">
                        Category
                      </label>
                      <select
                        value={category}
                        onChange={e => setCategory(e.target.value as ReminderCategory)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-white dark:bg-[#0e1222]"
                      >
                        {CATEGORY_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block font-bold mb-1 text-[#251b14] dark:text-white">
                        Doctor / Clinic Name
                      </label>
                      <input
                        type="text"
                        value={doctorName}
                        onChange={e => setDoctorName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-white dark:bg-[#0e1222]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-[#251b14] dark:text-white">
                        Date
                      </label>
                      <input
                        type="date"
                        required
                        value={scheduledDate}
                        onChange={e => setScheduledDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-white dark:bg-[#0e1222]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-[#251b14] dark:text-white">
                        Time
                      </label>
                      <input
                        type="text"
                        required
                        value={scheduledTime}
                        onChange={e => setScheduledTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-white dark:bg-[#0e1222]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold mb-1 text-[#251b14] dark:text-white">
                        Preferred Visit Mode
                      </label>
                      <select
                        value={visitType}
                        onChange={e => setVisitType(e.target.value as VisitMode)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-white dark:bg-[#0e1222]"
                      >
                        <option value="Clinic Visit">Clinic Visit</option>
                        <option value="Home Visit">Home Visit</option>
                        <option value="Online Video">Online Video</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-[#251b14] dark:text-white">
                        Private Notes
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        placeholder="e.g. Bring fasting blood test report"
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-white dark:bg-[#0e1222]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#8a4626] hover:bg-[#72381d] text-white font-bold"
                    >
                      Save Reminder
                    </button>
                  </div>
                </form>
              )}

              {/* Upcoming Reminders List */}
              <div className="space-y-2.5">
                {upcomingReminders.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36] text-xs text-[#6b5344] dark:text-slate-400">
                    No upcoming reminders scheduled. Tap &ldquo;Add Reminder&rdquo; or enable Pregnancy Care Mode above.
                  </div>
                ) : (
                  upcomingReminders.map(rem => (
                    <div
                      key={rem.id}
                      className="p-4 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              rem.status === 'rescheduled'
                                ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                            }`}
                          >
                            {rem.status === 'rescheduled' ? 'Rescheduled Visit' : 'Upcoming Reminder'}
                          </span>
                          {rem.isPregnancyRelated && (
                            <span className="px-2 py-0.5 rounded bg-[#f4ebd9] dark:bg-[#232c4d] text-[#8a4626] dark:text-amber-300 text-[10px] font-bold">
                              Pregnancy / ANC Care
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-200 text-[10px] font-semibold">
                            {rem.visitType === 'Home Visit' ? (
                              <Home className="w-3 h-3" />
                            ) : rem.visitType === 'Online Video' ? (
                              <Video className="w-3 h-3" />
                            ) : (
                              <Building2 className="w-3 h-3" />
                            )}
                            {rem.visitType}
                          </span>
                        </div>
                        <div className="font-bold text-sm text-[#251b14] dark:text-white">
                          {privacySettings.hideSensitiveOnScreen && rem.isPregnancyRelated
                            ? 'Confidential Pregnancy Care Visit'
                            : rem.title}
                        </div>
                        <div className="text-[#5a4638] dark:text-slate-300">
                          {rem.doctorName} · {rem.specialtyName} ·{' '}
                          <span className="font-mono font-bold text-[#26336b] dark:text-indigo-300">
                            {rem.scheduledDate} · {rem.scheduledTime}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onMarkMissed(rem.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 font-semibold"
                          title="Simulate missing this appointment to trigger missed-visit recovery"
                        >
                          Mark Missed
                        </button>
                        <button
                          type="button"
                          onClick={() => onMarkCompleted(rem.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Done</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteReminder(rem.id)}
                          aria-label="Delete reminder"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {completedReminders.length > 0 && (
                <div className="pt-2 border-t border-[#e2d5c0] dark:border-[#273154] text-xs text-[#6b5344] dark:text-slate-400">
                  Completed visits recorded: <strong>{completedReminders.length}</strong>
                </div>
              )}
            </>
          ) : (
            /* Medical Privacy Panel */
            <div className="space-y-4" data-testid="medical-privacy-panel">
              <div className="p-4 rounded-2xl bg-[#edf0fb] dark:bg-[#18203c] border border-[#b7c2ef] dark:border-[#323f6b] flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#26336b] dark:text-indigo-300 shrink-0 mt-0.5" />
                <div className="text-xs text-[#26336b] dark:text-indigo-200 space-y-1 leading-relaxed">
                  <div className="font-extrabold text-sm">Medical Privacy Guarantee</div>
                  <p>
                    Your health profile, pregnancy/nursing status, prescriptions, and appointment reminders belong strictly to you. Session authentication stays in memory only, and you decide what is visible on screen or shared before a consultation starts.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {/* Toggle 1: Screen Privacy Shield */}
                <div className="p-4 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36] flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <EyeOff className="w-4 h-4 text-[#8a4626] dark:text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-[#251b14] dark:text-white">
                        Privacy Shield (Mask Sensitive Details on Screen)
                      </div>
                      <p className="text-xs text-[#6b5344] dark:text-slate-400">
                        Hides pregnancy status, conditions, and personal care titles in headers and shared views when someone may glance at your phone.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    data-testid="privacy-mask-toggle"
                    aria-checked={privacySettings.hideSensitiveOnScreen}
                    onClick={() =>
                      onUpdatePrivacy({
                        ...privacySettings,
                        hideSensitiveOnScreen: !privacySettings.hideSensitiveOnScreen,
                      })
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      privacySettings.hideSensitiveOnScreen ? 'bg-[#26336b]' : 'bg-[#dcccb3] dark:bg-[#323f6b]'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                        privacySettings.hideSensitiveOnScreen ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Toggle 2: Doctor-Only Confidentiality */}
                <div className="p-4 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36] flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-[#251b14] dark:text-white">
                        Doctor-Only Clinical Confidentiality
                      </div>
                      <p className="text-xs text-[#6b5344] dark:text-slate-400">
                        Keeps medical conditions &amp; allergies masked in the general waiting lobby until your chosen doctor opens your booked consultation.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    data-testid="privacy-doctor-only-toggle"
                    aria-checked={privacySettings.doctorOnlyConsent}
                    onClick={() =>
                      onUpdatePrivacy({
                        ...privacySettings,
                        doctorOnlyConsent: !privacySettings.doctorOnlyConsent,
                      })
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      privacySettings.doctorOnlyConsent ? 'bg-[#26336b]' : 'bg-[#dcccb3] dark:bg-[#323f6b]'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                        privacySettings.doctorOnlyConsent ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Toggle 3: Missed Appointment & Pregnancy Reminder Alerts */}
                <div className="p-4 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36] flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <BellRing className="w-4 h-4 text-[#8a4626] dark:text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-[#251b14] dark:text-white">
                        Private Appointment &amp; Pregnancy Reminder Alerts
                      </div>
                      <p className="text-xs text-[#6b5344] dark:text-slate-400">
                        Remind me before checkups and alert me immediately if an appointment is missed so I can book a follow-up visit.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={privacySettings.appointmentRemindersEnabled}
                    onClick={() =>
                      onUpdatePrivacy({
                        ...privacySettings,
                        appointmentRemindersEnabled: !privacySettings.appointmentRemindersEnabled,
                      })
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      privacySettings.appointmentRemindersEnabled ? 'bg-[#26336b]' : 'bg-[#dcccb3] dark:bg-[#323f6b]'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
                        privacySettings.appointmentRemindersEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Erase Local Device Health Records */}
              <div className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-rose-800 dark:text-rose-200">
                    Clear Saved Device Health Records
                  </div>
                  <p className="text-[#5a4638] dark:text-slate-300">
                    Wipes saved intake, bookings, expiry reminders, and private care alerts stored in this browser.
                  </p>
                </div>
                {confirmClearData ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClearLocalHealthData();
                        setConfirmClearData(false);
                        setClearedNotice(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold"
                    >
                      Confirm Erase
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearData(false)}
                      className="px-3 py-1.5 rounded-lg border border-[#dcccb3] dark:border-[#323f6b]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmClearData(true);
                      setClearedNotice(false);
                    }}
                    className="px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-bold hover:bg-rose-100/70 shrink-0"
                  >
                    Clear Device Data
                  </button>
                )}
              </div>

              {clearedNotice && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-200 font-semibold">
                  Saved browser health records have been cleared cleanly.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#f4ebd9]/60 dark:bg-[#181f36] border-t border-[#e2d5c0] dark:border-[#273154] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-bold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
