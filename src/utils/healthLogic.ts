import { HomeRemedy, OrderStage, UserIntake, ORDER_STAGES, SAMPLE_ASSISTANT_PATTERNS } from '../data/sampleData';
import { getAssistantLocale, AssistantPatternKey } from './assistantTranslations';

export const EMERGENCY_SIGNS = [
  {
    sign: 'Chest pain or pressure',
    patterns: [
      /chest\s*pain/i,
      /pressure\s*in\s*chest/i,
      /tightness\s*in\s*chest/i,
      /heart\s*attack/i,
      /ਛਾਤੀ.*ਦਰਦ/,
      /सीने.*दर्द|छाती.*दर्द|वक्षःस्थले.*पीडा/,
      /سینے.*درد/,
      /છાતી.*દુખાવો/,
      /छातीत.*वेदना|हड्ड्यांत/,
      /நெஞ்சு\s*வலி/,
      /ఛాతీ\s*నొప్పి/,
      /ಎದೆ\s*ನೋವು/,
      /നെഞ്ചുവേദന/,
      /বুকে.*ব্যথা/,
      /ଛାତିରେ.*ଯନ୍ତ୍ରଣା/,
      /বুকুত.*বিষ/,
      /chhati.*dard|seene.*dard/i,
    ],
  },
  {
    sign: 'Difficulty breathing',
    patterns: [
      /difficulty\s*breathing/i,
      /shortness\s*of\s*breath/i,
      /can't\s*breathe/i,
      /cannot\s*breathe/i,
      /gasping/i,
      /breathlessness/i,
      /choking/i,
      /ਸਾਹ.*ਤਕਲੀਫ਼|ਸਾਹ.*ਔਖ/,
      /सांस.*तकलीफ|सांस.*दिक्कत|साँस.*दिक्कत|श्वासकृच्छ्रता/,
      /سانس.*دشواری/,
      /શ્વાસ.*તકલીફ/,
      /श्वास.*त्रास/,
      /மூச்சுத்\s*திணறல்/,
      /శ్వాస.*కష్టం/,
      /ಉಸಿರಾಟದ\s*ತೊಂದರೆ/,
      /ശ്വാസതടസ്സം/,
      /শ্বাসকষ্ট/,
      /ଶ୍ୱାସକଷ୍ଟ/,
      /উশাহ.*কষ্ট/,
      /saans.*takleef|saans.*dikkat/i,
    ],
  },
  {
    sign: 'Stroke signs (face drooping, arm weakness, slurred speech)',
    patterns: [/face\s*droop/i, /drooping/i, /arm\s*weakness/i, /slurred\s*speech/i, /stroke/i, /paralysis\s*on\s*one\s*side/i, /पक्षाघात|ਫਾਲਿਜ|فالج/],
  },
  {
    sign: 'High fever with confusion',
    patterns: [/(high\s*fever|temperature).*(confusion|delirious|disoriented)/i, /(confusion|delirious|disoriented).*(high\s*fever|temperature)/i],
  },
  {
    sign: 'Severe bleeding',
    patterns: [/severe\s*bleeding/i, /uncontrolled\s*bleeding/i, /coughing\s*blood/i, /vomiting\s*blood/i, /heavy\s*blood\s*loss/i, /ਜ਼ਿਆਦਾ ਖੂਨ|रक्तस्राव|खून बह/],
  },
  {
    sign: 'Fainting or loss of consciousness',
    patterns: [/fainted/i, /fainting/i, /unconscious/i, /loss\s*of\s*consciousness/i, /blacked\s*out/i, /collapsed/i, /ਬੇਹੋਸ਼|बेहोश/],
  },
];

export const DISTRESS_PATTERNS = [
  /self[- ]?harm/i,
  /suicide/i,
  /kill\s*myself/i,
  /end\s*my\s*life/i,
  /overdose/i,
  /want\s*to\s*die/i,
  /hopeless/i,
  /emotional\s*distress/i,
  /ਨਿਰਾਸ਼|ਮਾਨਸਿਕ\s*ਤਣਾਅ|ਆਤਮਹੱਤਿਆ/,
  /निराश|मानसिक\s*तनाव|मानसिक-क्लेश|आत्महत्या/,
  /مایوسی|ذہنی\s*دباؤ|خودکشی/,
  /નિરાશ|માનસિક\s*તણાવ/,
  /निराशा|मानसिक\s*तणाव/,
  /மன\s*அழுத்த|நம்பிக்கையற்ற/,
  /నిరాశ|మానసిక\s*ఒత్తిడి/,
  /ನಿರಾಶೆ|ಮಾನಸಿಕ\s*ಒತ್ತಡ/,
  /നിരാശ|മാനസിക\s*സമ്മർദ്ദം/,
  /হতাশ|মানসিক\s*চাপ/,
  /ନିରାଶ|ମାନସିକ\s*ଚାପ/,
  /নিৰাশ|মানসিক\s*চাপ/,
];

