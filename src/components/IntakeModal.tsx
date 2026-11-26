import React, { useState, useEffect } from 'react';
import { UserIntake } from '../data/sampleData';
import { getSectionText } from '../utils/uiSectionTranslations';
import { X, UserCheck, ShieldCheck, AlertCircle, Heart, Pill, Baby, Sparkles } from 'lucide-react';

interface IntakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  intake: UserIntake;
  onSaveIntake: (newIntake: UserIntake) => void;
  highlightChildNotice?: boolean;
  currentLanguage?: string;
}

const COMMON_CONDITIONS = [
  'Hypertension (High BP)',
  'Type 2 Diabetes',
  'Asthma / Respiratory',
  'Kidney Disease / Reduced eGFR',
  'Peptic Ulcer / Acidity',
  'Liver Condition',
  'Heart Disease',
  'Thyroid Disorder',
];

const COMMON_MEDICINES = [
  'Blood thinners (Aspirin/Warfarin/Clopidogrel)',
  'Metformin',
  'Amlodipine / BP meds',
  'Insulin',
  'Thyroid hormone (Levothyroxine)',
  'Statins (Cholesterol)',
  'Paracetamol (frequent)',
];

const COMMON_ALLERGIES = [
  'Penicillin / Amoxicillin',
  'Sulfa drugs',
  'NSAIDs / Aspirin',
  'Honey',
  'Ginger',
  'Peanuts',
  'Dust / Pollen',
];

