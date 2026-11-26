import React, { useState } from 'react';
import { SAMPLE_MEDICINES } from '../data/sampleData';
import { Translations } from '../utils/translations';
import { getSectionText } from '../utils/uiSectionTranslations';
import {
  UserPlus,
  Pill,
  ShieldAlert,
  HelpCircle,
  AlertCircle,
} from 'lucide-react';

interface ElderlyCareSectionProps {
  onOpenAssistant: () => void;
  onNavigateToConsult: (specialtyId?: string) => void;
  isLargeText: boolean;
  setIsLargeText: (val: boolean | ((prev: boolean) => boolean)) => void;
  t: Translations;
  currentLanguage: string;
}

export const ElderlyCareSection: React.FC<ElderlyCareSectionProps> = ({
  onOpenAssistant,
  onNavigateToConsult,
  isLargeText,
  setIsLargeText,
  t,
  currentLanguage,
}) => {
  const [elderlySection, setElderlySection] = useState<'medicines' | 'safety' | 'ask'>('medicines');
  const elderlyMedicines = SAMPLE_MEDICINES.filter(m => m.isForElderly);
  const st = getSectionText(currentLanguage);

  return (
    <div
      className={`space-y-6 ${isLargeText ? 'text-base sm:text-lg' : ''}`}
      data-testid="elderly-care-section"
    >
      {/* Header Banner */}
      <div className="bg-linear-to-r from-[#5d3720] via-[#7c3d22] to-[#26336b] text-[#fbf8f3] rounded-2xl border border-[#8a4626] p-6 sm:p-7 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fbf8f3]/15 text-[#efe5d5] text-xs font-bold uppercase tracking-wider mb-2 border border-[#fbf8f3]/25">
              <UserPlus className="w-4 h-4" />
              <span>{t.elderlyPortal}</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#fbf8f3]">
              {st.elderlyTitle}
            </h1>
            <p className="text-sm text-[#efe5d5]/90 mt-1">
              {st.elderlySubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsLargeText(prev => !prev)}
            className="px-4 py-2 bg-[#fbf8f3] hover:bg-[#f4ebd9] text-[#251b14] rounded-xl text-xs sm:text-sm font-bold shadow-xs shrink-0"
          >
            {isLargeText ? st.textExtraLarge : st.makeTextLarger}
          </button>
        </div>
      </div>

      {/* Three Large Action Buttons (Medicines, Safety, Ask a question) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setElderlySection('medicines')}
          className={`p-5 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center gap-2 ${
            elderlySection === 'medicines'
              ? 'border-[#26336b] bg-[#26336b] text-[#fbf8f3] shadow-md'
              : 'border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] text-[#251b14] dark:text-[#f5efe6] hover:border-[#8a4626]'
          }`}
        >
          <Pill className="w-8 h-8" />
          <div className="font-extrabold text-lg">{st.elderlyBtn1}</div>
          <div className="text-xs opacity-80">{st.elderlyBtn1Sub}</div>
        </button>

        <button
          type="button"
          onClick={() => setElderlySection('safety')}
          className={`p-5 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center gap-2 ${
            elderlySection === 'safety'
              ? 'border-[#26336b] bg-[#26336b] text-[#fbf8f3] shadow-md'
              : 'border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] text-[#251b14] dark:text-[#f5efe6] hover:border-[#8a4626]'
          }`}
        >
          <ShieldAlert className="w-8 h-8" />
          <div className="font-extrabold text-lg">{st.elderlyBtn2}</div>
          <div className="text-xs opacity-80">{st.elderlyBtn2Sub}</div>
        </button>

        <button
          type="button"
          onClick={() => setElderlySection('ask')}
          className={`p-5 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center gap-2 ${
            elderlySection === 'ask'
              ? 'border-[#26336b] bg-[#26336b] text-[#fbf8f3] shadow-md'
              : 'border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] text-[#251b14] dark:text-[#f5efe6] hover:border-[#8a4626]'
          }`}
        >
          <HelpCircle className="w-8 h-8" />
          <div className="font-extrabold text-lg">{st.elderlyBtn3}</div>
          <div className="text-xs opacity-80">{st.elderlyBtn3Sub}</div>
        </button>
      </div>

      {elderlySection === 'medicines' && (
        <div className="space-y-4">
          <h3 className="font-bold text-lg text-[#251b14] dark:text-white">
            {st.commonElderlyMedsTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {elderlyMedicines.map(med => (
              <div
                key={med.id}
                className="p-5 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-3"
              >
                <div>
                  <div className="text-xs font-semibold text-[#8a4626] dark:text-amber-300 uppercase tracking-wide">
                    {med.type}
                  </div>
                  <h4 className="font-bold text-lg text-[#251b14] dark:text-white">
                    {med.genericName} ({med.strength})
                  </h4>
                </div>

                <div className="p-3 rounded-xl bg-[#f7f1e6] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] text-xs sm:text-sm">
                  <strong className="text-[#5a4638] dark:text-slate-300">{st.whatItIsFor}</strong>{' '}
                  {med.usedFor}
                </div>

                {med.elderlyCautions && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs sm:text-sm text-amber-900 dark:text-amber-200 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      <span>{st.seniorCautionTitle}</span>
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
          <h3 className="font-bold text-xl text-[#251b14] dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-amber-500" />
            {st.safetyChecklistTitle}
          </h3>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 space-y-1">
              <div className="font-bold text-base">{st.safety1Title}</div>
              <p>{st.safety1Body}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#323f6b] text-[#251b14] dark:text-[#efe5d5] space-y-1">
              <div className="font-bold text-base">{st.safety2Title}</div>
              <p>{st.safety2Body}</p>
            </div>

            <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200 space-y-1">
              <div className="font-bold text-base">{st.safety3Title}</div>
              <p>{st.safety3Body}</p>
            </div>
          </div>
        </div>
      )}

      {elderlySection === 'ask' && (
        <div className="p-6 bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] space-y-4 text-center">
          <h3 className="font-bold text-xl text-[#251b14] dark:text-white">
            {st.askHeading}
          </h3>
          <p className="text-xs sm:text-sm text-[#6b5344] dark:text-slate-400 max-w-lg mx-auto">
            {st.askDesc}
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-3">
            <button
              type="button"
              onClick={onOpenAssistant}
              className="px-6 py-3 bg-[#26336b] hover:bg-[#1d2754] text-white font-bold rounded-xl shadow-xs transition active:scale-95"
            >
              {st.openAiAssistantBtn}
            </button>
            <button
              type="button"
              onClick={() => onNavigateToConsult('geriatrics')}
              className="px-6 py-3 bg-[#8a4626] hover:bg-[#70371c] text-[#fbf8f3] font-bold rounded-xl shadow-xs transition active:scale-95"
            >
              {st.bookGeriatricBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