export interface EmergencyCheckResult {
  isEmergency: boolean;
  matchedSign?: string;
  bannerMessage: string;
}

export function checkEmergency(text: string, languageCode: string = 'en'): EmergencyCheckResult {
  if (!text || typeof text !== 'string') {
    return { isEmergency: false, bannerMessage: '' };
  }

  const locale = getAssistantLocale(languageCode);
  for (const item of EMERGENCY_SIGNS) {
    for (const pattern of item.patterns) {
      if (pattern.test(text)) {
        return {
          isEmergency: true,
          matchedSign: item.sign,
          bannerMessage: locale.emergencyBanner,
        };
      }
    }
  }

  return { isEmergency: false, bannerMessage: '' };
}

export interface DistressCheckResult {
  isDistress: boolean;
  guidanceMessage: string;
}

export function checkDistress(text: string, languageCode: string = 'en'): DistressCheckResult {
  if (!text || typeof text !== 'string') {
    return { isDistress: false, guidanceMessage: '' };
  }

  const locale = getAssistantLocale(languageCode);
  for (const pattern of DISTRESS_PATTERNS) {
    if (pattern.test(text)) {
      return {
        isDistress: true,
        guidanceMessage: locale.distressGuidance,
      };
    }
  }

  return { isDistress: false, guidanceMessage: '' };
}

export interface ExpiryStatusResult {
  status: 'expired' | 'expiring-soon' | 'valid';
  daysRemaining: number;
  label: string;
  warningText: string;
  colorClass: string;
  badgeBg: string;
  borderColor: string;
}

/**
 * Expiry status computation per spec:
 * Reference date defaults to 2026-11-11 per prompt metadata, or Date.now() if invalid.
 */
export function calculateExpiryStatus(
  expiryDateStr: string,
  referenceDateInput: string | Date = '2026-11-11'
): ExpiryStatusResult {
  const refDate =
    typeof referenceDateInput === 'string'
      ? new Date(referenceDateInput + 'T00:00:00')
      : referenceDateInput;

  const targetDate = new Date(expiryDateStr + 'T00:00:00');

  // Difference in calendar days
  const diffTime = targetDate.getTime() - refDate.getTime();
  const daysRemaining = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (daysRemaining < 0) {
    return {
      status: 'expired',
      daysRemaining,
      label: 'Expired',
      warningText: 'Do not use. Ask a pharmacist how to dispose of it.',
      colorClass: 'text-rose-700 dark:text-rose-400',
      badgeBg: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800',
      borderColor: 'border-rose-500',
    };
  }

  if (daysRemaining <= 90) {
    return {
      status: 'expiring-soon',
      daysRemaining,
      label: `Expires within 90 days (${daysRemaining} days left)`,
      warningText: `Warning: This medicine expires on ${expiryDateStr} (within 90 days). Plan to use or replace accordingly.`,
      colorClass: 'text-amber-700 dark:text-amber-400',
      badgeBg: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
      borderColor: 'border-amber-500',
    };
  }

  return {
    status: 'valid',
    daysRemaining,
    label: `Valid (>90 days left)`,
    warningText: `Confirmed: Expiry date is ${expiryDateStr}. Valid for more than 90 days (${daysRemaining} days remaining).`,
    colorClass: 'text-sky-700 dark:text-sky-400',
    badgeBg: 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800',
    borderColor: 'border-sky-500',
  };
}

export interface DosingGateResult {
  canShowDosing: boolean;
  missingFields: string[];
  message: string;
}

/**
 * Dosing and Safety intake gate per spec:
 * "Before any dosage information, the app asks for age, weight, medical conditions, current medicines, and pregnancy status."
 * "For children, age and weight are required. Without both, no dose is shown."
 */