export const IntakeModal: React.FC<IntakeModalProps> = ({
  isOpen,
  onClose,
  intake,
  onSaveIntake,
  highlightChildNotice,
  currentLanguage = 'en',
}) => {
  const [age, setAge] = useState<string>(intake.age !== undefined ? String(intake.age) : '');
  const [weight, setWeight] = useState<string>(intake.weight !== undefined ? String(intake.weight) : '');
  const [selectedConditions, setSelectedConditions] = useState<string[]>(intake.medicalConditions || []);
  const [customCondition, setCustomCondition] = useState('');
  const [selectedMeds, setSelectedMeds] = useState<string[]>(intake.currentMedicines || []);
  const [customMed, setCustomMed] = useState('');
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(intake.knownAllergies || []);
  const [customAllergy, setCustomAllergy] = useState('');
  const [isPregnantOrNursing, setIsPregnantOrNursing] = useState<boolean>(intake.isPregnantOrNursing);

  const st = getSectionText(currentLanguage);

  useEffect(() => {
    if (isOpen) {
      setAge(intake.age !== undefined ? String(intake.age) : '');
      setWeight(intake.weight !== undefined ? String(intake.weight) : '');
      setSelectedConditions(intake.medicalConditions || []);
      setSelectedMeds(intake.currentMedicines || []);
      setSelectedAllergies(intake.knownAllergies || []);
      setIsPregnantOrNursing(intake.isPregnantOrNursing);
    }
  }, [isOpen, intake]);

  if (!isOpen) return null;

  const toggleItem = (list: string[], setList: (l: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(x => x !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleAddCustom = (
    value: string,
    setValue: (s: string) => void,
    list: string[],
    setList: (l: string[]) => void
  ) => {
    const trimmed = value.trim();
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed]);
      setValue('');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAge = age === '' ? undefined : parseFloat(age);
    const parsedWeight = weight === '' ? undefined : parseFloat(weight);

    onSaveIntake({
      age: isNaN(parsedAge as number) ? undefined : parsedAge,
      weight: isNaN(parsedWeight as number) ? undefined : parsedWeight,
      medicalConditions: selectedConditions,
      currentMedicines: selectedMeds,
      isPregnantOrNursing,
      knownAllergies: selectedAllergies,
    });
    onClose();
  };

  const setChildDemoProfile = () => {
    setAge('5');
    setWeight('18');
    setSelectedConditions([]);
    setSelectedMeds([]);
    setIsPregnantOrNursing(false);
  };

  const setElderlyDemoProfile = () => {
    setAge('71');
    setWeight('68');
    setSelectedConditions(['Hypertension (High BP)', 'Type 2 Diabetes']);
    setSelectedMeds(['Amlodipine / BP meds', 'Metformin']);
    setIsPregnantOrNursing(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intake-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-2xl rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
        {/* Modal Header */}
        <div className="bg-[#f4ebd9] dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#26336b] text-white flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="intake-modal-title" className="text-lg font-bold text-[#251b14] dark:text-[#fbf8f3]">
                {st.intakeTitle}
              </h2>
              <p className="text-xs text-[#6b5342] dark:text-slate-300">
                {st.intakeSub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close intake modal"
            className="p-2 text-[#6b5342] hover:text-[#251b14] dark:text-slate-300 dark:hover:text-white rounded-lg hover:bg-[#e5d8c2] dark:hover:bg-[#232c4d] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Child Alert Banner if opened from Children Portal */}
        {highlightChildNotice && (
          <div className="bg-[#f8efdf] dark:bg-[#2a2115] border-b border-[#e3cca5] dark:border-[#4c3923] px-6 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[#5d3720] dark:text-[#e6c896]">
            <Baby className="w-5 h-5 shrink-0 text-[#8a4626] dark:text-[#d9a973] mt-0.5" />
            <div>
              <strong className="font-semibold">{st.pediatricReqTitle}</strong> {st.pediatricReqBody}
            </div>
          </div>
        )}

        {/* Quick Demo Pre-fills */}
        <div className="bg-[#f7f1e6] dark:bg-[#161c33] px-6 py-2.5 border-b border-[#e2d5c0] dark:border-[#273154] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#6b5342] dark:text-slate-300 font-medium">{st.quickProfilesLabel}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={setChildDemoProfile}
              className="px-2.5 py-1 bg-[#fffdf9] dark:bg-[#13182b] border border-[#dcccb3] dark:border-[#323f6b] text-[#251b14] dark:text-[#f5efe6] hover:border-[#26336b] rounded-md font-medium transition"
            >
              {st.childDemoBtn}
            </button>
            <button
              type="button"
              onClick={setElderlyDemoProfile}
              className="px-2.5 py-1 bg-[#fffdf9] dark:bg-[#13182b] border border-[#dcccb3] dark:border-[#323f6b] text-[#251b14] dark:text-[#f5efe6] hover:border-[#26336b] rounded-md font-medium transition"
            >
              {st.seniorDemoBtn}
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-5 text-sm">
          {/* Age and Weight */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="intake-age" className="block font-semibold text-[#5d4736] dark:text-[#e6dccb] mb-1">
                {st.ageFieldLabel} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="intake-age"
                  type="number"
                  min="0"
                  max="125"
                  step="0.5"
                  value={age}
                  onChange={e => setAge(e.target.value)}
                  placeholder="e.g. 5 or 34"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-[#fbf8f3] focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                  required
                />
                <span className="absolute right-3.5 top-2 text-xs text-[#8a7560]">{st.yearsUnit}</span>
              </div>
              <p className="text-xs text-[#6b5342] dark:text-slate-400 mt-1">{st.ageHint}</p>
            </div>

            <div>
              <label htmlFor="intake-weight" className="block font-semibold text-[#5d4736] dark:text-[#e6dccb] mb-1">
                {st.weightFieldLabel} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="intake-weight"
                  type="number"
                  min="1"
                  max="300"
                  step="0.1"
                  value={weight}
                  onChange={e => setWeight(e.target.value)}
                  placeholder="e.g. 18.5"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-[#fbf8f3] focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                  required
                />
                <span className="absolute right-3.5 top-2 text-xs text-[#8a7560]">{st.weightUnit}</span>
              </div>
              <p className="text-xs text-[#6b5342] dark:text-slate-400 mt-1">{st.weightHint}</p>
            </div>
          </div>

          {/* Pregnancy / Nursing */}
          <div className="p-3.5 rounded-xl bg-[#f7f1e6] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#8a4626] dark:text-[#d9a973]" />
              <div>
                <div className="font-semibold text-[#251b14] dark:text-[#fbf8f3]">
                  {st.pregnantTitle}
                </div>
                <div className="text-xs text-[#6b5342] dark:text-slate-300">
                  {st.pregnantSub} Enables private prenatal (ANC) checkup &amp; missed-visit reminders automatically.
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isPregnantOrNursing}
              onClick={() => setIsPregnantOrNursing(!isPregnantOrNursing)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                isPregnantOrNursing ? 'bg-[#8a4626]' : 'bg-[#dcccb3] dark:bg-[#323f6b]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                  isPregnantOrNursing ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Medical Conditions */}
          <div>
            <label className="block font-semibold text-[#5d4736] dark:text-[#e6dccb] mb-1.5 flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-rose-600" />
              {st.conditionsLabel}
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {COMMON_CONDITIONS.map(cond => {
                const isSelected = selectedConditions.includes(cond);
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => toggleItem(selectedConditions, setSelectedConditions, cond)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                      isSelected
                        ? 'bg-rose-100 border-rose-300 text-rose-900 dark:bg-rose-950 dark:border-rose-800 dark:text-rose-200 font-semibold'
                        : 'bg-[#fffdf9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#5d4736] dark:text-[#cfbfa6] hover:border-[#8a4626]'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {cond}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={st.otherCondPlaceholder}
                value={customCondition}
                onChange={e => setCustomCondition(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustom(customCondition, setCustomCondition, selectedConditions, setSelectedConditions);
                  }
                }}
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-[#fbf8f3]"
              />
              <button
                type="button"
                onClick={() => handleAddCustom(customCondition, setCustomCondition, selectedConditions, setSelectedConditions)}
                className="px-3 py-1.5 text-xs bg-[#e8dcc7] dark:bg-[#232c4d] text-[#251b14] dark:text-[#f5efe6] rounded-lg hover:bg-[#ddd0b8] font-medium"
              >
                {st.addBtn}
              </button>
            </div>
          </div>

          {/* Current Medicines */}
          <div>
            <label className="block font-semibold text-[#5d4736] dark:text-[#e6dccb] mb-1.5 flex items-center gap-1.5">
              <Pill className="w-4 h-4 text-[#26336b] dark:text-indigo-300" />
              {st.medicinesLabel}
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {COMMON_MEDICINES.map(med => {
                const isSelected = selectedMeds.includes(med);
                return (
                  <button
                    key={med}
                    type="button"
                    onClick={() => toggleItem(selectedMeds, setSelectedMeds, med)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                      isSelected
                        ? 'bg-[#edf0fb] border-[#b7c2ef] text-[#26336b] dark:bg-[#20294a] dark:border-[#3c4a7d] dark:text-indigo-200 font-semibold'
                        : 'bg-[#fffdf9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#5d4736] dark:text-[#cfbfa6] hover:border-[#26336b]'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {med}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={st.otherMedPlaceholder}
                value={customMed}
                onChange={e => setCustomMed(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustom(customMed, setCustomMed, selectedMeds, setSelectedMeds);
                  }
                }}
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-[#fbf8f3]"
              />
              <button
                type="button"
                onClick={() => handleAddCustom(customMed, setCustomMed, selectedMeds, setSelectedMeds)}
                className="px-3 py-1.5 text-xs bg-[#e8dcc7] dark:bg-[#232c4d] text-[#251b14] dark:text-[#f5efe6] rounded-lg hover:bg-[#ddd0b8] font-medium"
              >
                {st.addBtn}
              </button>
            </div>
          </div>

          {/* Known Allergies */}
          <div>
            <label className="block font-semibold text-[#5d4736] dark:text-[#e6dccb] mb-1.5 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-[#c27d38]" />
              {st.allergiesLabel}
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {COMMON_ALLERGIES.map(allergy => {
                const isSelected = selectedAllergies.includes(allergy);
                return (
                  <button
                    key={allergy}
                    type="button"
                    onClick={() => toggleItem(selectedAllergies, setSelectedAllergies, allergy)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                      isSelected
                        ? 'bg-[#f8efdf] border-[#d9a973] text-[#5d3720] dark:bg-[#2a2115] dark:border-[#6a4c28] dark:text-[#e6c896] font-semibold'
                        : 'bg-[#fffdf9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#5d4736] dark:text-[#cfbfa6] hover:border-[#8a4626]'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {allergy}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={st.otherAllergyPlaceholder}
                value={customAllergy}
                onChange={e => setCustomAllergy(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustom(customAllergy, setCustomAllergy, selectedAllergies, setSelectedAllergies);
                  }
                }}
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-[#fbf8f3]"
              />
              <button
                type="button"
                onClick={() => handleAddCustom(customAllergy, setCustomAllergy, selectedAllergies, setSelectedAllergies)}
                className="px-3 py-1.5 text-xs bg-[#e8dcc7] dark:bg-[#232c4d] text-[#251b14] dark:text-[#f5efe6] rounded-lg hover:bg-[#ddd0b8] font-medium"
              >
                {st.addBtn}
              </button>
            </div>
          </div>

          {/* Privacy & Safety Note */}
          <div className="p-3 bg-[#edf0fb] dark:bg-[#18203c] border border-[#b7c2ef] dark:border-[#323f6b] rounded-xl text-xs text-[#26336b] dark:text-indigo-200 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#26336b] dark:text-indigo-300 shrink-0 mt-0.5" />
            <div>
              <strong>{st.privacyTitle}</strong> {st.privacyBody}
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#e2d5c0] dark:border-[#273154]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#dcccb3] dark:border-[#323f6b] text-[#5d4736] dark:text-[#cfbfa6] rounded-xl font-medium hover:bg-[#f4ebd9] dark:hover:bg-[#181f36] transition"
            >
              {st.cancelBtn}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold rounded-xl shadow-sm transition active:scale-95"
            >
              {st.saveProfileBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
