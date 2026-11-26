import React, { useState } from 'react';
import { HelpCircle, ShieldCheck, FileCheck, PhoneCall, Languages, Video, Clock } from 'lucide-react';

interface SpecQuestionsViewProps {
  onBackToApp: () => void;
}

interface QuestionItem {
  id: string;
  question: string;
  icon: React.ReactNode;
  recommendation: string;
  prototypeImplementation: string;
  status: 'addressed-in-prototype' | 'open-for-launch';
  options: string[];
}

const SPEC_QUESTIONS: QuestionItem[] = [
  {
    id: 'q1',
    question: 'Should the assistant and screens support Hindi or other Indian languages in the first version?',
    icon: <Languages className="w-5 h-5 text-[#26336b] dark:text-indigo-300" />,
    recommendation: 'Recommended: Bilingual English + Hindi first, followed by Tamil, Telugu, and Bengali for Phase 2.',
    prototypeImplementation: 'Currently implemented in simple, direct English with Indian localized medical terms (e.g. khichdi, churna, ORS, JeevanJal) and Doctor language indicators (Hindi, Marathi, Tamil, Bengali, Telugu, Kannada, Urdu).',
    status: 'addressed-in-prototype',
    options: ['English only for MVP', 'English + Hindi (Recommended)', 'Pan-Indian 8 Languages'],
  },
  {
    id: 'q2',
    question: 'Should consultations be video, chat, or both?',
    icon: <Video className="w-5 h-5 text-indigo-600 dark:text-indigo-300" />,
    recommendation: 'Recommended: Dual mode (Video preferred for clinical examination such as dermatology/throat inspection, with instant chat for prescription delivery and low-bandwidth rural connections).',
    prototypeImplementation: 'Doctor cards display appointment slots suitable for both video call and chat. Confirmation issues a unified digital reference ID.',
    status: 'addressed-in-prototype',
    options: ['Video only', 'Chat only', 'Both Video & Chat (Recommended)'],
  },
  {
    id: 'q3',
    question: 'Are the 90-day expiry thresholds right?',
    icon: <Clock className="w-5 h-5 text-amber-600" />,
    recommendation: 'Recommended: Yes. 90 days provides ample lead time for chronic medication refills and prevents consumers from receiving medicines that will expire midway through a treatment cycle.',
    prototypeImplementation: 'Standardized 3-tier safety coloring: Red (<0 days, expired: "Do not use. Ask pharmacist"), Amber (<=90 days: "Expires within 90 days"), and Sapphire Blue (>90 days: "Valid").',
    status: 'addressed-in-prototype',
    options: ['30 Days', '60 Days', '90 Days (Recommended per CDSCO standard)', '120 Days'],
  },
  {
    id: 'q4',
    question: 'Who reviews the medicine text and the remedy list before launch?',
    icon: <FileCheck className="w-5 h-5 text-[#8a4626] dark:text-amber-300" />,
    recommendation: 'Recommended: A formal clinical board comprising an MD General Medicine, a Pediatrician, and an AYUSH-registered Ayurvedic Doctor.',
    prototypeImplementation: 'All prototype cards carry the clear disclaimer: "Sample text: Check against official product label before real use. Supportive care only."',
    status: 'open-for-launch',
    options: ['Clinical Advisory Board (Allopathy + AYUSH)', 'Third-party Medical Content Partner', 'Internal Pharmacist Lead'],
  },
  {
    id: 'q5',
    question: 'Should the emergency banner show 112 only, or also the 108 ambulance number?',
    icon: <PhoneCall className="w-5 h-5 text-rose-600" />,
    recommendation: 'Recommended: Both 112 (National Emergency response) and 108 (dedicated Emergency Ambulance Service in most Indian states), plus Tele-MANAS (14416) for mental health crisis.',
    prototypeImplementation: 'Emergency banner and assistant triggers prominently feature 112, 108 ambulance, and Tele-MANAS 14416 with direct click-to-call links.',
    status: 'addressed-in-prototype',
    options: ['112 only', 'Both 112 & 108 + Tele-MANAS (Implemented)', 'Local hospital numbers'],
  },
  {
    id: 'q6',
    question: 'Which live drug and label source should replace the sample data later?',
    icon: <ShieldCheck className="w-5 h-5 text-sky-600" />,
    recommendation: 'Recommended: CDSCO (Central Drugs Standard Control Organisation) National Formulary of India (NFI) + 1mg/PharmEasy API integration for real-time batch barcodes.',
    prototypeImplementation: 'Sample data architecture is decoupled in `src/data/sampleData.ts` so live REST/FHIR drug APIs can replace mock objects seamlessly.',
    status: 'open-for-launch',
    options: ['National Formulary of India (NFI) API', 'Commercial Drug API (e.g. CIMS / 1mg)', 'Proprietary Verified Database'],
  },
];

