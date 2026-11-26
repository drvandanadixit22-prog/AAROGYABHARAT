import React, { useState, useEffect } from 'react';
import {
  Stethoscope,
  Video,
  CheckCircle2,
  Code,
  Server,
  Send,
  Terminal,
  Download,
  Bell,
  Users,
  RefreshCw,
} from 'lucide-react';
import { Translations } from '../utils/translations';
import {
  AuthUser,
  DoctorPatientConsultation,
  LiveConsultingPatient,
  PatientLoginNotification,
} from '../types/auth';

interface DoctorPortalAndBackendGuideProps {
  currentLanguage: string;
  t: Translations;
  authUser: AuthUser;
  authToken: string;
}

export const DoctorPortalAndBackendGuide: React.FC<DoctorPortalAndBackendGuideProps> = ({
  authUser,
  authToken,
}) => {
  const [activeSubView, setActiveSubView] = useState<'dashboard' | 'backendGuide'>('dashboard');
  const [livePatients, setLivePatients] = useState<LiveConsultingPatient[]>([]);
  const [consultations, setConsultations] = useState<DoctorPatientConsultation[]>([]);
  const [notifications, setNotifications] = useState<PatientLoginNotification[]>([]);
  const [isStreamConnected, setIsStreamConnected] = useState<boolean>(false);
  const [selectedConsultId, setSelectedConsultId] = useState<string>('CONS-9101');
  const [prescriptionText, setPrescriptionText] = useState<string>('');
  const [isVideoCallActive, setIsVideoCallActive] = useState<boolean>(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const fetchLiveState = async () => {
    try {
      const res = await fetch('/api/doctor/live-state', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setLivePatients(data.livePatients || []);
      setConsultations(data.consultations || []);
      setNotifications(data.notifications || []);
      if (data.consultations?.length && !data.consultations.some((c: DoctorPatientConsultation) => c.id === selectedConsultId)) {
        setSelectedConsultId(data.consultations[0].id);
      }
    } catch {
      // keep existing state on transient error
    }
  };

  useEffect(() => {
    if (!authToken) return;
    void fetchLiveState();

    // Real-time SSE stream for immediate patient login & consultation notifications
    const es = new EventSource(`/api/doctor/events?token=${encodeURIComponent(authToken)}`);
    es.onopen = () => setIsStreamConnected(true);
    es.addEventListener('live-state', event => {
      try {
        const parsed = JSON.parse((event as MessageEvent).data);
        setLivePatients(parsed.livePatients || []);
        setConsultations(parsed.consultations || []);
        setNotifications(parsed.notifications || []);
      } catch {
        // ignore parse error
      }
    });
    es.onerror = () => {
      setIsStreamConnected(false);
    };

    return () => {
      es.close();
      setIsStreamConnected(false);
    };
  }, [authToken]);

  const activeConsult =
    consultations.find(c => c.id === selectedConsultId) ||
    consultations[0] || {
      id: 'CONS-9101',
      patientName: 'Ameya Dixit',
      age: 11,
      symptom: 'Waiting for next patient consultation',
      timeSlot: 'Today',
      status: 'Waiting' as const,
    };

  const handleAcceptLivePatient = async (patientId: string) => {
    try {
      const res = await fetch(`/api/doctor/accept-patient/${encodeURIComponent(patientId)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.consultation?.id) {
        setSelectedConsultId(data.consultation.id);
        setIsVideoCallActive(true);
        setActionFeedback(`Connected with ${data.consultation.patientName} in live consultation room.`);
      }
      await fetchLiveState();
    } catch {
      // ignore
    }
  };

  const handleIssuePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prescriptionText.trim() || !activeConsult?.id) return;
    try {
      const res = await fetch(`/api/doctor/consultations/${encodeURIComponent(activeConsult.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ prescription: prescriptionText.trim() }),
      });
      if (res.ok) {
        setPrescriptionText('');
        setActionFeedback(`Digital prescription issued for ${activeConsult.patientName}.`);
        await fetchLiveState();
      }
    } catch {
      // ignore
    }
  };

  const handleDownloadDoctorBundle = () => {
    const bundle = {
      platform: 'AarogyaBharat Doctor Portal & Backend Bundle',
      exportedBy: authUser.name,
      exportedAt: new Date().toISOString(),
      endpoints: [
        'POST /api/auth/register',
        'POST /api/auth/login',
        'POST /api/auth/demo-login',
        'POST /api/patient/presence',
        'POST /api/consultations',
        'GET /api/doctor/live-state',
        'GET /api/doctor/events (SSE)',
        'POST /api/doctor/accept-patient/:patientId',
        'PATCH /api/doctor/consultations/:id',
      ],
      liveConsultingPatients: livePatients,
      consultationQueue: consultations,
      recentPatientAlerts: notifications,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aarogyabharat-doctor-portal-backend.json';
    link.click();
    URL.revokeObjectURL(url);
    setActionFeedback('Downloaded Doctor Portal & Backend bundle (aarogyabharat-doctor-portal-backend.json).');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto" data-testid="doctor-portal-backend-guide">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-[#26336b] via-[#1b2452] to-[#7c4125] text-[#fbf8f3] rounded-3xl p-6 sm:p-8 shadow-lg border border-[#323f6b] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-bold text-amber-200 flex items-center gap-2">
            <Stethoscope className="w-4 h-4" />
            <span>Doctor-Only Workspace · {authUser.specialty || 'Clinical Telemedicine'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Doctor Portal &amp; Backend Command Center
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100 font-light leading-relaxed">
            Welcome, {authUser.name}. This portal is isolated to Doctor Login. Receive live alerts whenever patients log into AarogyaBharat to consult, manage prescriptions, and access backend APIs.
          </p>
        </div>

        <button
          type="button"
          data-testid="download-doctor-portal-btn"
          onClick={handleDownloadDoctorBundle}
          className="px-4 py-2.5 rounded-xl bg-[#fbf8f3] hover:bg-[#f2e8d7] text-[#26336b] text-xs font-bold shadow-md flex items-center gap-2 shrink-0 whitespace-nowrap"
        >
          <Download className="w-4 h-4 text-[#8a4626]" />
          <span>Download Portal &amp; Backend JSON</span>
        </button>
      </div>

      {/* Live Patient Consulting Alerts Strip */}
      <div
        data-testid="doctor-live-patients-panel"
        className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-5 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebe0cd] dark:border-[#273154] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-300 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-base text-[#251b14] dark:text-white flex items-center gap-2">
                <span>Patients Currently Logged In &amp; Consulting ({livePatients.length})</span>
              </h2>
              <p className="text-xs text-[#6b5344] dark:text-slate-400">
                {isStreamConnected
                  ? 'Live real-time notifications active — updated automatically when a patient logs in.'
                  : 'Syncing live patient sessions...'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void fetchLiveState()}
            className="px-3 py-1.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#f4ebd9] dark:bg-[#181f36] text-xs font-semibold text-[#251b14] dark:text-slate-200 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Feed</span>
          </button>
        </div>

        {actionFeedback && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
            <span>{actionFeedback}</span>
            <button type="button" onClick={() => setActionFeedback(null)} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        {livePatients.length === 0 ? (
          <div className="p-6 text-center rounded-xl bg-[#fbf8f3] dark:bg-[#0e1222] border border-[#ebe0cd] dark:border-[#273154] text-xs text-[#6b5344] dark:text-slate-400 space-y-1">
            <Users className="w-6 h-6 mx-auto text-[#26336b] dark:text-indigo-300 opacity-70" />
            <p className="font-semibold">No patient is actively logged in right now.</p>
            <p>Whenever a patient logs into the Patient App, they appear here immediately so doctors know they are consulting.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {livePatients.map(patient => (
              <div
                key={patient.id}
                data-testid={`live-patient-card-${patient.id}`}
                className="p-4 rounded-xl border border-[#bcc6ef] dark:border-[#323f6b] bg-[#edf0fb]/60 dark:bg-[#18203c] space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#26336b] dark:text-indigo-200 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>{patient.status}</span>
                    </span>
                    <span className="font-mono text-[#6b5344] dark:text-slate-400 tabular-nums">
                      {new Date(patient.loggedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="font-extrabold text-sm text-[#251b14] dark:text-white">
                    {patient.patientName}{' '}
                    <span className="font-normal text-xs text-[#5a4638] dark:text-slate-300 tabular-nums">
                      ({patient.age ? `${patient.age}y` : 'Age N/A'}
                      {patient.weight ? `, ${patient.weight}kg` : ''})
                    </span>
                  </div>

                  <div className="text-xs text-[#5a4638] dark:text-slate-300">
                    Consulting: <strong>{patient.consultingSection}</strong>
                    {patient.consultingSpecialty ? ` · ${patient.consultingSpecialty}` : ''}
                  </div>

                  {(patient.medicalConditions.length > 0 || patient.knownAllergies.length > 0) && (
                    <div className="text-[11px] text-[#8a4626] dark:text-amber-300">
                      {[...patient.medicalConditions, ...patient.knownAllergies.map(a => `Allergy: ${a}`)].join(' · ')}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void handleAcceptLivePatient(patient.id)}
                  className="w-full py-2 px-3 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Consult Now</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {notifications.length > 0 && (
          <div className="pt-2 border-t border-[#ebe0cd] dark:border-[#273154] space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8a4626] dark:text-amber-300">
              Recent Patient Consulting Notifications
            </div>
            <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
              {notifications.slice(0, 5).map(n => (
                <div
                  key={n.id}
                  className="text-xs text-[#5a4638] dark:text-slate-300 flex items-center justify-between gap-2 py-1 border-b border-[#ebe0cd]/60 dark:border-[#273154]/60 last:border-0"
                >
                  <span>{n.message}</span>
                  <span className="font-mono text-[11px] text-[#6b5344] dark:text-slate-400 shrink-0 tabular-nums">
                    {n.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sub-Tabs: Interactive Dashboard vs Technical Backend Guide */}
      <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-3 shadow-xs flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveSubView('dashboard')}
          className={`flex-1 min-w-[220px] px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 ${
            activeSubView === 'dashboard'
              ? 'bg-[#26336b] text-white shadow-xs'
              : 'bg-[#f4ebd9] dark:bg-[#181f36] text-[#5a4638] dark:text-slate-300 border border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
          }`}
        >
          <Stethoscope className="w-4 h-4 shrink-0" />
          <span>Interactive Doctor Portal Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubView('backendGuide')}
          className={`flex-1 min-w-[220px] px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 ${
            activeSubView === 'backendGuide'
              ? 'bg-[#26336b] text-white shadow-xs'
              : 'bg-[#f4ebd9] dark:bg-[#181f36] text-[#5a4638] dark:text-slate-300 border border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
          }`}
        >
          <Code className="w-4 h-4 shrink-0" />
          <span>Doctor Backend &amp; API Architecture</span>
        </button>
      </div>

      {/* VIEW 1: INTERACTIVE DOCTOR DASHBOARD */}
      {activeSubView === 'dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left List of Patient Appointments (5 cols) */}
          <div className="lg:col-span-5 bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#e2d5c0] dark:border-[#273154]">
              <div>
                <h3 className="font-bold text-base text-[#26336b] dark:text-white">Doctor's Queue</h3>
                <p className="text-xs text-[#6b5344] dark:text-slate-400">
                  {authUser.name} ({authUser.specialty || 'MD'})
                </p>
              </div>
              <span className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-300">
                Online
              </span>
            </div>

            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {consultations.map(c => {
                const isSelected = c.id === activeConsult.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedConsultId(c.id)}
                    className={`w-full p-3.5 rounded-xl border text-left transition space-y-1.5 ${
                      isSelected
                        ? 'bg-[#edf0fb] dark:bg-[#1e2647] border-[#26336b] shadow-xs'
                        : 'bg-[#fbf8f3] dark:bg-[#0e1222] border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#26336b] dark:text-indigo-300">
                        {c.patientName} ({c.age}y)
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono ${
                          c.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.status === 'Prescribed'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <div className="text-xs text-[#5a4638] dark:text-slate-300 font-medium truncate">
                      {c.symptom}
                    </div>
                    <div className="text-[11px] text-[#8a4626] dark:text-amber-300 font-mono tabular-nums">
                      {c.timeSlot} · {c.id}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Active Consultation Workspace (7 cols) */}
          <div className="lg:col-span-7 bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#e2d5c0] dark:border-[#273154]">
              <div>
                <span className="text-xs font-bold text-[#8a4626] dark:text-amber-300 uppercase tracking-wider">
                  Active Patient Consultation
                </span>
                <h3 className="text-lg font-extrabold text-[#26336b] dark:text-white mt-0.5">
                  {activeConsult.patientName}{' '}
                  <span className="text-xs font-normal text-slate-500">({activeConsult.age} yrs)</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsVideoCallActive(true)}
                className="px-4 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition"
              >
                <Video className="w-4 h-4" />
                <span>Start Video Call</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#2c385f] space-y-1">
                <strong className="text-[#251b14] dark:text-white">Chief Complaint / Symptoms Reported:</strong>
                <p className="text-[#5a4638] dark:text-slate-300">{activeConsult.symptom}</p>
              </div>

              {activeConsult.prescription && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 space-y-1">
                  <strong className="text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Issued Digital Prescription:
                  </strong>
                  <p className="text-emerald-800 dark:text-emerald-300 font-mono">{activeConsult.prescription}</p>
                </div>
              )}

              <form onSubmit={handleIssuePrescription} className="space-y-3 pt-2">
                <label className="block font-bold text-[#251b14] dark:text-white">
                  Write Prescription / Treatment Plan:
                </label>
                <textarea
                  rows={3}
                  value={prescriptionText}
                  onChange={e => setPrescriptionText(e.target.value)}
                  placeholder="e.g. Tab. Paracetamol 500mg TDS x 3 days, warm saline gargles, adequate hydration..."
                  className="w-full p-3 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-xs sm:text-sm text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#8a4626] hover:bg-[#72381d] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Issue Digital Prescription &amp; Complete Consultation</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: TECHNICAL GUIDE & LIVE EXPRESS ARCHITECTURE */}
      {activeSubView === 'backendGuide' && (
        <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#26336b] dark:text-indigo-300">
              <Server className="w-3.5 h-3.5" />
              <span>Active Express Backend &amp; Role-Based Security</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#251b14] dark:text-white">
              Doctor Backend &amp; Real-Time Notification Architecture
            </h2>
            <p className="text-xs sm:text-sm text-[#6b5344] dark:text-slate-300 leading-relaxed">
              This Doctor Login is backed by `server.ts` with role-restricted API routes, scrypt password hashing, HMAC-signed Bearer tokens, and Server-Sent Events (`/api/doctor/events`) that alert doctors whenever a patient logs in.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fbf8f3] dark:bg-[#0e1222] space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#26336b] text-white flex items-center justify-center font-bold text-sm">
                01
              </div>
              <h3 className="font-bold text-sm text-[#26336b] dark:text-indigo-300">Role-Separated Authentication</h3>
              <p className="text-xs text-[#5a4638] dark:text-slate-300 leading-relaxed">
                Patient logins (`/api/auth/login`, `/api/auth/register`) and Doctor logins issue role-scoped Bearer tokens. Doctor Portal routes enforce `role === 'doctor'`.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fbf8f3] dark:bg-[#0e1222] space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#26336b] text-white flex items-center justify-center font-bold text-sm">
                02
              </div>
              <h3 className="font-bold text-sm text-[#26336b] dark:text-indigo-300">Live Patient Presence Stream (SSE)</h3>
              <p className="text-xs text-[#5a4638] dark:text-slate-300 leading-relaxed">
                Whenever a patient signs in or updates their active specialty/booking, `/api/patient/presence` broadcasts an instant `live-state` frame to connected doctors.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#8a4626] dark:text-amber-300 flex items-center gap-1.5">
              <Terminal className="w-4 h-4" />
              <span>Active Doctor API Endpoints in `server.ts`</span>
            </div>
            <pre className="p-4 rounded-2xl bg-[#0e1222] text-indigo-200 text-xs font-mono overflow-x-auto border border-[#273154]">
{`GET   /api/doctor/live-state              // Returns live consulting patients + queue
GET   /api/doctor/events                  // Real-time SSE stream on patient login
POST  /api/doctor/accept-patient/:id      // Pull live patient into active consultation
PATCH /api/doctor/consultations/:id       // Issue digital prescription & update status`}
            </pre>
          </div>
        </div>
      )}

      {/* Video Call Simulation Modal */}
      {isVideoCallActive && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#0e1222] w-full max-w-3xl rounded-3xl shadow-2xl border border-[#323f6b] p-6 space-y-6 text-white">
            <div className="flex items-center justify-between pb-3 border-b border-[#273154]">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <h3 className="font-bold text-base">Secure Video Consultation: {activeConsult.patientName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsVideoCallActive(false)}
                className="text-slate-400 hover:text-white text-sm px-3 py-1 rounded-lg bg-white/10"
              >
                End Call ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="aspect-video rounded-2xl bg-[#181f36] border border-[#273154] flex flex-col items-center justify-center p-4 relative overflow-hidden">
                <div className="w-20 h-20 rounded-full bg-[#26336b] text-indigo-200 flex items-center justify-center text-2xl font-bold shadow-lg mb-2">
                  Dr
                </div>
                <div className="text-xs font-semibold">{authUser.name} (You)</div>
                <span className="absolute bottom-3 left-3 text-[10px] px-2 py-0.5 rounded bg-black/40 text-emerald-300 font-mono">
                  Mic Active · HD 1080p
                </span>
              </div>

              <div className="aspect-video rounded-2xl bg-[#181f36] border border-[#273154] flex flex-col items-center justify-center p-4 relative overflow-hidden">
                <div className="w-20 h-20 rounded-full bg-[#7c4125] text-amber-200 flex items-center justify-center text-2xl font-bold shadow-lg mb-2">
                  {activeConsult.patientName.charAt(0)}
                </div>
                <div className="text-xs font-semibold">
                  {activeConsult.patientName} ({activeConsult.age}y)
                </div>
                <span className="absolute bottom-3 left-3 text-[10px] px-2 py-0.5 rounded bg-black/40 text-emerald-300 font-mono">
                  Connected · Udaipur
                </span>
              </div>
            </div>

            <div className="flex justify-center items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => setIsVideoCallActive(false)}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-lg transition"
              >
                Disconnect Call
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
