import React, { useState } from 'react';
import {
  Stethoscope,
  User,
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight,
  UserPlus,
  Heart,
  BadgeCheck,
  Sparkles,
  Sun,
  Moon,
  Film,
} from 'lucide-react';
import { AuthUser, UserRole } from '../types/auth';
import { PlatformTourModal } from './PlatformTourModal';
import namasteHostImg from '../assets/images/namaste_welcome_host_1794911784289.jpg';

interface PortalLoginViewProps {
  onAuthenticated: (user: AuthUser, token: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  initialRole?: UserRole;
  defaultAge?: number;
  defaultWeight?: number;
}

export const PortalLoginView: React.FC<PortalLoginViewProps> = ({
  onAuthenticated,
  isDarkMode,
  setIsDarkMode,
  initialRole = 'patient',
  defaultAge = 11,
  defaultWeight = 42,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState(String(defaultAge || 28));
  const [weight, setWeight] = useState(String(defaultWeight || 62));
  const [specialty, setSpecialty] = useState('Pediatrics & General Medicine');
  const [nmcRegId, setNmcRegId] = useState('RMC-2024-51092');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        selectedRole === 'patient'
          ? {
              role: 'patient',
              name: name.trim(),
              email: email.trim(),
              password,
              age: Number(age) || undefined,
              weight: Number(weight) || undefined,
            }
          : {
              role: 'doctor',
              name: name.trim(),
              email: email.trim(),
              password,
              specialty: specialty.trim(),
              nmcRegId: nmcRegId.trim(),
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Authentication failed. Please check your details.');
        return;
      }
      onAuthenticated(data.user as AuthUser, data.token as string);
    } catch {
      setErrorMsg('Unable to connect to AarogyaBharat server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async (role: UserRole) => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          role === 'patient'
            ? {
                role: 'patient',
                name: name.trim() || 'Ameya Dixit',
                age: Number(age) || defaultAge || 11,
                weight: Number(weight) || defaultWeight || 42,
              }
            : {
                role: 'doctor',
                name: name.trim() || 'Dr. Ananya Rao',
              }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to start session.');
        return;
      }
      onAuthenticated(data.user as AuthUser, data.token as string);
    } catch {
      setErrorMsg('Network error starting session.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-testid="portal-login-view"
      className="min-h-screen bg-linear-to-b from-[#fbf8f3] via-[#faf6ee] to-[#f2e8d7]/70 dark:from-[#0a0d18] dark:via-[#0d1120] dark:to-[#080b14] text-[#221912] dark:text-[#f5efe2] flex flex-col justify-between px-4 py-6 sm:px-6"
    >
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-[#8a4626] to-[#26336b] text-[#fbf8f3] flex items-center justify-center shadow-md">
            <Heart className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="font-extrabold text-xl tracking-tight text-[#251b14] dark:text-[#f5efe6]">
              Aarogya<span className="text-[#26336b] dark:text-indigo-300">Bharat</span>
            </div>
            <div className="text-[11px] text-[#6b5344] dark:text-slate-400">
              Udaipur · Healthcare &amp; Telemedicine Platform
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="login-open-tour-btn"
            onClick={() => setIsTourOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border border-amber-400 bg-amber-300 hover:bg-amber-200 text-[#221912] shadow-sm transition"
          >
            <Film className="w-4 h-4 text-[#8a4626]" />
            <span>Watch Video Tour</span>
          </button>

          <button
            type="button"
            onClick={() => setIsDarkMode(prev => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#d8b88a] dark:border-[#2c385f] bg-[#f6ead6] dark:bg-[#161c33] text-[#8a4626] dark:text-amber-300"
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDarkMode ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Login Card */}
      <div className="max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Welcome & Role Context Panel */}
        <div className="lg:col-span-5 rounded-3xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] shadow-lg overflow-hidden flex flex-col justify-between">
          <div className="relative h-56 sm:h-64 bg-linear-to-br from-[#f4ebd9] to-[#e6d5b8] dark:from-[#1a223b] dark:to-[#0e1222]">
            {!imgFailed ? (
              <img
                src={namasteHostImg}
                alt="Namaste welcome to AarogyaBharat"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Sparkles className="w-12 h-12 text-[#8a4626]" />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/40 to-transparent p-5">
              <div className="font-display text-2xl sm:text-3xl font-bold text-white leading-none">
                Namaste · नमस्ते
              </div>
              <p className="text-xs text-amber-100 mt-1">
                Separate Patient &amp; Doctor Portals · Real-Time Consultation Sync
              </p>
            </div>
          </div>

          <div className="p-6 space-y-4 text-xs">
            <h2 className="text-base font-extrabold text-[#251b14] dark:text-white">
              {selectedRole === 'patient'
                ? 'Patient & Family Health Portal'
                : 'Doctor Command & Backend Portal'}
            </h2>
            <p className="text-[#5a4638] dark:text-slate-300 leading-relaxed">
              {selectedRole === 'patient'
                ? 'Log in to consult 1,600+ doctors across 32 specialties, inspect detailed medicine compositions & dosages, set video expiry reminders, apply coupons & bank card offers with GST bills, and unwind in the Wellness Arcade (games & yoga). Doctors are immediately notified when you sign in to consult.'
                : 'Dedicated clinician portal with live patient login & consulting alerts, video telemedicine room, digital prescription signing, and full backend API architecture.'}
            </p>

            <div className="space-y-2 pt-2 border-t border-[#ebe0cd] dark:border-[#273154]">
              <div className="flex items-start gap-2 text-[#5a4638] dark:text-slate-300">
                <ShieldCheck className="w-4 h-4 text-[#26336b] dark:text-indigo-300 shrink-0 mt-0.5" />
                <span>
                  {selectedRole === 'patient'
                    ? 'Automatic live presence alerts notify on-duty doctors the moment you log in.'
                    : 'Doctor Portal & Backend tools are strictly isolated to the Doctor Login.'}
                </span>
              </div>
              <div className="flex items-start gap-2 text-[#5a4638] dark:text-slate-300">
                <BadgeCheck className="w-4 h-4 text-[#8a4626] dark:text-amber-300 shrink-0 mt-0.5" />
                <span>Role-separated accounts with server-verified session tokens.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Dual-Role Login Form */}
        <div className="lg:col-span-7 rounded-3xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] shadow-lg p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            {/* Role Selector */}
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#2c385f]">
              <button
                type="button"
                data-testid="select-patient-login-btn"
                onClick={() => {
                  setSelectedRole('patient');
                  setErrorMsg(null);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition ${
                  selectedRole === 'patient'
                    ? 'bg-[#26336b] text-white shadow-sm'
                    : 'text-[#5a4638] dark:text-slate-300 hover:text-[#251b14] dark:hover:text-white'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span>Patient / User Login</span>
              </button>

              <button
                type="button"
                data-testid="select-doctor-login-btn"
                onClick={() => {
                  setSelectedRole('doctor');
                  setErrorMsg(null);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition ${
                  selectedRole === 'doctor'
                    ? 'bg-[#8a4626] text-white shadow-sm'
                    : 'text-[#5a4638] dark:text-slate-300 hover:text-[#251b14] dark:hover:text-white'
                }`}
              >
                <Stethoscope className="w-4 h-4 shrink-0" />
                <span>Doctor Login</span>
              </button>
            </div>

            {/* Sign In vs Create Account */}
            <div className="flex items-center justify-between border-b border-[#ebe0cd] dark:border-[#273154] pb-3">
              <div>
                <h1 className="text-xl font-extrabold text-[#251b14] dark:text-white">
                  {selectedRole === 'patient'
                    ? authMode === 'login'
                      ? 'Patient Sign In'
                      : 'Create Patient Account'
                    : authMode === 'login'
                    ? 'Doctor Sign In'
                    : 'Register Doctor Account'}
                </h1>
                <p className="text-xs text-[#6b5344] dark:text-slate-400">
                  {selectedRole === 'patient'
                    ? 'Doctors receive an instant consulting notification when you sign in.'
                    : 'Access live patient consulting notifications, queue, and backend portal.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAuthMode(m => (m === 'login' ? 'register' : 'login'));
                  setErrorMsg(null);
                }}
                className="text-xs font-bold text-[#26336b] dark:text-indigo-300 hover:underline flex items-center gap-1 shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{authMode === 'login' ? 'New Account?' : 'Existing User?'}</span>
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-xs font-semibold text-rose-800 dark:text-rose-200"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              {authMode === 'register' && (
                <div>
                  <label className="block font-bold text-[#251b14] dark:text-slate-200 mb-1">
                    {selectedRole === 'doctor' ? 'Doctor Full Name' : 'Patient Full Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder={selectedRole === 'doctor' ? 'e.g. Dr. Vikramaditya Joshi' : 'e.g. Ameya Dixit'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#251b14] dark:text-slate-200 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8a4626] dark:text-amber-300 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder={
                        selectedRole === 'doctor' ? 'doctor@aarogyabharat.in' : 'patient@example.com'
                      }
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#251b14] dark:text-slate-200 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#26336b] dark:text-indigo-300 absolute left-3 top-2.5" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                    />
                  </div>
                </div>
              </div>

              {selectedRole === 'patient' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#251b14] dark:text-slate-200 mb-1">
                      Age (years)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={age}
                      onChange={e => setAge(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#251b14] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#251b14] dark:text-slate-200 mb-1">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={300}
                      value={weight}
                      onChange={e => setWeight(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#251b14] dark:text-white"
                    />
                  </div>
                </div>
              )}

              {selectedRole === 'doctor' && authMode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#251b14] dark:text-slate-200 mb-1">
                      Medical Specialty
                    </label>
                    <input
                      type="text"
                      value={specialty}
                      onChange={e => setSpecialty(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#251b14] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#251b14] dark:text-slate-200 mb-1">
                      NMC / State Reg ID
                    </label>
                    <input
                      type="text"
                      value={nmcRegId}
                      onChange={e => setNmcRegId(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#251b14] dark:text-white"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                data-testid="portal-auth-submit-btn"
                className={`w-full py-3 rounded-xl font-bold text-xs sm:text-sm text-white shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60 ${
                  selectedRole === 'doctor'
                    ? 'bg-[#8a4626] hover:bg-[#72381d]'
                    : 'bg-[#26336b] hover:bg-[#1d2754]'
                }`}
              >
                <span>
                  {isSubmitting
                    ? 'Signing In...'
                    : authMode === 'register'
                    ? selectedRole === 'doctor'
                      ? 'Register & Enter Doctor Portal'
                      : 'Create Account & Start Consulting'
                    : selectedRole === 'doctor'
                    ? 'Sign In to Doctor Portal'
                    : 'Sign In to Patient App'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Instant 1-Click Quick Sign-In Bar */}
          <div className="pt-4 border-t border-[#ebe0cd] dark:border-[#273154] space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6b5344] dark:text-slate-400">
              Instant 1-Click Portal Access
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                data-testid="quick-patient-login-btn"
                onClick={() => handleQuickDemoLogin('patient')}
                className="px-4 py-2.5 rounded-xl border border-[#bcc6ef] dark:border-[#323f6b] bg-[#edf0fb] dark:bg-[#18203c] text-[#26336b] dark:text-indigo-200 hover:bg-[#dfe5f8] dark:hover:bg-[#1f294d] text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>Patient Quick Sign-In (Ameya)</span>
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                data-testid="quick-doctor-login-btn"
                onClick={() => handleQuickDemoLogin('doctor')}
                className="px-4 py-2.5 rounded-xl border border-[#d8b88a] dark:border-[#4c3428] bg-[#f4ebd9] dark:bg-[#241b17] text-[#8a4626] dark:text-amber-300 hover:bg-[#eadbc0] dark:hover:bg-[#30231d] text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                <span>Doctor Quick Sign-In (Dr. Rao)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-6xl w-full mx-auto text-center text-[11px] text-[#6b5344] dark:text-slate-400">
        AarogyaBharat · City of Lakes, Udaipur · Separate Patient &amp; Doctor Portals
      </div>

      <PlatformTourModal isOpen={isTourOpen} onClose={() => setIsTourOpen(false)} canNavigate={false} />
    </div>
  );
};
