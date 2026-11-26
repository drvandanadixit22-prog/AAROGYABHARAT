export type BmiCountryCode =
  | 'india'
  | 'usa'
  | 'uk'
  | 'canada'
  | 'eu'
  | 'japan'
  | 'china'
  | 'singapore'
  | 'germany'
  | 'france'
  | 'brazil'
  | 'australia'
  | 'uae'
  | 'southafrica';

export interface BmiCategoryInfo {
  key: 'underweight' | 'normal' | 'overweight' | 'obese1' | 'obese2';
  label: string;
  rangeLabel: string;
  toneClass: string;
  advice: string;
}

export interface BmiCountryStandard {
  code: BmiCountryCode;
  name: string;
  authority: string;
  flag: string;
  normalMin: number;
  normalMax: number;
  overweightMax: number;
  obese1Max: number;
  summaryNote: string;
}

export const BMI_COUNTRY_STANDARDS: Record<BmiCountryCode, BmiCountryStandard> = {
  india: {
    code: 'india',
    name: 'India (ICMR / Asia-Pacific)',
    authority: 'ICMR & Ministry of Health Consensus',
    flag: 'IN',
    normalMin: 18.5,
    normalMax: 22.9,
    overweightMax: 24.9,
    obese1Max: 29.9,
    summaryNote:
      'Indian guidelines flag overweight starting at BMI 23.0 and obesity at 25.0 because South Asian adults carry higher visceral fat at lower body weights.',
  },
  usa: {
    code: 'usa',
    name: 'United States (CDC / WHO)',
    authority: 'CDC & NIH Standard',
    flag: 'US',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
    summaryNote:
      'US CDC defines 18.5–24.9 as Normal Weight, 25.0–29.9 as Overweight, and 30.0+ as Obesity.',
  },
  uk: {
    code: 'uk',
    name: 'United Kingdom (NHS)',
    authority: 'NHS / NICE Guidelines',
    flag: 'UK',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
    summaryNote:
      'NHS uses 18.5–24.9 for the general population, while advising lower action thresholds (23.0 / 27.5) for South Asian adults.',
  },
  canada: {
    code: 'canada',
    name: 'Canada (Health Canada)',
    authority: 'Health Canada Guidelines',
    flag: 'CA',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
    summaryNote:
      'Health Canada uses international WHO ranges: 18.5–24.9 Normal, 25.0–29.9 Overweight, 30.0+ Obesity.',
  },
  eu: {
    code: 'eu',
    name: 'Europe / Australia (WHO)',
    authority: 'WHO International Standard',
    flag: 'EU',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
    summaryNote:
      'Standard European & Australian cutoffs define 18.5–24.9 as Healthy Weight and 25.0–29.9 as Overweight.',
  },
  japan: {
    code: 'japan',
    name: 'Japan (JASSO)',
    authority: 'Japan Society for the Study of Obesity',
    flag: 'JP',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 24.9,
    obese1Max: 29.9,
    summaryNote:
      'JASSO classifies 18.5–24.9 as Normal Weight and starts Obesity Class 1 directly at BMI 25.0.',
  },
  china: {
    code: 'china',
    name: 'China (WGOC)',
    authority: 'Working Group on Obesity in China',
    flag: 'CN',
    normalMin: 18.5,
    normalMax: 23.9,
    overweightMax: 27.9,
    obese1Max: 31.9,
    summaryNote:
      'Chinese national cutoffs define 18.5–23.9 as Normal, 24.0–27.9 as Overweight, and 28.0+ as Obesity.',
  },
  singapore: {
    code: 'singapore',
    name: 'Singapore (HPB Risk Cutoffs)',
    authority: 'Singapore Health Promotion Board',
    flag: 'SG',
    normalMin: 18.5,
    normalMax: 22.9,
    overweightMax: 27.4,
    obese1Max: 32.4,
    summaryNote:
      'Singapore HPB sets 18.5–22.9 as Low Risk, 23.0–27.4 as Moderate Risk, and 27.5+ as High Risk.',
  },
  germany: {
    code: 'germany',
    name: 'Germany (DGE)',
    authority: 'German Nutrition Society',
    flag: 'DE',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
    summaryNote:
      'German DGE follows standard WHO classifications with emphasis on Mediterranean diet and active lifestyle.',
  },
  france: {
    code: 'france',
    name: 'France (ANSES)',
    authority: 'French Agency for Food Safety',
    flag: 'FR',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
    summaryNote:
      'ANSES utilizes standard European BMI classifications aligned with nutritional monitoring guidelines.',
  },
  brazil: {
    code: 'brazil',
    name: 'Brazil (Ministry of Health / SISVAN)',
    authority: 'Sistema de Vigilância Alimentar e Nutricional',
    flag: 'BR',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
    summaryNote:
      'Brazilian health guidelines follow WHO thresholds with specific focus on primary healthcare dietary markers.',
  },
  australia: {
    code: 'australia',
    name: 'Australia (NHMRC)',
    authority: 'National Health and Medical Research Council',
    flag: 'AU',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
    summaryNote:
      'Australian NHMRC adopts standard WHO ranges for adults with clinical guidance on waist circumference.',
  },
  uae: {
    code: 'uae',
    name: 'United Arab Emirates (MoHAP)',
    authority: 'Ministry of Health and Prevention',
    flag: 'AE',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
    summaryNote:
      'UAE MoHAP follows WHO standards with regional cardiovascular risk profiling and diabetes prevention programs.',
  },
  southafrica: {
    code: 'southafrica',
    name: 'South Africa (NDoH)',
    authority: 'National Department of Health',
    flag: 'ZA',
    normalMin: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
    summaryNote:
      'South African guidelines align with international WHO standards while addressing non-communicable disease prevention.',
  },
};

