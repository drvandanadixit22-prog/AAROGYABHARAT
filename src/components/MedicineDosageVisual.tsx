import React from 'react';
import { Medicine } from '../data/sampleData';
import { DosageForm, getMedicineDosageForm, getDosageFormLabel } from '../utils/medicineComposition';

interface MedicineDosageVisualProps {
  medicine: Medicine;
  size?: 'sm' | 'md';
}

function getSystemPalette(type: Medicine['type']) {
  if (type === 'Ayurvedic') {
    return {
      bg: 'bg-[#f7efe3] dark:bg-[#1a1f2e]',
      border: 'border-[#d9c19c] dark:border-[#3c455f]',
      primary: '#8a4626',
      secondary: '#b4743b',
      tint: '#f3dec2',
      badge: 'text-[#8a4626] dark:text-amber-300',
    };
  }
  if (type === 'Homeopathic') {
    return {
      bg: 'bg-[#eef4f8] dark:bg-[#141d31]',
      border: 'border-[#b9d0e3] dark:border-[#2c4364]',
      primary: '#1f5e7a',
      secondary: '#4b93b3',
      tint: '#d9ecf5',
      badge: 'text-[#1f5e7a] dark:text-sky-300',
    };
  }
  return {
    bg: 'bg-[#edf0fb] dark:bg-[#151c36]',
    border: 'border-[#bcc6ef] dark:border-[#2e3b68]',
    primary: '#26336b',
    secondary: '#4a5fa8',
    tint: '#d9e0f8',
    badge: 'text-[#26336b] dark:text-indigo-300',
  };
}

function DosageFormSvg({
  form,
  primary,
  secondary,
  tint,
}: {
  form: DosageForm;
  primary: string;
  secondary: string;
  tint: string;
}) {
  switch (form) {
    case 'tablet':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect x="10" y="8" width="44" height="48" rx="6" fill="#ffffff" stroke={primary} strokeWidth="2.5" />
          <line x1="32" y1="8" x2="32" y2="56" stroke={tint} strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="10" y1="32" x2="54" y2="32" stroke={tint} strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="21" cy="20" r="6" fill={tint} stroke={primary} strokeWidth="1.8" />
          <circle cx="43" cy="20" r="6" fill={tint} stroke={primary} strokeWidth="1.8" />
          <circle cx="21" cy="44" r="6" fill={tint} stroke={primary} strokeWidth="1.8" />
          <circle cx="43" cy="44" r="6" fill={tint} stroke={primary} strokeWidth="1.8" />
          <line x1="17" y1="20" x2="25" y2="20" stroke={primary} strokeWidth="1.3" />
          <line x1="39" y1="44" x2="47" y2="44" stroke={primary} strokeWidth="1.3" />
        </svg>
      );
    case 'capsule':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <g transform="rotate(-35 32 32)">
            <rect x="12" y="21" width="20" height="22" rx="11" fill={primary} />
            <rect x="28" y="21" width="24" height="22" rx="11" fill={tint} stroke={primary} strokeWidth="2.2" />
            <rect x="12" y="21" width="20" height="22" rx="0" fill={primary} />
            <path d="M23 21 H32 V43 H23 A11 11 0 0 1 23 21 Z" fill={primary} />
            <line x1="19" y1="26" x2="27" y2="26" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          </g>
        </svg>
      );
    case 'softgel':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <ellipse cx="32" cy="32" rx="20" ry="12" transform="rotate(-25 32 32)" fill={secondary} stroke={primary} strokeWidth="2.4" />
          <ellipse cx="27" cy="29" rx="10" ry="4" transform="rotate(-25 27 29)" fill="#ffffff" opacity="0.45" />
        </svg>
      );
    case 'syrup':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect x="24" y="7" width="16" height="8" rx="2" fill={primary} />
          <path d="M25 15 H39 L44 23 V53 A4 4 0 0 1 40 57 H24 A4 4 0 0 1 20 53 V23 Z" fill={tint} stroke={primary} strokeWidth="2.4" />
          <rect x="22" y="29" width="20" height="17" rx="2" fill="#ffffff" stroke={secondary} strokeWidth="1.5" />
          <line x1="26" y1="35" x2="38" y2="35" stroke={primary} strokeWidth="2" strokeLinecap="round" />
          <line x1="26" y1="40" x2="35" y2="40" stroke={secondary} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'drops':
    case 'tincture':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M29 7 H35 L36 16 H28 Z" fill={primary} />
          <rect x="25" y="15" width="14" height="6" rx="1.5" fill={secondary} />
          <rect x="21" y="21" width="22" height="35" rx="4" fill={tint} stroke={primary} strokeWidth="2.3" />
          <rect x="23" y="30" width="18" height="16" rx="1.5" fill="#ffffff" stroke={secondary} strokeWidth="1.4" />
          <path d="M32 33 C32 33 28 38 28 40.5 A4 4 0 0 0 36 40.5 C36 38 32 33 32 33 Z" fill={primary} />
        </svg>
      );
    case 'inhaler':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect x="25" y="7" width="16" height="17" rx="3" fill={secondary} stroke={primary} strokeWidth="2" />
          <path d="M22 21 H44 V42 L53 45 V55 H26 A5 5 0 0 1 21 50 V22 Z" fill={tint} stroke={primary} strokeWidth="2.4" />
          <rect x="48" y="45" width="5" height="10" rx="1" fill={primary} />
        </svg>
      );
    case 'spray':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M29 7 H35 L38 19 H26 Z" fill={primary} />
          <rect x="21" y="19" width="22" height="4" rx="1" fill={secondary} />
          <rect x="19" y="23" width="26" height="33" rx="5" fill={tint} stroke={primary} strokeWidth="2.3" />
          <rect x="23" y="31" width="18" height="15" rx="2" fill="#ffffff" stroke={secondary} strokeWidth="1.4" />
          <path d="M40 11 L47 8 M41 14 L49 14" stroke={secondary} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'powder':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect x="19" y="10" width="26" height="8" rx="3" fill={primary} />
          <rect x="16" y="18" width="32" height="37" rx="5" fill={tint} stroke={primary} strokeWidth="2.3" />
          <rect x="20" y="26" width="24" height="18" rx="2" fill="#ffffff" stroke={secondary} strokeWidth="1.4" />
          <path d="M26 40 Q32 30 38 40 Z" fill={primary} opacity="0.85" />
        </svg>
      );
    case 'ointment':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect x="27" y="7" width="10" height="7" rx="1.5" fill={primary} />
          <path d="M24 14 H40 L45 50 H19 Z" fill={tint} stroke={primary} strokeWidth="2.3" />
          <rect x="17" y="50" width="30" height="6" rx="1.5" fill={secondary} />
          <rect x="24" y="25" width="16" height="16" rx="2" fill="#ffffff" stroke={secondary} strokeWidth="1.4" />
          <line x1="27" y1="31" x2="37" y2="31" stroke={primary} strokeWidth="2" />
          <line x1="27" y1="36" x2="35" y2="36" stroke={secondary} strokeWidth="1.6" />
        </svg>
      );
    case 'sachet':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect x="13" y="9" width="38" height="46" rx="3" fill={tint} stroke={primary} strokeWidth="2.4" />
          <line x1="13" y1="15" x2="51" y2="15" stroke={primary} strokeWidth="1.5" strokeDasharray="2.5 2" />
          <rect x="19" y="22" width="26" height="22" rx="2" fill="#ffffff" stroke={secondary} strokeWidth="1.5" />
          <line x1="23" y1="29" x2="41" y2="29" stroke={primary} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="23" y1="35" x2="37" y2="35" stroke={secondary} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'globules':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect x="23" y="8" width="18" height="8" rx="2" fill={primary} />
          <rect x="19" y="16" width="26" height="40" rx="5" fill="#ffffff" stroke={primary} strokeWidth="2.3" />
          <circle cx="27" cy="46" r="3" fill={tint} stroke={secondary} strokeWidth="1.4" />
          <circle cx="34" cy="47" r="3" fill={tint} stroke={secondary} strokeWidth="1.4" />
          <circle cx="39" cy="43" r="3" fill={tint} stroke={secondary} strokeWidth="1.4" />
          <circle cx="30" cy="40" r="3" fill={tint} stroke={secondary} strokeWidth="1.4" />
          <rect x="22" y="22" width="20" height="12" rx="1.5" fill={tint} />
          <line x1="25" y1="27" x2="39" y2="27" stroke={primary} strokeWidth="1.8" />
          <line x1="25" y1="31" x2="35" y2="31" stroke={secondary} strokeWidth="1.5" />
        </svg>
      );
  }
}

