import React from 'react';
import { SAMPLE_MEDICINES, UserIntake } from '../data/sampleData';
import { checkDosingIntakeGate } from '../utils/healthLogic';
import { Translations } from '../utils/translations';
import { fmtText, getSectionText } from '../utils/uiSectionTranslations';
import {
  Baby,
  ShieldAlert,
  ShieldCheck,
  Info,
  Scale,
  Stethoscope,
  CalendarCheck,
} from 'lucide-react';

interface ChildCareSectionProps {
  intake: UserIntake;
  onOpenIntake: () => void;
  onNavigateToConsult?: (specialtyId?: string) => void;
  t: Translations;
  currentLanguage: string;
}

const IMMUNIZATION_SCHEDULE = [
  { age: 'At Birth', vaccines: 'BCG, OPV-0, Hepatitis B-1' },
  { age: '6 Weeks', vaccines: 'Pentavalent-1, OPV-1, Rotavirus-1, fIPV-1, PCV-1' },
  { age: '9 Months', vaccines: 'MR-1 (Measles-Rubella), JE-1, Vitamin A Dose-1' },
  { age: '16–24 Months', vaccines: 'DPT Booster-1, OPV Booster, MR-2, JE-2' },
  { age: '5–6 Years & 10 Years', vaccines: 'DPT Booster-2 (5y) · Td Vaccine (10y)' },
];