export interface BmiEvaluationResult {
  bmi: number;
  bmiRounded: string;
  standard: BmiCountryStandard;
  category: BmiCategoryInfo;
  idealMinKg: number;
  idealMaxKg: number;
  differsFromIndia: boolean;
  indiaCategoryLabel: string;
  usaCategoryLabel: string;
}

export function classifyBmiForStandard(bmi: number, std: BmiCountryStandard): BmiCategoryInfo {
  const r = Number(bmi.toFixed(1));
  if (r < std.normalMin) {
    return {
      key: 'underweight',
      label: 'Underweight',
      rangeLabel: `< ${std.normalMin}`,
      toneClass:
        'text-[#5a4326] dark:text-amber-200 bg-[#f6ecd9] dark:bg-amber-950/50 border-[#dcc399] dark:border-amber-800',
      advice:
        'Focus on balanced protein, healthy fats (nuts, dairy/dal), and gentle strength-building yoga to build lean vitality.',
    };
  }
  if (r <= std.normalMax) {
    return {
      key: 'normal',
      label: std.code === 'singapore' ? 'Healthy / Low Risk' : 'Normal Healthy Weight',
      rangeLabel: `${std.normalMin}–${std.normalMax}`,
      toneClass:
        'text-[#26336b] dark:text-indigo-200 bg-[#edf0fb] dark:bg-indigo-950/60 border-[#bcc6ef] dark:border-indigo-800',
      advice:
        'Within the healthy range for your selected country standard. Maintain regular daily movement, balanced home meals, and Suryanamaskar.',
    };
  }
  if (std.overweightMax > std.normalMax && r <= std.overweightMax) {
    return {
      key: 'overweight',
      label: std.code === 'singapore' ? 'Moderate Risk (Overweight)' : 'Overweight',
      rangeLabel: `${(std.normalMax + 0.1).toFixed(1)}–${std.overweightMax}`,
      toneClass:
        'text-[#7c4a2d] dark:text-amber-200 bg-[#f7ead9] dark:bg-amber-950/40 border-[#dfb98f] dark:border-amber-800',
      advice:
        'Incorporate 30–40 mins daily brisk walking, cut refined sugars/fried foods, and explore guided wellness yoga in the Wellness Arcade.',
    };
  }
  if (r <= std.obese1Max) {
    return {
      key: 'obese1',
      label: std.code === 'singapore' ? 'High Risk (Obesity I)' : 'Obesity Class I',
      rangeLabel: `${(std.overweightMax + 0.1).toFixed(1)}–${std.obese1Max}`,
      toneClass:
        'text-[#8c2d1f] dark:text-rose-200 bg-[#fbeae7] dark:bg-rose-950/50 border-[#e4aba2] dark:border-rose-800',
      advice:
        'Prioritize joint-friendly fat-burn yoga, fiber-rich whole meals, warm jeera/lemon hydration, and routine BP/sugar screening.',
    };
  }
  return {
    key: 'obese2',
    label: std.code === 'singapore' ? 'Very High Risk (Obesity II)' : 'Obesity Class II+',
    rangeLabel: `>= ${(std.obese1Max + 0.1).toFixed(1)}`,
    toneClass:
      'text-[#7a1e17] dark:text-rose-200 bg-[#f8dedb] dark:bg-rose-950/70 border-[#dc8f87] dark:border-rose-700',
    advice:
      'Start safely with chair/wall-modified yoga and low-impact walking while consulting a physician for a tailored metabolic plan.',
  };
}