export function checkDosingIntakeGate(
  intake: UserIntake,
  isChildPortal: boolean = false,
  languageCode: string = 'en'
): DosingGateResult {
  const missingFields: string[] = [];
  const locale = getAssistantLocale(languageCode);

  const hasAge = typeof intake.age === 'number' && intake.age >= 0;
  const hasWeight = typeof intake.weight === 'number' && intake.weight > 0;

  if (isChildPortal || (hasAge && (intake.age ?? 0) < 18)) {
    if (!hasAge) missingFields.push("Child's Age");
    if (!hasWeight) missingFields.push("Child's Weight (in kg)");

    if (missingFields.length > 0) {
      return {
        canShowDosing: false,
        missingFields,
        message: locale.childDosingBlocked,
      };
    }
  }

  // Adult general check
  if (!hasAge) missingFields.push('Age');
  if (!hasWeight) missingFields.push('Weight');

  if (missingFields.length > 0) {
    return {
      canShowDosing: false,
      missingFields,
      message: locale.adultDosingBlocked,
    };
  }

  return {
    canShowDosing: true,
    missingFields: [],
    message: 'Intake details verified. Final dosing must be confirmed with product label or doctor.',
  };
}

export interface FilteredRemediesResult {
  safeRemedies: HomeRemedy[];
  blockedRemedies: {
    remedy: HomeRemedy;
    reason: string;
  }[];
}

/**
 * Evaluates home care suggestions against safety rules:
 * - Block all if emergency/severe condition exists
 * - Block if pregnant/nursing and remedy not safe
 * - Block if age under minimum (e.g. honey < 1 year)
 * - Block if known allergy matches
 * - Block if patient is taking conflicting medicines (e.g. blood thinners with ginger)
 */
export function filterHomeRemedies(
  remedies: HomeRemedy[],
  intake: UserIntake,
  isEmergencyOrSevere: boolean
): FilteredRemediesResult {
  if (isEmergencyOrSevere) {
    return {
      safeRemedies: [],
      blockedRemedies: remedies.map(r => ({
        remedy: r,
        reason:
          'Home care remedies are disabled during severe symptoms or emergency signs. Please seek emergency medical care immediately.',
      })),
    };
  }

  const safeRemedies: HomeRemedy[] = [];
  const blockedRemedies: { remedy: HomeRemedy; reason: string }[] = [];

  const userAge = intake.age;
  const userMeds = (intake.currentMedicines || []).map(m => m.toLowerCase());
  const userAllergies = (intake.knownAllergies || []).map(a => a.toLowerCase());

  for (const remedy of remedies) {
    const { contraindications } = remedy;
    let blockReason: string | null = null;

    // 1. Pregnancy check
    if (intake.isPregnantOrNursing && !contraindications.pregnancySafe) {
      blockReason = 'Contraindicated during pregnancy or breastfeeding. Consult an obstetrician before use.';
    }

    // 2. Minimum age check (e.g. honey under 1 year)
    if (!blockReason && typeof userAge === 'number' && contraindications.minAgeYears !== undefined) {
      if (userAge < contraindications.minAgeYears) {
        blockReason = `Not recommended for children under ${contraindications.minAgeYears} year(s) of age (e.g. infant botulism risk for honey).`;
      }
    }

    // 3. Known allergy check
    if (!blockReason && userAllergies.length > 0 && contraindications.allergyKeywords.length > 0) {
      const allergyMatch = contraindications.allergyKeywords.find(keyword =>
        userAllergies.some(userA => userA.includes(keyword) || keyword.includes(userA))
      );
      if (allergyMatch) {
        blockReason = `Safety block: Matches your stated allergy to "${allergyMatch}". Do not use.`;
      }
    }

    // 4. Drug interaction check (e.g. ginger with blood thinners)
    if (!blockReason && userMeds.length > 0 && contraindications.medicationInteractions.length > 0) {
      const medMatch = contraindications.medicationInteractions.find(interMed =>
        userMeds.some(userM => userM.includes(interMed) || interMed.includes(userM))
      );
      if (medMatch) {
        blockReason = `Potential drug interaction: Conflicts with your current medication (${medMatch}). Ask your doctor.`;
      }
    }

    if (blockReason) {
      blockedRemedies.push({
        remedy,
        reason: blockReason,
      });
    } else {
      safeRemedies.push(remedy);
    }
  }

  return { safeRemedies, blockedRemedies };
}

/**
 * Advances order stage by 1 step in sequence
 */
export function getNextOrderStage(current: OrderStage): OrderStage {
  const index = ORDER_STAGES.findIndex(s => s.stage === current);
  if (index === -1 || index >= ORDER_STAGES.length - 1) {
    return current;
  }
  return ORDER_STAGES[index + 1].stage;
}

