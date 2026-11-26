import React, { useState } from 'react';
import {
  MedicineType,
  SAMPLE_MEDICINES,
  ALL_SPECIALTIES,
  UserIntake,
} from '../data/sampleData';
import { checkDosingIntakeGate } from '../utils/healthLogic';
import {
  Baby,
  UserPlus,
  Pill,
  Stethoscope,
  ShieldAlert,
  ShieldCheck,
  AlertCircle,
  Info,
  HelpCircle,
  ChevronRight,
  Scale,
} from 'lucide-react';

import { Translations } from '../utils/translations';
import { getSpecialtyDetails } from '../utils/specialtyTranslations';

interface PortalsViewProps {
  intake: UserIntake;
  onOpenIntake: () => void;
  onNavigateToAssistant: () => void;
  onNavigateToConsult: (specialtyId?: string) => void;
  isLargeText: boolean;
  setIsLargeText: (val: boolean | ((prev: boolean) => boolean)) => void;
  t?: Translations;
  currentLanguage?: string;
}

export type PortalType = 'children' | 'elderly' | 'medicine' | 'doctors';

export const PortalsView: React.FC<PortalsViewProps> = ({
  intake,
  onOpenIntake,
  onNavigateToAssistant,
  onNavigateToConsult,
  isLargeText,
  setIsLargeText,
  t,
  currentLanguage = 'en',
}) => {
  const [activePortal, setActivePortal] = useState<PortalType>('children');
  const [elderlySection, setElderlySection] = useState<'medicines' | 'safety' | 'ask'>('medicines');
  const [medicineTypeFilter, setMedicineTypeFilter] = useState<MedicineType>('Allopathic');
  const [doctorSearch, setDoctorSearch] = useState('');

  const isChildAge = typeof intake.age === 'number' && intake.age < 18;
  const pediatricGate = checkDosingIntakeGate(intake, true);
  const isPediatricUnlocked = pediatricGate.canShowDosing && isChildAge;

  const pediatricMedicines = SAMPLE_MEDICINES.filter(m => m.isForChildren);
  const elderlyMedicines = SAMPLE_MEDICINES.filter(m => m.isForElderly);
  const typeFilteredMedicines = SAMPLE_MEDICINES.filter(m => m.type === medicineTypeFilter);

  return (
    <div className="space-y-6">
      {/* Portal Switcher Tabs */}
      <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-4 shadow-xs">
        <div className="text-xs font-bold uppercase text-[#6d5948] dark:text-slate-400 tracking-wider mb-2">
          Select Dedicated Healthcare Portal:
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <button
            onClick={() => setActivePortal('children')}
            className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
              activePortal === 'children'
                ? 'bg-[#8a4626] text-white border-[#8a4626] shadow-xs font-bold'
                : 'bg-[#f4ebd9]/60 dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#221912] dark:text-slate-300 hover:border-[#8a4626]'
            }`}
          >
            <Baby className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-xs font-bold">{t ? t.childrenPortal : "Children's Portal"}</div>
              <div className="text-[10px] opacity-80">Dosing by age & weight</div>
            </div>
          </button>

          <button
            onClick={() => {
              setActivePortal('elderly');
              setIsLargeText(true);
            }}
            className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
              activePortal === 'elderly'
                ? 'bg-sky-700 text-white border-sky-700 shadow-xs font-bold'
                : 'bg-[#f4ebd9]/60 dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#221912] dark:text-slate-300 hover:border-sky-500'
            }`}
          >
            <UserPlus className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-xs font-bold">{t ? t.elderlyPortal : "Elderly Portal"}</div>
              <div className="text-[10px] opacity-80">Large text & simple safety</div>
            </div>
          </button>

          <button
            onClick={() => setActivePortal('medicine')}
            className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
              activePortal === 'medicine'
                ? 'bg-[#26336b] text-white border-[#26336b] shadow-xs font-bold'
                : 'bg-[#f4ebd9]/60 dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#221912] dark:text-slate-300 hover:border-[#26336b]'
            }`}
          >
            <Pill className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-xs font-bold">{t ? t.medicinePortal : "Medicine Portal"}</div>
              <div className="text-[10px] opacity-80">Allopathic / Ayur / Homeo</div>
            </div>
          </button>

          <button
            onClick={() => setActivePortal('doctors')}
            className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
              activePortal === 'doctors'
                ? 'bg-indigo-700 text-white border-indigo-700 shadow-xs font-bold'
                : 'bg-[#f4ebd9]/60 dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#221912] dark:text-slate-300 hover:border-indigo-500'
            }`}
          >
            <Stethoscope className="w-5 h-5 shrink-0" />
            <div>
              <div className="text-xs font-bold">{t ? t.doctorPortal : "Doctor Directory"}</div>
              <div className="text-[10px] opacity-80">32 Specialties Directory</div>
            </div>
          </button>
        </div>
      </div>

      {/* 1. CHILDREN'S PORTAL */}
      {activePortal === 'children' && (
        <div className="space-y-6">
          <div className="bg-amber-50/70 dark:bg-amber-950/35 rounded-2xl border border-amber-200 dark:border-amber-900 p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 text-xs font-bold uppercase tracking-wider mb-2">
                  <Baby className="w-3.5 h-3.5" />
                  Pediatric Safety Gate Active
                </div>
                <h3 className="text-xl font-bold text-amber-950 dark:text-amber-100">
                  Children's Healthcare & Dosing Guidance
                </h3>
                <p className="text-xs text-amber-800 dark:text-amber-300 mt-1 max-w-2xl leading-relaxed">
                  Caregivers must enter exact child age and weight before weight-based dosing is calculated. Sample label guidelines only — never guess doses.
                </p>
              </div>

              <button
                onClick={onOpenIntake}
                className="px-4 py-2.5 bg-[#8a4626] hover:bg-[#70371c] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 shrink-0"
              >
                <Scale className="w-4 h-4" />
                <span>
                  {isPediatricUnlocked
                    ? `Child Profile: ${intake.age}y, ${intake.weight}kg (Edit)`
                    : 'Enter Child Age & Weight'}
                </span>
              </button>
            </div>
          </div>

          {!isPediatricUnlocked ? (
            <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border-2 border-dashed border-amber-300 dark:border-amber-700 p-8 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-600 mx-auto flex items-center justify-center">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto">
                <h4 className="text-base font-bold text-[#221912] dark:text-white">
                  Pediatric Doses Are Locked
                </h4>
                <p className="text-xs text-[#6d5948] dark:text-slate-400 mt-1 leading-relaxed">
                  {typeof intake.age === 'number' && intake.age >= 18
                    ? `Current active profile is an adult (${intake.age} yrs). Pediatric dosing calculations require entering your child's age (< 18 yrs) and body weight.`
                    : pediatricGate.message}
                </p>
                <div className="mt-3 flex justify-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {typeof intake.age === 'number' && intake.age >= 18 ? (
                    <span className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950 border border-rose-200">
                      Requires child age &lt; 18 years
                    </span>
                  ) : (
                    pediatricGate.missingFields.map(f => (
                      <span key={f} className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950 border border-rose-200">
                        Missing: {f}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div>
                <button
                  onClick={onOpenIntake}
                  className="px-5 py-2.5 bg-[#8a4626] hover:bg-[#70371c] text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  Enter Child Age & Weight in Intake Form
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl text-xs text-sky-900 dark:text-sky-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>
                    Dosing unlocked for verified child profile: <strong>{intake.age} years, {intake.weight} kg</strong>
                  </span>
                </div>
                <button onClick={onOpenIntake} className="text-xs font-semibold text-[#26336b] dark:text-indigo-300 underline">
                  Update weight
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pediatricMedicines.map(med => (
                  <div
                    key={med.id}
                    className="p-5 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                          Pediatric Formulation
                        </span>
                        <h4 className="font-bold text-base text-[#221912] dark:text-white mt-1">
                          {med.genericName}
                        </h4>
                        <div className="text-xs text-[#26336b] dark:text-indigo-300 font-semibold">
                          {med.strength}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#f4ebd9]/60 dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] text-xs space-y-1.5">
                      <div className="font-bold text-[#221912] dark:text-slate-200">
                        Sample Dosing Guidance:
                      </div>
                      <div className="text-[#5d473a] dark:text-slate-300">
                        {med.pediatricDosing?.guideline}
                      </div>
                      {med.pediatricDosing?.dosePerKg && intake.weight && (
                        <div className="p-2 rounded-lg bg-[#edf0fb] dark:bg-[#1e2647] border border-[#b7c2ef] dark:border-[#3c4a7d] text-[#26336b] dark:text-indigo-200 font-medium text-[11px]">
                          Target for {intake.weight}kg: ~{Math.round(intake.weight * 12.5)} mg per dose (at 10–15 mg/kg standard calculation)
                        </div>
                      )}
                      <div className="pt-1 text-[11px] text-[#8a7560] dark:text-slate-400">
                        Source: {med.pediatricDosing?.source} (Checked: {med.pediatricDosing?.checkedDate})
                      </div>
                    </div>

                    <div className="text-xs text-[#5d473a] dark:text-slate-400">
                      <strong>Precautions:</strong> {med.precautions}
                    </div>

                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[11px] font-semibold text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
                      <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                      <span>
                        Check the product label, or ask a pharmacist or doctor, for final dosing.
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. ELDERLY PORTAL */}
      {activePortal === 'elderly' && (
        <div className={`space-y-6 ${isLargeText ? 'text-base sm:text-lg' : ''}`}>
          <div className="bg-sky-50/80 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-900 p-6 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-200 dark:bg-sky-900 text-sky-950 dark:text-sky-100 text-xs font-bold uppercase tracking-wider mb-2">
                  <UserPlus className="w-4 h-4" />
                  Senior Care & Family Mode
                </div>
                <h3 className="text-2xl font-extrabold text-sky-950 dark:text-sky-100">
                  Elderly Health & Medication Safety
                </h3>
                <p className="text-sm text-sky-800 dark:text-sky-200 mt-1">
                  Simplified interface with high readability, stomach and kidney cautions, and gentle safety guidance.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsLargeText(prev => !prev)}
                  className="px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs"
                >
                  {isLargeText ? 'Text: Extra Large' : 'Make Text Larger (+20%)'}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => setElderlySection('medicines')}
              className={`p-5 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center gap-2 ${
                elderlySection === 'medicines'
                  ? 'border-sky-600 bg-sky-700 text-white shadow-md'
                  : 'border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] text-[#221912] dark:text-slate-200 hover:border-sky-400'
              }`}
            >
              <Pill className="w-8 h-8" />
              <div className="font-extrabold text-lg">1. Medicines</div>
              <div className="text-xs opacity-80">Common medicines & cautions</div>
            </button>

            <button
              onClick={() => setElderlySection('safety')}
              className={`p-5 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center gap-2 ${
                elderlySection === 'safety'
                  ? 'border-sky-600 bg-sky-700 text-white shadow-md'
                  : 'border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] text-[#221912] dark:text-slate-200 hover:border-sky-400'
              }`}
            >
              <ShieldAlert className="w-8 h-8" />
              <div className="font-extrabold text-lg">2. Safety</div>
              <div className="text-xs opacity-80">Stomach, kidney & interactions</div>
            </button>

            <button
              onClick={() => setElderlySection('ask')}
              className={`p-5 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center gap-2 ${
                elderlySection === 'ask'
                  ? 'border-sky-600 bg-sky-700 text-white shadow-md'
                  : 'border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] text-[#221912] dark:text-slate-200 hover:border-sky-400'
              }`}
            >
              <HelpCircle className="w-8 h-8" />
              <div className="font-extrabold text-lg">3. Ask a question</div>
              <div className="text-xs opacity-80">Consult doctor or assistant</div>
            </button>
          </div>

          {elderlySection === 'medicines' && (
            <div className="space-y-4">
              <h4 className="font-bold text-lg text-[#221912] dark:text-white">
                Common Medicines for Older Adults
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {elderlyMedicines.map(med => (
                  <div
                    key={med.id}
                    className="p-5 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-sky-700 dark:text-sky-300 uppercase tracking-wide">
                        {med.type}
                      </div>
                      <h5 className="font-bold text-lg text-[#221912] dark:text-white">
                        {med.genericName} ({med.strength})
                      </h5>
                    </div>

                    <div className="p-3 rounded-xl bg-[#f4ebd9]/60 dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] text-xs sm:text-sm">
                      <strong className="text-[#221912] dark:text-slate-300">What it is for:</strong>{' '}
                      {med.usedFor}
                    </div>

                    {med.elderlyCautions && (
                      <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs sm:text-sm text-amber-900 dark:text-amber-200 space-y-1">
                        <div className="font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                          <span>Senior Safety & Caution:</span>
                        </div>
                        <div>{med.elderlyCautions}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {elderlySection === 'safety' && (
            <div className="p-6 bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] space-y-4">
              <h4 className="font-bold text-xl text-[#221912] dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-6 h-6 text-amber-500" />
                Senior Medication Safety Checklist
              </h4>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 space-y-1">
                  <div className="font-bold text-base">1. Kidney & Stomach Caution with Painkillers</div>
                  <p>
                    Non-steroidal anti-inflammatory pain relievers (like Ibuprofen, Diclofenac) can irritate the stomach lining, cause ulcers, and strain aging kidneys. Always check with your doctor before combining pain relievers.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200 space-y-1">
                  <div className="font-bold text-base">2. Avoid Duplicate Paracetamol</div>
                  <p>
                    Many cough and cold syrups already contain paracetamol. Taking them alongside regular paracetamol tablets can cause accidental liver toxicity.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200 space-y-1">
                  <div className="font-bold text-base">3. Hydration & Blood Pressure Monitoring</div>
                  <p>
                    Blood pressure medicines like Amlodipine may cause lightheadedness when standing up quickly. Rise slowly from bed and maintain adequate fluid intake.
                  </p>
                </div>
              </div>
            </div>
          )}

          {elderlySection === 'ask' && (
            <div className="p-6 bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] space-y-4 text-center">
              <h4 className="font-bold text-xl text-[#221912] dark:text-white">
                How would you like to ask your question?
              </h4>
              <p className="text-xs sm:text-sm text-[#6d5948] dark:text-slate-400 max-w-lg mx-auto">
                You or your family caregiver can ask the AI Assistant for simple explanations, or book a quick online video consultation with a geriatric specialist.
              </p>

              <div className="flex flex-wrap justify-center gap-4 pt-3">
                <button
                  onClick={onNavigateToAssistant}
                  className="px-6 py-3 bg-[#26336b] hover:bg-[#1d2754] text-white font-bold rounded-xl shadow-xs"
                >
                  Ask Health Assistant
                </button>
                <button
                  onClick={() => onNavigateToConsult('geriatrics')}
                  className="px-6 py-3 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-xl shadow-xs"
                >
                  Book Geriatrician Consultation
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. MEDICINE PORTAL */}
      {activePortal === 'medicine' && (
        <div className="space-y-6">
          <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-[#221912] dark:text-white">
                  Compare Medicine Systems in India
                </h3>
                <p className="text-xs text-[#6d5948] dark:text-slate-400">
                  Select a medicine tradition to explore pharmacology, evidence caveats, and precautions.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['Allopathic', 'Ayurvedic', 'Homeopathic'] as MedicineType[]).map(type => (
                <button
                  key={type}
                  onClick={() => setMedicineTypeFilter(type)}
                  className={`py-3 px-4 rounded-xl border text-center transition font-bold text-xs sm:text-sm ${
                    medicineTypeFilter === type
                      ? 'bg-[#26336b] text-white border-[#26336b] shadow-xs'
                      : 'bg-[#f4ebd9]/60 dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#221912] dark:text-slate-300 hover:border-[#26336b]'
                  }`}
                >
                  {type} Medicines
                </button>
              ))}
            </div>

            {medicineTypeFilter !== 'Allopathic' && (
              <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Scientific Evidence Note ({medicineTypeFilter}):</strong> Evidence for many traditional and homeopathic uses is limited in verified double-blind clinical trials. These preparations do not replace conventional prescribed medicines for acute or severe medical conditions.
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {typeFilteredMedicines.map(med => (
              <div
                key={med.id}
                className="p-5 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#8a7560] dark:text-slate-400">
                    <span className="font-semibold text-[#26336b] dark:text-indigo-300">{med.type}</span>
                    <span className="font-mono">#{med.barcode.slice(-4)}</span>
                  </div>
                  <h4 className="font-bold text-base text-[#221912] dark:text-white mt-1">
                    {med.genericName}
                  </h4>
                  <div className="text-xs text-[#6d5948] dark:text-slate-400 font-medium">{med.strength}</div>

                  <div className="mt-3 text-xs space-y-2">
                    <div>
                      <strong className="text-[#221912] dark:text-slate-300">Used for:</strong>{' '}
                      <span className="text-[#5d473a] dark:text-slate-400">{med.usedFor}</span>
                    </div>
                    <div>
                      <strong className="text-[#221912] dark:text-slate-300">Precautions:</strong>{' '}
                      <span className="text-[#5d473a] dark:text-slate-400">{med.precautions}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#ebe0cd] dark:border-[#273154] text-[11px] text-[#8a7560] dark:text-slate-400 flex items-center justify-between">
                  <span>Mfr: {med.manufacturer.split(' ')[0]}</span>
                  <span className="font-medium text-[#221912] dark:text-slate-300">Sample Monograph</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. DOCTOR'S PORTAL */}
      {activePortal === 'doctors' && (
        <div className="space-y-5">
          <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-[#221912] dark:text-white">
                  Doctor's Specialty Directory ({ALL_SPECIALTIES.length} Specialties)
                </h3>
                <p className="text-xs text-[#6d5948] dark:text-slate-400">
                  Browse all medical branches specified in the product documentation.
                </p>
              </div>

              <div className="w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Filter specialty..."
                  value={doctorSearch}
                  onChange={e => setDoctorSearch(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {ALL_SPECIALTIES.filter(s => {
                const specDetails = getSpecialtyDetails(s.id, currentLanguage, s.name, s.description);
                return (
                  s.name.toLowerCase().includes(doctorSearch.toLowerCase()) ||
                  specDetails.name.toLowerCase().includes(doctorSearch.toLowerCase()) ||
                  specDetails.description.toLowerCase().includes(doctorSearch.toLowerCase())
                );
              }).map(spec => {
                const specDetails = getSpecialtyDetails(spec.id, currentLanguage, spec.name, spec.description);
                return (
                  <div
                    key={spec.id}
                    className="p-4 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#f4ebd9]/50 dark:bg-[#181f36] space-y-2 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#221912] dark:text-white">
                          {specDetails.name}
                        </span>
                        {spec.core && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-200 font-bold">
                            {currentLanguage === 'sa' ? 'मुख्यम्' : currentLanguage === 'hi' ? 'प्रमुख' : 'Core'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6d5948] dark:text-slate-400 mt-1">
                        {specDetails.description}
                      </p>
                    </div>

                    <button
                      onClick={() => onNavigateToConsult(spec.id)}
                      className="mt-2 text-xs font-semibold text-[#26336b] dark:text-indigo-300 hover:underline flex items-center gap-1 self-start"
                    >
                      <span>{currentLanguage === 'sa' ? 'वैद्यान् पश्यतु' : currentLanguage === 'hi' ? 'डॉक्टर देखें' : 'View Doctors'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Copyright Udaipur banner */}
      <div className="pt-6 pb-2 text-center border-t border-[#e2d5c0] dark:border-[#273154]">
        <p className="text-xs text-[#6d5948] dark:text-slate-400 font-medium">
          Copyright Udaipur · All rights reserved.
        </p>
        <p className="text-[11px] text-[#8a7560] dark:text-slate-500 font-light mt-0.5">
          SwasthaIndia Healthcare Platforms · City of Lakes, Udaipur
        </p>
      </div>
    </div>
  );
};