export function evaluateBmiByCountry(
  weightKg: number,
  heightCm: number,
  countryCode: BmiCountryCode
): BmiEvaluationResult {
  const safeH = Math.max(100, Math.min(235, Number.isFinite(heightCm) ? heightCm : 165));
  const safeW = Math.max(20, Math.min(300, Number.isFinite(weightKg) ? weightKg : 65));
  const heightM = safeH / 100;
  const bmi = safeW / (heightM * heightM);
  const std = BMI_COUNTRY_STANDARDS[countryCode] || BMI_COUNTRY_STANDARDS.india;
  const category = classifyBmiForStandard(bmi, std);
  const indiaCategory = classifyBmiForStandard(bmi, BMI_COUNTRY_STANDARDS.india);
  const usaCategory = classifyBmiForStandard(bmi, BMI_COUNTRY_STANDARDS.usa);

  return {
    bmi,
    bmiRounded: bmi.toFixed(1),
    standard: std,
    category,
    idealMinKg: Math.round(std.normalMin * heightM * heightM),
    idealMaxKg: Math.round(std.normalMax * heightM * heightM),
    differsFromIndia: category.key !== indiaCategory.key,
    indiaCategoryLabel: indiaCategory.label,
    usaCategoryLabel: usaCategory.label,
  };
}

export interface BpClassification {
  label: string;
  toneClass: string;
  guidance: string;
}

export function classifyBloodPressure(systolic: number, diastolic: number): BpClassification {
  if (systolic >= 180 || diastolic >= 120) {
    return {
      label: 'Hypertensive Urgency / Crisis',
      toneClass: 'text-rose-800 dark:text-rose-200 bg-rose-100 dark:bg-rose-950 border-rose-400',
      guidance: 'If accompanied by chest pain, breathlessness, or vision changes, call 112/108 immediately.',
    };
  }
  if (systolic >= 140 || diastolic >= 90) {
    return {
      label: 'High BP (Stage 2 Hypertension)',
      toneClass: 'text-[#8c2d1f] dark:text-rose-200 bg-[#fbeae7] dark:bg-rose-950/60 border-[#e4aba2]',
      guidance: 'Schedule a doctor consultation, limit sodium intake, and avoid heavy breath-retention yoga.',
    };
  }
  if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
    return {
      label: 'Stage 1 Elevated / Hypertension',
      toneClass: 'text-[#7c4a2d] dark:text-amber-200 bg-[#f7ead9] dark:bg-amber-950/50 border-[#dfb98f]',
      guidance: 'Track daily readings, practice 4-2-6 calm breathing, walk 30 mins daily, and reduce salt.',
    };
  }
  if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
    return {
      label: 'Elevated Blood Pressure',
      toneClass: 'text-[#7c4a2d] dark:text-amber-200 bg-[#fbf0df] dark:bg-amber-950/40 border-[#e5c79f]',
      guidance: 'Slightly above optimal. Daily pranayama, hydration, and light aerobic activity help normalize.',
    };
  }
  if (systolic < 90 || diastolic < 60) {
    return {
      label: 'Low Blood Pressure (Hypotension)',
      toneClass: 'text-[#5a4326] dark:text-amber-200 bg-[#f6ecd9] dark:bg-amber-950/50 border-[#dcc399]',
      guidance: 'Hydrate with ORS/fluids and rise slowly from seated or lying yoga poses.',
    };
  }
  return {
    label: 'Optimal Normal (< 120 / 80)',
    toneClass: 'text-[#26336b] dark:text-indigo-200 bg-[#edf0fb] dark:bg-indigo-950/60 border-[#bcc6ef]',
    guidance: 'Healthy adult resting blood pressure. Keep up steady hydration and balanced sleep.',
  };
}