export const SpecQuestionsView: React.FC<SpecQuestionsViewProps> = ({ onBackToApp }) => {
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({
    q1: 'English + Hindi (Recommended)',
    q2: 'Both Video & Chat (Recommended)',
    q3: '90 Days (Recommended per CDSCO standard)',
    q4: 'Clinical Advisory Board (Allopathy + AYUSH)',
    q5: 'Both 112 & 108 + Tele-MANAS (Implemented)',
    q6: 'National Formulary of India (NFI) API',
  });

  return (
    <div className="space-y-6">
      <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-200 text-xs font-bold uppercase tracking-wider mb-2">
              <HelpCircle className="w-3.5 h-3.5" />
              Product Spec Review · @Ameya
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#221912] dark:text-white">
              Open Product Questions & Architectural Decisions
            </h2>
            <p className="text-xs sm:text-sm text-[#6d5948] dark:text-slate-400 mt-1 max-w-2xl">
              This panel addresses each open item listed in the product specification, showing how the prototype implements them and proposed recommendations for production.
            </p>
          </div>

          <button
            onClick={onBackToApp}
            className="px-4 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white rounded-xl text-xs font-bold shadow-xs shrink-0"
          >
            Return to Healthcare Platform
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {SPEC_QUESTIONS.map((item, idx) => (
          <div
            key={item.id}
            className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-5 sm:p-6 shadow-xs space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] text-[#221912] dark:text-slate-200 shrink-0 mt-0.5">
                  {item.icon}
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[#26336b] dark:text-indigo-300 uppercase tracking-wide">
                    Question {idx + 1}
                  </span>
                  <h3 className="font-bold text-base text-[#221912] dark:text-white mt-0.5">
                    {item.question}
                  </h3>
                </div>
              </div>

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  item.status === 'addressed-in-prototype'
                    ? 'bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300'
                    : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                }`}
              >
                {item.status === 'addressed-in-prototype' ? '✓ Implemented in Prototype' : 'Open for Launch'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#edf0fb]/70 dark:bg-[#181f36] border border-[#b7c2ef] dark:border-[#273154] space-y-1">
                <div className="font-bold text-[#26336b] dark:text-indigo-200">
                  Engineering Recommendation:
                </div>
                <div className="text-[#221912] dark:text-slate-300 leading-relaxed">
                  {item.recommendation}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#f4ebd9]/60 dark:bg-[#0e1222] border border-[#e2d5c0] dark:border-[#273154] space-y-1">
                <div className="font-bold text-[#221912] dark:text-slate-200">
                  Prototype Implementation Status:
                </div>
                <div className="text-[#5d473a] dark:text-slate-400 leading-relaxed">
                  {item.prototypeImplementation}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#ebe0cd] dark:border-[#273154] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#6d5948] dark:text-slate-400 font-medium">Reviewer Decision:</span>
              <div className="flex flex-wrap gap-1.5">
                {item.options.map(opt => (
                  <button
                    key={opt}
                    onClick={() =>
                      setSelectedChoices(prev => ({
                        ...prev,
                        [item.id]: opt,
                      }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                      selectedChoices[item.id] === opt
                        ? 'bg-[#26336b] text-white border-[#26336b]'
                        : 'bg-[#fffdf9] dark:bg-[#181f36] text-[#5d473a] dark:text-slate-300 border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