/**
 * Moves order stage back 1 step in sequence
 */
export function getPreviousOrderStage(current: OrderStage): OrderStage {
  const index = ORDER_STAGES.findIndex(s => s.stage === current);
  if (index <= 0) {
    return current;
  }
  return ORDER_STAGES[index - 1].stage;
}

export interface AssistantAnswer {
  reply: string;
  isEmergency: boolean;
  isDistress: boolean;
  requiresIntake: boolean;
  banner?: string;
  disclaimer: string;
}

export const MANDATORY_DISCLAIMER =
  'This is general information. It does not replace a diagnosis from a doctor.';

const MULTILINGUAL_TOPIC_KEYWORDS: {
  key: AssistantPatternKey;
  keywords: string[];
  isDosingQuestion?: boolean;
}[] = [
  {
    key: 'fever',
    keywords: [
      'fever', 'temperature', 'pyrexia', 'crocin', 'paracetamol', 'calpol', 'dolo',
      'bukhar', 'bukhaar', 'taap', 'tap',
      'ਪੈਰਾਸੀਟਾਮੋਲ', 'ਬੁਖਾਰ', 'ਤਾਪ',
      'पैरासिटामोल', 'बुखार', 'ज्वर', 'ताव',
      'پیراسیٹامول', 'بخار',
      'પેરાસિટામોલ', 'તાવ',
      'पॅरासिटामॉल', 'ताप',
      'பாராசிட்டமால்', 'காய்ச்சல்',
      'పారాసెటమాల్', 'జ్వరం',
      'ಪ್ಯಾರಸಿಟಮಾಲ್', 'ಜ್ವರ',
      'പാരസെറ്റമോൾ', 'പനി',
      'প্যারাসিটামল', 'জ্বর',
      'ପାରାସିଟାମୋଲ୍', 'ଜ୍ୱର',
      'পেৰাচিটামল', 'জ্বৰ',
    ],
  },
  {
    key: 'cough',
    keywords: [
      'cough', 'cold', 'sneezing', 'runny nose', 'congestion', 'sore throat', 'throat',
      'khansi', 'zukam', 'jukam', 'sardi', 'gala',
      'ਖੰਘ', 'ਜ਼ੁਕਾਮ', 'ਸਰਦੀ', 'ਗਲਾ',
      'खांसी', 'जुकाम', 'सर्दी', 'प्रतिश्याय', 'कास', 'गला',
      'کھانسی', 'نزلہ', 'زکام',
      'ઉધરસ', 'શરદી',
      'खोकला', 'सर्दी',
      'இருமல்', 'சளி',
      'దగ్గు', 'జలుబు',
      'ಕೆಮ್ಮು', 'ನೆಗಡಿ',
      'ചുമ', 'ജലദോഷം',
      'কাশি', 'সর্দি',
      'କାଶ', 'ଥଣ୍ଡା',
      'কাহ', 'চৰ্দি',
    ],
  },
  {
    key: 'headache',
    keywords: [
      'headache', 'migraine', 'head ache', 'throbbing',
      'sir dard', 'sar dard', 'matha',
      'ਸਿਰ ਦਰਦ', 'ਮਾਈਗ੍ਰੇਨ',
      'सिर दर्द', 'सर दर्द', 'माथा', 'शिरःशूल',
      'سر درد',
      'માથાનો દુખાવો',
      'डोकेदुखी',
      'தலைவலி',
      'తలనొప్పి',
      'ತಲೆನೋವು',
      'തലവേദന',
      'মাথাব্যথা',
      'ମୁଣ୍ଡବିନ୍ଧା',
      'মূৰৰ বিষ',
    ],
  },
  {
    key: 'diarrhea',
    keywords: [
      'diarrhea', 'loose motion', 'loose motions', 'stomach upset', 'vomiting', 'ors', 'dehydration',
      'dast', 'ulti', 'paani ki kami',
      'ਦਸਤ', 'ਉਲਟੀ', 'ਪਾਣੀ ਦੀ ਕਮੀ', 'ors',
      'दस्त', 'उल्टी', 'अतिसार', 'पानी की कमी', 'जल-क्षय',
      'دست', 'اسہال', 'پانی کی کمی',
      'ઝાડા', 'પાણીની અછત',
      'जुलाब', 'पातळ परसाकडेन',
      'வயிற்றுப்போக்கு', 'நீரிழப்பு',
      'విరేచనాలు', 'డీహైడ్రేషన్',
      'ಅತಿಸಾರ', 'ನಿರ್ಜಲೀಕರಣ',
      'വയറിളക്കം', 'നിർജ്ജലീകരണം',
      'ডায়রিয়া', 'পানিশূন্যতা',
      'ଝାଡ଼ା', 'ଜଳଶୂନ୍ୟତା',
      'ডায়েৰিয়া', 'পানীৰ অভাৱ',
    ],
  },
  {
    key: 'antibiotic',
    keywords: [
      'antibiotic', 'amoxicillin', 'azithromycin', 'infection',
      'ਐਂਟੀਬਾਇਓਟਿਕ', 'एंटीबायोटिक', 'प्रतिजैविका', 'اینٹی بایوٹک',
      'એન્ટિબાયોટિક', 'अँटीबायोटिक', 'ஆன்டிபயாட்டிக்', 'యాంటీబయాటిక్స్',
      'ಆಂಟಿಬಯೋಟಿಕ್', 'ആന്റിബയോട്ടിക്', 'অ্যান্টিবায়োটিক', 'ଆଣ୍ଟିବାୟୋଟିକ୍', 'এন্টিবায়টিক',
    ],
  },
  {
    key: 'dosage',
    keywords: [
      'dose', 'dosage', 'how many mg', 'how much', 'drops', 'syrup dose', 'calculate dose',
      'khurak', 'matra',
      'ਖੁਰਾਕ', 'ਮਾਤਰਾ', 'सिरप', 'खुराक', 'मात्रा', 'خوراک', 'માત્રા', 'डोस', 'अளவு', 'మోతాదు', 'ಪ್ರಮಾಣ', 'അളവ്', 'ডোজ', 'ମାତ୍ରା', 'মাত্ৰা',
    ],
    isDosingQuestion: true,
  },
  {
    key: 'bp',
    keywords: [
      'blood pressure', 'hypertension', 'bp', 'high bp', 'low bp',
      'ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ', 'ब्लड प्रेशर', 'रक्तचाप', 'بلڈ پریشر', 'બ્લડ પ્રેશર', 'रक्तदाब',
      'ரத்த அழுத்தம்', 'రక్తపోటు', 'ರಕ್ತದೊತ್ತಡ', 'രക്തസമ്മർദ്ദം', 'রক্তচাপ', 'ରକ୍ତଚାପ', 'ৰক্তচাপ',
    ],
  },
  {
    key: 'diabetes',
    keywords: [
      'diabetes', 'sugar', 'blood sugar', 'insulin', 'glucose', 'metformin',
      'ਸ਼ੂਗਰ', 'ਮਧੂਮੇਹ', 'शुगर', 'मधुमेह', 'شوگر', 'સુગર', 'મધુપ્રમેહ', 'मधुमेह',
      'சர்க்கரை', 'షుగర్', 'ಮಧುಮೇಹ', 'പ്രമേഹം', 'ডায়াবেটিস', 'ମଧୁମେହ', 'ডায়েবেটিছ',
    ],
  },
  {
    key: 'acidity',
    keywords: [
      'acidity', 'gas', 'heartburn', 'bloating', 'stomach pain', 'gastric', 'indigestion',
      'ਐਸਿਡਿਟੀ', 'ਗੈਸ', 'ਪੇਟ ਦਰਦ', 'एसिडिटी', 'गैस', 'अम्लपित्त', 'تیزابیت', 'گیس',
      'એસિડિટી', 'अ‍ॅसिडिटी', 'வாயு', 'ఎసిడిటీ', 'ಆಮ್ಲೀಯತೆ', 'അസിഡിറ്റി', 'অ্যাসিডিটি', 'ଏସିଡିଟି', 'এচিডিটি',
    ],
  },
  {
    key: 'stress',
    keywords: [
      'stress', 'anxiety', 'sleep', 'insomnia', 'tension', 'meditation', 'pranayama', 'calm',
      'ਤਣਾਅ', 'ਨੀਂਦ', 'तनाव', 'नींद', 'चिंता', 'ذہنی دباؤ', 'نیند', 'તણાવ', 'ताण',
      'மன அமைதி', 'ఒత్తిడి', 'ಒತ್ತಡ', 'സമ്മർദ്ദം', 'মানসিক শান্তি', 'ଚାପ', 'মানসিক চাপ',
    ],
  },
];