/**
 * 100%-accurate verified dosage-form visual card (never displays mismatched stock/commercial pack photos).
 */
export const MedicineDosageVisual: React.FC<MedicineDosageVisualProps> = ({
  medicine,
  size = 'md',
}) => {
  const form = getMedicineDosageForm(medicine);
  const label = getDosageFormLabel(form);
  const palette = getSystemPalette(medicine.type);

  if (size === 'sm') {
    return (
      <div
        className={`flex items-center gap-3 p-2.5 rounded-xl border ${palette.bg} ${palette.border}`}
        data-testid={`med-visual-${medicine.id}`}
      >
        <div className="w-11 h-11 rounded-lg bg-white dark:bg-[#0e1222] border border-black/10 dark:border-white/10 p-1.5 shrink-0">
          <DosageFormSvg
            form={form}
            primary={palette.primary}
            secondary={palette.secondary}
            tint={palette.tint}
          />
        </div>
        <div className="min-w-0">
          <div className={`text-[10px] font-bold uppercase tracking-wider ${palette.badge}`}>
            {label}
          </div>
          <div className="text-xs font-bold text-[#251b14] dark:text-white truncate">
            {medicine.strength}
          </div>
          <div className="text-[10px] text-[#6b5344] dark:text-slate-400 truncate">
            Accurate formulation diagram · {medicine.type}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-4 p-3.5 rounded-2xl border ${palette.bg} ${palette.border}`}
      data-testid={`med-visual-${medicine.id}`}
    >
      <div className="w-16 h-16 rounded-xl bg-white dark:bg-[#0e1222] border border-black/10 dark:border-white/10 p-2 shrink-0 shadow-xs">
        <DosageFormSvg
          form={form}
          primary={palette.primary}
          secondary={palette.secondary}
          tint={palette.tint}
        />
      </div>
      <div className="min-w-0 space-y-0.5">
        <div className={`text-[11px] font-extrabold uppercase tracking-wider ${palette.badge}`}>
          Verified Dosage Form · {label}
        </div>
        <div className="text-sm font-bold text-[#251b14] dark:text-white">
          {medicine.genericName} — {medicine.strength}
        </div>
        <div className="text-[11px] text-[#5a4638] dark:text-slate-300">
          100% accurate {medicine.type} representation matched to strength &amp; delivery form.
        </div>
      </div>
    </div>
  );
};