export const ChildCareSection: React.FC<ChildCareSectionProps> = ({
  intake,
  onOpenIntake,
  onNavigateToConsult,
  t,
  currentLanguage,
}) => {
  // Pediatric dosing gate check: requires child age (< 18 years) and weight (> 0 kg)
  const isChildAge = typeof intake.age === 'number' && intake.age < 18;
  const pediatricGate = checkDosingIntakeGate(intake, true);
  const isPediatricUnlocked = pediatricGate.canShowDosing && isChildAge;

  const pediatricMedicines = SAMPLE_MEDICINES.filter(m => m.isForChildren);
  const st = getSectionText(currentLanguage);

  return (
    <div className="space-y-6" data-testid="child-care-section">
      {/* Child Care Header */}
      <div className="bg-linear-to-br from-[#f8efdf] via-[#fbf5e9] to-[#edf0fb] dark:from-[#1f1c2e] dark:via-[#161a30] dark:to-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#e8d5b7] dark:bg-[#2a2216] text-[#5d3720] dark:text-[#e6c896] text-xs font-bold uppercase tracking-wider mb-2">
              <Baby className="w-3.5 h-3.5" />
              <span>{st.pediatricGateBadge}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#251b14] dark:text-[#fbf8f3]">
              {t.childCareTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#6b5342] dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
              {t.childCareSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="child-intake-btn"
              onClick={onOpenIntake}
              className="px-4 py-2.5 bg-[#8a4626] hover:bg-[#70371c] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 transition active:scale-95"
            >
              <Scale className="w-4 h-4" />
              <span>
                {isPediatricUnlocked
                  ? fmtText(st.childProfileEditFmt, {
                      age: intake.age ?? '',
                      weight: intake.weight ?? '',
                    })
                  : st.enterChildAgeWeight}
              </span>
            </button>

            {onNavigateToConsult && (
              <button
                type="button"
                onClick={() => onNavigateToConsult('pediatrics')}
                className="px-4 py-2.5 bg-[#fffdf9] dark:bg-[#13182b] border border-[#dcccb3] dark:border-[#323f6b] text-[#251b14] dark:text-[#f5efe6] hover:bg-[#f4ebd9] dark:hover:bg-[#181f36] text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 transition"
              >
                <Stethoscope className="w-4 h-4 text-[#8a4626] dark:text-[#d9a973]" />
                <span>{st.consultPediatrician}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Dosing Gating Banner: Locked when age >= 18 or weight missing */}
      {!isPediatricUnlocked ? (
        <div
          data-testid="pediatric-locked-card"
          className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border-2 border-dashed border-[#dcccb3] dark:border-[#323f6b] p-8 text-center space-y-4"
        >
          <div className="w-14 h-14 rounded-full bg-[#f4ebd9] dark:bg-[#1d2442] text-[#8a4626] dark:text-[#d9a973] mx-auto flex items-center justify-center border border-[#e2d5c0] dark:border-[#323f6b]">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-base font-bold text-[#251b14] dark:text-[#fbf8f3]">
              {st.pediatricLockedTitle}
            </h3>
            <p className="text-xs text-[#6b5342] dark:text-slate-300 mt-1.5 leading-relaxed">
              {typeof intake.age === 'number' && intake.age >= 18
                ? fmtText(st.pediatricAdultLockedFmt, { age: intake.age })
                : pediatricGate.message}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs font-semibold text-[#9a2b20] dark:text-rose-300">
              {typeof intake.age === 'number' && intake.age >= 18 ? (
                <span className="px-2.5 py-1 rounded bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800">
                  {st.requiresChildAgeTag}
                </span>
              ) : (
                pediatricGate.missingFields.map(f => (
                  <span
                    key={f}
                    className="px-2.5 py-1 rounded bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800"
                  >
                    {f}
                  </span>
                ))
              )}
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={onOpenIntake}
              className="px-5 py-2.5 bg-[#8a4626] hover:bg-[#70371c] text-white text-xs font-bold rounded-xl shadow-xs transition active:scale-95"
            >
              {st.enterChildIntakeBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4" data-testid="pediatric-unlocked-cards">
          <div className="p-3.5 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-xl text-xs text-sky-900 dark:text-sky-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>
                {fmtText(st.pediatricUnlockedFmt, {
                  age: intake.age ?? '',
                  weight: intake.weight ?? '',
                })}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenIntake}
              className="text-xs font-semibold text-[#26336b] dark:text-indigo-300 underline"
            >
              {st.updateWeightBtn}
            </button>
          </div>

          {/* Children's Medicines List with verified label sources */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pediatricMedicines.map(med => (
              <div
                key={med.id}
                className="p-5 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#f4ebd9] dark:bg-[#1e2645] text-[#8a4626] dark:text-amber-300">
                      {st.pediatricFormulationBadge}
                    </span>
                    <h3 className="font-bold text-base text-[#251b14] dark:text-[#fbf8f3] mt-1">
                      {med.genericName}
                    </h3>
                    <div className="text-xs text-[#26336b] dark:text-indigo-300 font-semibold">
                      {med.strength}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] text-xs space-y-1.5">
                  <div className="font-bold text-[#251b14] dark:text-[#fbf8f3]">
                    {st.sampleDosingTitle}
                  </div>
                  <div className="text-[#5d4736] dark:text-slate-300">
                    {med.pediatricDosing?.guideline}
                  </div>
                  {med.pediatricDosing?.dosePerKg && intake.weight && (
                    <div className="p-2 rounded-lg bg-[#edf0fb] dark:bg-[#20294a] border border-[#b7c2ef] dark:border-[#3c4a7d] text-[#26336b] dark:text-indigo-200 font-medium text-[11px] tabular-nums">
                      {intake.weight}kg → ~{Math.round(intake.weight * 12.5)} mg (10–15 mg/kg)
                    </div>
                  )}
                  <div className="pt-1 text-[11px] text-[#8a7560] dark:text-slate-400">
                    {med.pediatricDosing?.source} ({med.pediatricDosing?.checkedDate})
                  </div>
                </div>

                <div className="text-xs text-[#5d4736] dark:text-slate-300">
                  <strong>{st.precautionsLabel}</strong> {med.precautions}
                </div>

                {/* Mandatory verification reminder */}
                <div className="p-2.5 rounded-xl bg-[#f8efdf] dark:bg-[#2a2115] border border-[#e3cca5] dark:border-[#4c3923] text-[11px] font-semibold text-[#5d3720] dark:text-[#e6c896] flex items-start gap-1.5">
                  <Info className="w-4 h-4 shrink-0 text-[#8a4626] dark:text-[#d9a973] mt-0.5" />
                  <span>{st.checkLabelNotice}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* National Pediatric Immunization Milestones Reference */}
      <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#26336b] dark:text-indigo-300">
          <CalendarCheck className="w-4 h-4" />
          <span>Universal Immunization Schedule (Reference Checklist)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          {IMMUNIZATION_SCHEDULE.map(item => (
            <div
              key={item.age}
              className="p-3 rounded-xl bg-[#f7f1e6] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154]"
            >
              <div className="font-bold text-[#8a4626] dark:text-amber-300">{item.age}</div>
              <div className="text-[11px] text-[#5a4638] dark:text-slate-300 mt-1 leading-relaxed">
                {item.vaccines}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