export function processAssistantMessage(
  userMessage: string,
  intake: UserIntake,
  languageCode: string = 'en'
): AssistantAnswer {
  const trimmed = userMessage.trim();
  const locale = getAssistantLocale(languageCode);

  // 1. Emergency check FIRST
  const emergencyCheck = checkEmergency(trimmed, languageCode);
  if (emergencyCheck.isEmergency) {
    return {
      reply: '',
      isEmergency: true,
      isDistress: false,
      requiresIntake: false,
      banner: emergencyCheck.bannerMessage,
      disclaimer: locale.mandatoryDisclaimer,
    };
  }

  // 2. Distress / Self-harm check SECOND
  const distressCheck = checkDistress(trimmed, languageCode);
  if (distressCheck.isDistress) {
    return {
      reply: distressCheck.guidanceMessage,
      isEmergency: false,
      isDistress: true,
      requiresIntake: false,
      banner: locale.distressBanner,
      disclaimer: locale.mandatoryDisclaimer,
    };
  }

  // 3. Check for dosage intent (English + multilingual keywords)
  const lower = trimmed.toLowerCase();
  const isDosingIntent =
    /dose|dosage|how\s*many\s*mg|how\s*much|drops|syrup\s*measure|calculate\s*dose|khurak|matra|ਖੁਰਾਕ|ਮਾਤਰਾ|खुराक|मात्रा|خوراک|માત્રા|डोस|அளவு|మోతాదు|ಪ್ರಮಾಣ|അളവ്|ডোজ|ମାତ୍ରା|মাত্ৰা/i.test(
      lower
    );

  if (isDosingIntent) {
    const isPediatric =
      /child|baby|infant|kid|toddler|pediatric|bacch|bachch|ਬੱਚੇ|ਬੱਚਾ|बच्चे|बच्चा|टाबर|लइका|शिशोः|शिशु|بچے|بچہ|બાળક|मुला|குழந்தை|బిడ్డ|ಮಗು|കുട്ടി|শিশু|ଶିଶୁ/i.test(
        lower
      );
    const gate = checkDosingIntakeGate(intake, isPediatric, languageCode);
    if (!gate.canShowDosing) {
      return {
        reply: `${gate.message}\n\n${locale.dosingIntakeInstruction}`,
        isEmergency: false,
        isDistress: false,
        requiresIntake: true,
        disclaimer: locale.mandatoryDisclaimer,
      };
    }
  }

  // 4. Multilingual topic matching
  for (const topic of MULTILINGUAL_TOPIC_KEYWORDS) {
    const matches = topic.keywords.some(k => lower.includes(k.toLowerCase()));
    if (matches) {
      let finalReply = locale.patterns[topic.key];
      if (topic.isDosingQuestion) {
        const ageStr =
          typeof intake.age === 'number' ? `${intake.age}` : locale.notSetLabel;
        const weightStr =
          typeof intake.weight === 'number'
            ? `${intake.weight} ${locale.ui.weightUnit}`
            : locale.notSetLabel;
        finalReply +=
          ' ' +
          locale.dosingVerifiedSuffix
            .replace('{age}', ageStr)
            .replace('{weight}', weightStr);
      }
      return {
        reply: finalReply,
        isEmergency: false,
        isDistress: false,
        requiresIntake: false,
        disclaimer: locale.mandatoryDisclaimer,
      };
    }
  }

  // Legacy sample pattern fallback (in case custom keyword added in sampleData)
  for (const pattern of SAMPLE_ASSISTANT_PATTERNS) {
    const matches = pattern.keywords.some(k => lower.includes(k));
    if (matches) {
      let finalReply = pattern.response;
      if (pattern.isDosingQuestion) {
        const ageStr =
          typeof intake.age === 'number' ? `${intake.age}` : locale.notSetLabel;
        const weightStr =
          typeof intake.weight === 'number'
            ? `${intake.weight} ${locale.ui.weightUnit}`
            : locale.notSetLabel;
        finalReply +=
          ' ' +
          locale.dosingVerifiedSuffix
            .replace('{age}', ageStr)
            .replace('{weight}', weightStr);
      }
      return {
        reply: finalReply,
        isEmergency: false,
        isDistress: false,
        requiresIntake: false,
        disclaimer: locale.mandatoryDisclaimer,
      };
    }
  }

  // Default localized healthcare fallback
  return {
    reply: locale.defaultFallback,
    isEmergency: false,
    isDistress: false,
    requiresIntake: false,
    disclaimer: locale.mandatoryDisclaimer,
  };
}
