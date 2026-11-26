export type BillingCycle = 'monthly' | 'yearly';
export type SubscriptionTierId = 'individual' | 'family' | 'senior';

export interface SubscriptionPlan {
  id: SubscriptionTierId;
  discountPercent: number;
  monthlyPriceInr: number;
  yearlyPriceInr: number;
  membersCovered: number;
  recommended?: boolean;
  medicineFreeDelivery: boolean;
}

export interface ActiveSubscription {
  tierId: SubscriptionTierId;
  billingCycle: BillingCycle;
  discountPercent: number;
  priceInr: number;
  activatedAt: string;
  subscriberName: string;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'individual',
    discountPercent: 30,
    monthlyPriceInr: 250,
    yearlyPriceInr: 700,
    membersCovered: 1,
    medicineFreeDelivery: false,
  },
  {
    id: 'family',
    discountPercent: 45,
    monthlyPriceInr: 500,
    yearlyPriceInr: 1000,
    membersCovered: 4,
    recommended: true,
    medicineFreeDelivery: true,
  },
  {
    id: 'senior',
    discountPercent: 50,
    monthlyPriceInr: 450,
    yearlyPriceInr: 900,
    membersCovered: 2,
    medicineFreeDelivery: true,
  },
];

export function getPlanPrice(plan: SubscriptionPlan, cycle: BillingCycle): number {
  return cycle === 'monthly' ? plan.monthlyPriceInr : plan.yearlyPriceInr;
}

export function getYearlyBillingSavingsPercent(plan: SubscriptionPlan): number {
  const twelveMonths = plan.monthlyPriceInr * 12;
  if (twelveMonths <= 0) return 0;
  return Math.round(((twelveMonths - plan.yearlyPriceInr) / twelveMonths) * 100);
}

export function calculateDiscountedFee(
  baseFee: number,
  subscription: ActiveSubscription | null
): {
  originalFee: number;
  finalFee: number;
  discountPercent: number;
  savings: number;
} {
  const originalFee = Math.max(0, Math.round(baseFee));
  if (!subscription || subscription.discountPercent <= 0) {
    return {
      originalFee,
      finalFee: originalFee,
      discountPercent: 0,
      savings: 0,
    };
  }
  const discountPercent = Math.min(90, Math.max(0, subscription.discountPercent));
  const finalFee = Math.max(50, Math.round((originalFee * (100 - discountPercent)) / 100));
  return {
    originalFee,
    finalFee,
    discountPercent,
    savings: Math.max(0, originalFee - finalFee),
  };
}

export function calculateAnnualSavingsEstimate(
  visitsPerYear: number,
  avgConsultFee: number,
  plan: SubscriptionPlan,
  billingCycle: BillingCycle
): {
  withoutPlanCost: number;
  membershipCostYear: number;
  discountedVisitsCost: number;
  withPlanTotalCost: number;
  netSavings: number;
  breakEvenVisits: number;
} {
  const visits = Math.max(1, Math.round(visitsPerYear));
  const fee = Math.max(100, Math.round(avgConsultFee));
  const withoutPlanCost = visits * fee;
  const membershipCostYear =
    billingCycle === 'monthly' ? plan.monthlyPriceInr * 12 : plan.yearlyPriceInr;
  const perVisitDiscounted = Math.max(
    50,
    Math.round((fee * (100 - plan.discountPercent)) / 100)
  );
  const discountedVisitsCost = visits * perVisitDiscounted;
  const withPlanTotalCost = membershipCostYear + discountedVisitsCost;
  const netSavings = withoutPlanCost - withPlanTotalCost;
  const perVisitSaved = Math.max(1, fee - perVisitDiscounted);
  const breakEvenVisits = Math.ceil(membershipCostYear / perVisitSaved);

  return {
    withoutPlanCost,
    membershipCostYear,
    discountedVisitsCost,
    withPlanTotalCost,
    netSavings,
    breakEvenVisits,
  };
}

export function buildSubscriptionQrPayload(params: {
  tierId: SubscriptionTierId;
  billingCycle: BillingCycle;
  priceInr: number;
  discountPercent: number;
  subscriberName?: string;
  mode?: 'subscribe' | 'member-pass';
}): string {
  const mode = params.mode ?? 'subscribe';
  const planTitle =
    params.tierId === 'family'
      ? 'Aarogya Family Care'
      : params.tierId === 'senior'
      ? 'Varishtha Senior Care'
      : 'Swastha Individual Care';

  if (mode === 'member-pass') {
    const member = encodeURIComponent(params.subscriberName?.trim() || 'Aarogya Member');
    return `AAROGYABHARAT-PASS|PLAN=${params.tierId}|CYCLE=${params.billingCycle}|DISCOUNT=${params.discountPercent}PCT|MEMBER=${member}`;
  }

  const note = encodeURIComponent(
    `${planTitle} (${params.billingCycle}) - ${params.discountPercent}% Consult Discount`
  );
  return `upi://pay?pa=aarogyabharat.udaipur@upi&pn=AarogyaBharat%20Care&tn=${note}&am=${params.priceInr}&cu=INR`;
}

export interface SubscriptionUiText {
  navLabel: string;
  sectionKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  whySectionTitle: string;
  whySectionIntro: string;
  reasons: {
    title: string;
    body: string;
  }[];
  billingMonthly: string;
  billingYearly: string;
  yearlySaveFmt: string;
  plansHeading: string;
  plansSubheading: string;
  recommendedLabel: string;
  perMonth: string;
  perYear: string;
  offConsultationsFmt: string;
  membersCoveredFmt: string;
  activatePlanBtn: string;
  activePlanBtn: string;
  switchToPlanBtn: string;
  cancelPlanBtn: string;
  activePlanTitle: string;
  activePlanSubFmt: string;
  browseDoctorsDiscountBtn: string;
  calculatorTitle: string;
  calculatorSub: string;
  visitsPerYearLabel: string;
  avgFeeLabel: string;
  withoutPlanLabel: string;
  withPlanLabel: string;
  estimatedNetSavingsLabel: string;
  breakEvenFmt: string;
  prototypeNoticeTitle: string;
  prototypeNoticeBody: string;
  subscriberNameLabel: string;
  subscriberNamePlaceholder: string;
  confirmActivateBtn: string;
  qrSectionTitle: string;
  qrSectionSubtitle: string;
  qrScanCaption: string;
  qrPrototypeNote: string;
  qrCopyBtn: string;
  qrCopiedLabel: string;
  qrDownloadBtn: string;
  qrMemberPassLabel: string;
  planNames: Record<SubscriptionTierId, { name: string; audience: string; perks: string[] }>;
}

const EN_SUBSCRIPTION_UI: SubscriptionUiText = {
  navLabel: 'Subscriptions',
  sectionKicker: 'Community Care Membership · All Plans ₹1,000 or Under',
  heroTitle: 'Affordable Care Subscriptions Built to Reach Every Household',
  heroSubtitle:
    'Save 30% to 50% on online consultations across all 32 medical specialties. Every monthly and yearly plan stays at ₹1,000 or under—because reaching people with timely care matters more than profit.',
  whySectionTitle: 'Why We Offer These Subscriptions',
  whySectionIntro:
    'More than profit, our mission is to reach people—so families consult a doctor early instead of waiting until symptoms become urgent.',
  reasons: [
    {
      title: '1. Reach People First, Not Profit',
      body: 'Every monthly (₹250–₹500) and yearly (₹700–₹1,000) plan is intentionally capped at ₹1,000 or under so cost never blocks a household from seeking medical guidance.',
    },
    {
      title: '2. Timely Care Without Fee Hesitation',
      body: 'Many patients delay consulting a specialist because a ₹500–₹800 per-visit fee feels steep for early symptoms. Lowering consultation costs removes that barrier so mild issues are addressed early.',
    },
    {
      title: '3. Continuity for Chronic & Child Care',
      body: 'Managing diabetes, blood pressure, thyroid health, pregnancy, or pediatric growth requires regular follow-ups. Predictable low-cost plans make recurring check-ins accessible to all.',
    },
    {
      title: '4. Integrated Wellness Across Consults & Medicines',
      body: 'Combining 30%–50% discounted consultations with safe dosage guidance, expiry checks, and pharmacy order tracking keeps the whole family supported in one place.',
    },
  ],
  billingMonthly: 'Monthly Billing',
  billingYearly: 'Yearly Billing',
  yearlySaveFmt: 'Save up to {pct}% vs monthly',
  plansHeading: 'Choose a Monthly or Yearly Plan',
  plansSubheading: 'Your selected discount applies immediately across the Doctor Consultation directory and booking checkout.',
  recommendedLabel: 'Most Popular for Families',
  perMonth: '/ month',
  perYear: '/ year',
  offConsultationsFmt: '{pct}% OFF Consultations',
  membersCoveredFmt: 'Covers up to {count} member(s)',
  activatePlanBtn: 'Select Plan',
  activePlanBtn: 'Active Plan',
  switchToPlanBtn: 'Switch to This Plan',
  cancelPlanBtn: 'Cancel Subscription',
  activePlanTitle: 'Active Consultation Membership',
  activePlanSubFmt: '{plan} ({cycle}) · {pct}% consultation discount active across all doctor bookings',
  browseDoctorsDiscountBtn: 'Browse Doctors with Discount',
  calculatorTitle: 'Consultation Savings Estimator',
  calculatorSub: 'Estimate how much you save in a year based on your expected specialist visits.',
  visitsPerYearLabel: 'Expected consultations / year',
  avgFeeLabel: 'Average specialist fee',
  withoutPlanLabel: 'Without Subscription',
  withPlanLabel: 'Membership + Discounted Visits',
  estimatedNetSavingsLabel: 'Estimated Annual Net Savings',
  breakEvenFmt: 'Breaks even after ~{visits} consultation(s) per year',
  prototypeNoticeTitle: 'Prototype Subscription Mode',
  prototypeNoticeBody:
    'No real payment or auto-debit occurs here. Activating a plan immediately previews your discounted consultation fees inside the Doctors directory and booking flow.',
  subscriberNameLabel: 'Member / Family Head Name',
  subscriberNamePlaceholder: 'e.g. Vandana Dixit',
  confirmActivateBtn: 'Activate Prototype Plan',
  qrSectionTitle: 'Scan QR Code to Subscribe or Share Plan',
  qrSectionSubtitle:
    'Scan with any UPI / QR camera app to preview subscription details for your selected Monthly or Yearly plan.',
  qrScanCaption: 'UPI ID: aarogyabharat.udaipur@upi · Prototype Preview QR',
  qrPrototypeNote:
    'Prototype QR code for demonstration—scanning previews the UPI subscription details without processing a live payment.',
  qrCopyBtn: 'Copy QR Link',
  qrCopiedLabel: 'Copied',
  qrDownloadBtn: 'Download QR',
  qrMemberPassLabel: 'Active Member Discount QR Pass',
  planNames: {
    individual: {
      name: 'Swastha Individual Care',
      audience: 'For working adults & students',
      perks: [
        '30% OFF every online consultation across 32 specialties',
        'Priority booking slots with zero waiting queue fees',
        'Includes general medicine, dermatology, ENT & mental wellness',
      ],
    },
    family: {
      name: 'Aarogya Family Care',
      audience: 'For households with children & parents',
      perks: [
        '45% OFF consultations for up to 4 family members',
        'Covers Pediatrics (Child Care), Women’s Health & General Care',
        'Complimentary standard delivery on medicine orders',
      ],
    },
    senior: {
      name: 'Varishtha Senior & Chronic Care',
      audience: 'For seniors & ongoing chronic conditions',
      perks: [
        '50% OFF Cardiology, Diabetology, Geriatrics & Orthopaedics',
        'Covers up to 2 senior members with medication review support',
        'Complimentary standard delivery on medicine orders',
      ],
    },
  },
};

const SUBSCRIPTION_UI_MAP: Record<string, SubscriptionUiText> = {
  en: EN_SUBSCRIPTION_UI,
  hi: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'सदस्यता प्लान',
    sectionKicker: 'जन-सुलभ स्वास्थ्य सदस्यता · सभी प्लान ₹1,000 या उससे कम',
    heroTitle: 'हर घर तक पहुँचने वाले किफ़ायती परामर्श सदस्यता प्लान',
    heroSubtitle:
      'सभी 32 चिकित्सा विभागों में डॉक्टर परामर्श शुल्क पर 30% से 50% तक की छूट पाएँ। हर मासिक और वार्षिक प्लान ₹1,000 या उससे कम रखा गया है—क्योंकि मुनाफ़े से बढ़कर हमारा उद्देश्य लोगों तक पहुँचना है।',
    whySectionTitle: 'हम ये सदस्यता प्लान क्यों दे रहे हैं',
    whySectionIntro:
      'मुनाफ़े से अधिक हमारा उद्देश्य जन-जन तक सही समय पर चिकित्सा सलाह पहुँचाना है, ताकि परिवार गंभीर स्थिति का इंतज़ार न करें।',
    reasons: [
      {
        title: '1. मुनाफ़े से पहले लोगों तक पहुँच',
        body: 'सभी मासिक (₹250–₹500) और वार्षिक (₹700–₹1,000) प्लान जानबूझकर ₹1,000 के भीतर रखे गए हैं ताकि खर्च किसी परिवार की सेहत में बाधा न बने।',
      },
      {
        title: '2. बिना शुल्क संकोच के समय पर परामर्श',
        body: 'कई मरीज़ ₹500–₹800 प्रति विज़िट शुल्क के कारण शुरुआती लक्षणों पर डॉक्टर से मिलने में देरी करते हैं। कम परामर्श शुल्क से बीमारी बढ़ने से पहले ही सही सलाह मिल जाती है।',
      },
      {
        title: '3. क्रॉनिक और बाल स्वास्थ्य में निरंतर देखभाल',
        body: 'मधुमेह, ब्लड प्रेशर, थायरॉइड या बच्चों की सेहत के लिए नियमित फॉलो-अप ज़रूरी होता है। किफ़ायती प्लान बार-बार की जाँच को आसान बनाते हैं।',
      },
      {
        title: '4. परामर्श, खुराक सुरक्षा और दवाइयों का एकीकृत लाभ',
        body: 'रियायती डॉक्टर परामर्श के साथ सुरक्षित दवा जानकारी, एक्सपायरी जाँच और फार्मेसी ऑर्डर ट्रैकिंग एक ही स्थान पर जुड़ी रहती है।',
      },
    ],
    billingMonthly: 'मासिक प्लान',
    billingYearly: 'वार्षिक प्लान',
    yearlySaveFmt: 'मासिक की तुलना में {pct}% तक बचत',
    plansHeading: 'मासिक या वार्षिक प्लान चुनें',
    plansSubheading: 'आपकी चुनी हुई छूट तुरंत डॉक्टर परामर्श सूची और बुकिंग में लागू हो जाती है।',
    recommendedLabel: 'परिवारों के लिए सर्वाधिक लोकप्रिय',
    perMonth: '/ माह',
    perYear: '/ वर्ष',
    offConsultationsFmt: 'परामर्श पर {pct}% छूट',
    membersCoveredFmt: '{count} सदस्य तक शामिल',
    activatePlanBtn: 'प्लान चुनें',
    activePlanBtn: 'सक्रिय प्लान',
    switchToPlanBtn: 'इस प्लान पर बदलें',
    cancelPlanBtn: 'सदस्यता रद्द करें',
    activePlanTitle: 'सक्रिय परामर्श सदस्यता',
    activePlanSubFmt: '{plan} ({cycle}) · सभी डॉक्टर बुकिंग पर {pct}% छूट सक्रिय है',
    browseDoctorsDiscountBtn: 'छूट के साथ डॉक्टर देखें',
    calculatorTitle: 'परामर्श बचत कैलकुलेटर',
    calculatorSub: 'अपनी वार्षिक डॉक्टर विज़िट के अनुसार संभावित बचत देखें।',
    visitsPerYearLabel: 'साल में अनुमानित परामर्श',
    avgFeeLabel: 'औसत डॉक्टर शुल्क',
    withoutPlanLabel: 'बिना सदस्यता खर्च',
    withPlanLabel: 'सदस्यता + रियायती परामर्श',
    estimatedNetSavingsLabel: 'अनुमानित वार्षिक शुद्ध बचत',
    breakEvenFmt: 'लगभग {visits} परामर्श में प्लान की कीमत वसूल हो जाती है',
    prototypeNoticeTitle: 'प्रोटोटाइप सदस्यता मोड',
    prototypeNoticeBody:
      'यहाँ कोई वास्तविक भुगतान या ऑटो-डेबिट नहीं होता। प्लान सक्रिय करने पर डॉक्टर सेक्शन में रियायती शुल्क तुरंत दिखने लगते हैं।',
    subscriberNameLabel: 'सदस्य / परिवार प्रमुख का नाम',
    confirmActivateBtn: 'प्रोटोटाइप प्लान सक्रिय करें',
    qrSectionTitle: 'सदस्यता के लिए QR कोड स्कैन करें',
    qrSectionSubtitle:
      'अपनी चुनी हुई मासिक या वार्षिक सदस्यता का विवरण देखने के लिए किसी भी QR / UPI स्कैनर से स्कैन करें।',
    qrScanCaption: 'UPI ID: aarogyabharat.udaipur@upi · प्रोटोटाइप प्रीव्यू QR',
    qrPrototypeNote:
      'यह डेमो के लिए प्रोटोटाइप QR कोड है—कोई वास्तविक भुगतान नहीं लिया जाता।',
    qrCopyBtn: 'QR लिंक कॉपी करें',
    qrCopiedLabel: 'कॉपी हो गया',
    qrDownloadBtn: 'QR डाउनलोड करें',
    qrMemberPassLabel: 'सक्रिय सदस्य छूट QR पास',
    planNames: {
      individual: {
        name: 'स्वस्थ व्यक्तिगत केयर',
        audience: 'वयस्कों और छात्रों के लिए',
        perks: [
          'सभी 32 विभागों के ऑनलाइन परामर्श पर 30% छूट',
          'बिना प्रतीक्षा कतार के प्राथमिकता स्लॉट बुकिंग',
          'जनरल मेडिसिन, त्वचा, ईएनटी और मानसिक स्वास्थ्य शामिल',
        ],
      },
      family: {
        name: 'आरोग्य फैमिली केयर',
        audience: 'बच्चों और माता-पिता वाले परिवारों के लिए',
        perks: [
          '4 परिवार के सदस्यों तक के लिए परामर्श पर 45% छूट',
          'बाल रोग, महिला स्वास्थ्य और सामान्य चिकित्सा शामिल',
          'दवाइयों के ऑर्डर पर निःशुल्क मानक डिलीवरी',
        ],
      },
      senior: {
        name: 'वरिष्ठ व क्रॉनिक केयर',
        audience: 'वरिष्ठ नागरिकों और नियमित देखभाल के लिए',
        perks: [
          'हृदय रोग, मधुमेह, जराचिकित्सा व हड्डी रोग पर 50% छूट',
          '2 वरिष्ठ सदस्यों तक दवा समीक्षा सहायता शामिल',
          'दवाइयों के ऑर्डर पर निःशुल्क मानक डिलीवरी',
        ],
      },
    },
  },
  pa: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'ਮੈਂਬਰਸ਼ਿਪ ਪਲਾਨ',
    sectionKicker: 'ਲੋਕ-ਭਲਾਈ ਸਿਹਤ ਮੈਂਬਰਸ਼ਿਪ · ਸਾਰੇ ਪਲਾਨ ₹1,000 ਜਾਂ ਇਸ ਤੋਂ ਘੱਟ',
    heroTitle: 'ਹਰ ਘਰ ਤੱਕ ਪਹੁੰਚਣ ਵਾਲੇ ਕਿਫ਼ਾਇਤੀ ਸਿਹਤ ਸਬਸਕ੍ਰਿਪਸ਼ਨ',
    heroSubtitle:
      'ਸਾਰੇ 32 ਮੈਡੀਕਲ ਵਿਭਾਗਾਂ ਵਿੱਚ ਡਾਕਟਰ ਫ਼ੀਸ ਉੱਤੇ 30% ਤੋਂ 50% ਤੱਕ ਦੀ ਛੋਟ ਪਾਓ। ਹਰ ਮਹੀਨਾਵਾਰ ਤੇ ਸਾਲਾਨਾ ਪਲਾਨ ₹1,000 ਤੋਂ ਉੱਪਰ ਨਹੀਂ—ਕਿਉਂਕਿ ਮੁਨਾਫ਼ੇ ਨਾਲੋਂ ਵੱਧ ਸਾਡਾ ਮਕਸਦ ਲੋਕਾਂ ਤੱਕ ਪਹੁੰਚਣਾ ਹੈ।',
    whySectionTitle: 'ਅਸੀਂ ਇਹ ਸਬਸਕ੍ਰਿਪਸ਼ਨ ਕਿਉਂ ਦੇ ਰਹੇ ਹਾਂ',
    whySectionIntro:
      'ਮੁਨਾਫ਼ੇ ਨਾਲੋਂ ਵੱਧ ਸਾਡਾ ਉਦੇਸ਼ ਹਰ ਪਰਿਵਾਰ ਤੱਕ ਸਮੇਂ ਸਿਰ ਡਾਕਟਰੀ ਮਦਦ ਪਹੁੰਚਾਉਣਾ ਹੈ।',
    reasons: [
      {
        title: '1. ਮੁਨਾਫ਼ੇ ਨਾਲੋਂ ਪਹਿਲਾਂ ਲੋਕਾਂ ਤੱਕ ਪਹੁੰਚ',
        body: 'ਹਰ ਮਹੀਨਾਵਾਰ (₹250–₹500) ਅਤੇ ਸਾਲਾਨਾ (₹700–₹1,000) ਪਲਾਨ ₹1,000 ਜਾਂ ਉਸ ਤੋਂ ਘੱਟ ਰੱਖਿਆ ਗਿਆ ਹੈ ਤਾਂ ਜੋ ਖਰਚਾ ਕਿਸੇ ਪਰਿਵਾਰ ਦੇ ਇਲਾਜ ਵਿੱਚ ਰੁਕਾਵਟ ਨਾ ਬਣੇ।',
      },
      {
        title: '2. ਫ਼ੀਸ ਦੀ ਚਿੰਤਾ ਤੋਂ ਬਿਨਾਂ ਸਮੇਂ ਸਿਰ ਇਲਾਜ',
        body: 'ਕਈ ਮਰੀਜ਼ ₹500–₹800 ਫ਼ੀਸ ਕਰਕੇ ਸ਼ੁਰੂਆਤੀ ਲੱਛਣਾਂ ਵੇਲੇ ਡਾਕਟਰ ਕੋਲ ਜਾਣ ਤੋਂ ਝਿਜਕਦੇ ਹਨ। ਸਲਾਹ ਫ਼ੀਸ ਘਟਾਉਣ ਨਾਲ ਬਿਮਾਰੀ ਵਧਣ ਤੋਂ ਪਹਿਲਾਂ ਹੀ ਸਹੀ ਮਾਰਗਦਰਸ਼ਨ ਮਿਲਦਾ ਹੈ।',
      },
      {
        title: '3. ਪੁਰਾਣੀਆਂ ਬਿਮਾਰੀਆਂ ਅਤੇ ਬੱਚਿਆਂ ਦੀ ਲਗਾਤਾਰ ਸੰਭਾਲ',
        body: 'ਸ਼ੂਗਰ, ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ, ਥਾਇਰਾਇਡ ਜਾਂ ਬੱਚਿਆਂ ਦੀ ਸਿਹਤ ਲਈ ਨਿਯਮਤ ਫਾਲੋ-ਅੱਪ ਜ਼ਰੂਰੀ ਹੈ। ਕਿਫ਼ਾਇਤੀ ਪਲਾਨ ਵਾਰ-ਵਾਰ ਦੀ ਜਾਂਚ ਨੂੰ ਆਸਾਨ ਬਣਾਉਂਦੇ ਹਨ।',
      },
      {
        title: '4. ਸਲਾਹ, ਦਵਾਈ ਸੁਰੱਖਿਆ ਅਤੇ ਡਿਲੀਵਰੀ ਦਾ ਇਕੱਠਾ ਲਾਭ',
        body: 'ਛੋਟ ਵਾਲੀ ਡਾਕਟਰੀ ਸਲਾਹ ਦੇ ਨਾਲ-ਨਾਲ ਸੁਰੱਖਿਅਤ ਖੁਰਾਕ ਜਾਣਕਾਰੀ, ਐਕਸਪਾਇਰੀ ਜਾਂਚ ਅਤੇ ਦਵਾਈਆਂ ਦੀ ਟਰੈਕਿੰਗ ਇੱਕੋ ਥਾਂ ਮਿਲਦੀ ਹੈ।',
      },
    ],
    billingMonthly: 'ਮਹੀਨਾਵਾਰ',
    billingYearly: 'ਸਾਲਾਨਾ',
    yearlySaveFmt: 'ਮਹੀਨਾਵਾਰ ਨਾਲੋਂ {pct}% ਤੱਕ ਬਚਤ',
    plansHeading: 'ਮਹੀਨਾਵਾਰ ਜਾਂ ਸਾਲਾਨਾ ਪਲਾਨ ਚੁਣੋ',
    plansSubheading: 'ਤੁਹਾਡੀ ਚੁਣੀ ਛੋਟ ਤੁਰੰਤ ਡਾਕਟਰ ਸੂਚੀ ਅਤੇ ਬੁਕਿੰਗ ਵਿੱਚ ਲਾਗੂ ਹੋ ਜਾਂਦੀ ਹੈ।',
    recommendedLabel: 'ਪਰਿਵਾਰਾਂ ਲਈ ਸਭ ਤੋਂ ਵਧੀਆ',
    perMonth: '/ ਮਹੀਨਾ',
    perYear: '/ ਸਾਲ',
    offConsultationsFmt: 'ਸਲਾਹ ਉੱਤੇ {pct}% ਛੋਟ',
    membersCoveredFmt: '{count} ਮੈਂਬਰ ਤੱਕ ਸ਼ਾਮਲ',
    activatePlanBtn: 'ਪਲਾਨ ਚੁਣੋ',
    activePlanBtn: 'ਸਰਗਰਮ ਪਲਾਨ',
    switchToPlanBtn: 'ਇਹ ਪਲਾਨ ਚੁਣੋ',
    cancelPlanBtn: 'ਸਬਸਕ੍ਰਿਪਸ਼ਨ ਰੱਦ ਕਰੋ',
    activePlanTitle: 'ਸਰਗਰਮ ਸਲਾਹ ਮੈਂਬਰਸ਼ਿਪ',
    activePlanSubFmt: '{plan} ({cycle}) · ਸਾਰੀਆਂ ਡਾਕਟਰ ਬੁਕਿੰਗਾਂ ਉੱਤੇ {pct}% ਛੋਟ ਲਾਗੂ ਹੈ',
    browseDoctorsDiscountBtn: 'ਛੋਟ ਨਾਲ ਡਾਕਟਰ ਦੇਖੋ',
    calculatorTitle: 'ਸਲਾਹ ਬਚਤ ਅਨੁਮਾਨਕ',
    calculatorSub: 'ਸਾਲਾਨਾ ਡਾਕਟਰੀ ਸਲਾਹਾਂ ਦੇ ਅਧਾਰ ਉੱਤੇ ਆਪਣੀ ਬਚਤ ਦੇਖੋ।',
    visitsPerYearLabel: 'ਸਾਲ ਵਿੱਚ ਅੰਦਾਜ਼ਨ ਸਲਾਹਾਂ',
    avgFeeLabel: 'ਔਸਤ ਡਾਕਟਰ ਫ਼ੀਸ',
    withoutPlanLabel: 'ਬਿਨਾਂ ਪਲਾਨ ਖਰਚ',
    withPlanLabel: 'ਪਲਾਨ + ਛੋਟ ਵਾਲੀ ਫ਼ੀਸ',
    estimatedNetSavingsLabel: 'ਅੰਦਾਜ਼ਨ ਸਾਲਾਨਾ ਸ਼ੁੱਧ ਬਚਤ',
    breakEvenFmt: 'ਲਗਭਗ {visits} ਸਲਾਹਾਂ ਵਿੱਚ ਪਲਾਨ ਦੀ ਲਾਗਤ ਪੂਰੀ ਹੋ ਜਾਂਦੀ ਹੈ',
    prototypeNoticeTitle: 'ਪ੍ਰੋਟੋਟਾਈਪ ਸਬਸਕ੍ਰਿਪਸ਼ਨ ਮੋਡ',
    prototypeNoticeBody:
      'ਇੱਥੇ ਕੋਈ ਅਸਲੀ ਭੁਗਤਾਨ ਨਹੀਂ ਹੁੰਦਾ। ਪਲਾਨ ਚਾਲੂ ਕਰਨ ਨਾਲ ਡਾਕਟਰ ਸੈਕਸ਼ਨ ਵਿੱਚ ਘਟੀ ਹੋਈ ਫ਼ੀਸ ਤੁਰੰਤ ਦਿਖਾਈ ਦੇਵੇਗੀ।',
    subscriberNameLabel: 'ਮੈਂਬਰ / ਪਰਿਵਾਰ ਮੁਖੀ ਦਾ ਨਾਮ',
    confirmActivateBtn: 'ਪ੍ਰੋਟੋਟਾਈਪ ਪਲਾਨ ਸ਼ੁਰੂ ਕਰੋ',
    qrSectionTitle: 'ਸਬਸਕ੍ਰਿਪਸ਼ਨ ਲਈ QR ਕੋਡ ਸਕੈਨ ਕਰੋ',
    qrSectionSubtitle:
      'ਆਪਣੇ ਚੁਣੇ ਮਹੀਨਾਵਾਰ ਜਾਂ ਸਾਲਾਨਾ ਪਲਾਨ ਦੇ ਵੇਰਵੇ ਦੇਖਣ ਲਈ ਕਿਸੇ ਵੀ QR / UPI ਐਪ ਨਾਲ ਸਕੈਨ ਕਰੋ।',
    qrScanCaption: 'UPI ID: aarogyabharat.udaipur@upi · ਪ੍ਰੋਟੋਟਾਈਪ QR',
    qrPrototypeNote:
      'ਇਹ ਡੈਮੋ ਲਈ ਪ੍ਰੋਟੋਟਾਈਪ QR ਕੋਡ ਹੈ—ਕੋਈ ਅਸਲੀ ਭੁਗਤਾਨ ਨਹੀਂ ਹੁੰਦਾ।',
    qrCopyBtn: 'QR ਲਿੰਕ ਕਾਪੀ ਕਰੋ',
    qrCopiedLabel: 'ਕਾਪੀ ਹੋ ਗਿਆ',
    qrDownloadBtn: 'QR ਡਾਊਨਲੋਡ ਕਰੋ',
    qrMemberPassLabel: 'ਸਰਗਰਮ ਮੈਂਬਰ ਛੋਟ QR ਪਾਸ',
    planNames: {
      individual: {
        name: 'ਸਵਸਥ ਵਿਅਕਤੀਗਤ ਕੇਅਰ',
        audience: 'ਬਾਲਗਾਂ ਅਤੇ ਵਿਦਿਆਰਥੀਆਂ ਲਈ',
        perks: [
          '32 ਵਿਭਾਗਾਂ ਵਿੱਚ ਹਰ ਆਨਲਾਈਨ ਸਲਾਹ ਉੱਤੇ 30% ਛੋਟ',
          'ਬਿਨਾਂ ਉਡੀਕ ਕਤਾਰ ਦੇ ਤਰਜੀਹੀ ਸਮਾਂ ਬੁਕਿੰਗ',
          'ਜਨਰਲ ਮੈਡੀਸਨ, ਚਮੜੀ, ENT ਅਤੇ ਮਾਨਸਿਕ ਸਿਹਤ ਸ਼ਾਮਲ',
        ],
      },
      family: {
        name: 'ਆਰੋਗਿਆ ਪਰਿਵਾਰ ਕੇਅਰ',
        audience: 'ਬੱਚਿਆਂ ਤੇ ਬਜ਼ੁਰਗਾਂ ਵਾਲੇ ਪਰਿਵਾਰਾਂ ਲਈ',
        perks: [
          'ਪਰਿਵਾਰ ਦੇ 4 ਮੈਂਬਰਾਂ ਤੱਕ ਸਲਾਹ ਉੱਤੇ 45% ਛੋਟ',
          'ਬਾਲ ਰੋਗ, ਮਹਿਲਾ ਸਿਹਤ ਅਤੇ ਜਨਰਲ ਕੇਅਰ ਸ਼ਾਮਲ',
          'ਦਵਾਈਆਂ ਦੇ ਆਰਡਰ ਉੱਤੇ ਮੁਫ਼ਤ ਡਿਲੀਵਰੀ',
        ],
      },
      senior: {
        name: 'ਵਰਿਸ਼ਠ ਸੀਨੀਅਰ ਅਤੇ ਕ੍ਰਾਨਿਕ ਕੇਅਰ',
        audience: 'ਬਜ਼ੁਰਗਾਂ ਅਤੇ ਲਗਾਤਾਰ ਦੇਖਭਾਲ ਲਈ',
        perks: [
          'ਦਿਲ, ਸ਼ੂਗਰ, ਬਜ਼ੁਰਗ ਰੋਗ ਅਤੇ ਹੱਡੀਆਂ ਦੀ ਸਲਾਹ ਉੱਤੇ 50% ਛੋਟ',
          '2 ਸੀਨੀਅਰ ਮੈਂਬਰਾਂ ਤੱਕ ਦਵਾਈ ਸਮੀਖਿਆ ਸਹਾਇਤਾ',
          'ਦਵਾਈਆਂ ਦੇ ਆਰਡਰ ਉੱਤੇ ਮੁਫ਼ਤ ਡਿਲੀਵਰੀ',
        ],
      },
    },
  },
  ur: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'سبسکرپشنز',
    heroTitle: 'مشاورت پر رعایت کے لیے ماہانہ اور سالانہ پلانز',
    whySectionTitle: 'ہم یہ سبسکرپشنز کیوں فراہم کر رہے ہیں',
    billingMonthly: 'ماہانہ پلان',
    billingYearly: 'سالانہ پلان',
    activatePlanBtn: 'پلان منتخب کریں',
    activePlanBtn: 'فعال پلان',
    cancelPlanBtn: 'سبسکرپشن منسوخ کریں',
    browseDoctorsDiscountBtn: 'رعایت کے ساتھ ڈاکٹر دیکھیں',
  },
  sa: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'सदस्यता-योजनाः',
    heroTitle: 'परामर्श-शुल्क-छूटाय मासिक-वार्षिक-योजनाः',
    whySectionTitle: 'एतासां सदस्यता-योजनानां प्रदानस्य कारणम्',
    billingMonthly: 'मासिक-योजना',
    billingYearly: 'वार्षिक-योजना',
    activatePlanBtn: 'योजनां चिनोतु',
    activePlanBtn: 'सक्रिय-योजना',
    cancelPlanBtn: 'सदस्यतां निरस्यतु',
    browseDoctorsDiscountBtn: 'छूट-सहितं चिकित्सकान् पश्यतु',
  },
  gu: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'સબસ્ક્રિપ્શન',
    heroTitle: 'પરામર્શ ડિસ્કાઉન્ટ માટે માસિક અને વાર્ષિક સબસ્ક્રિપ્શન',
    whySectionTitle: 'અમે આ સબસ્ક્રિપ્શન કેમ આપી રહ્યા છીએ',
    billingMonthly: 'માસિક પ્લાન',
    billingYearly: 'વાર્ષિક પ્લાન',
    activatePlanBtn: 'પ્લાન પસંદ કરો',
    activePlanBtn: 'સક્રિય પ્લાન',
  },
  mr: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'सदस्यता प्लॅन',
    heroTitle: 'सल्लामसलत सवलतीसाठी मासिक आणि वार्षिक सदस्यता',
    whySectionTitle: 'आम्ही या सदस्यता का देत आहोत',
    billingMonthly: 'मासिक प्लॅन',
    billingYearly: 'वार्षिक प्लॅन',
    activatePlanBtn: 'प्लॅन निवडा',
    activePlanBtn: 'सक्रिय प्लॅन',
  },
  bn: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'সাবস্ক্রিপশন',
    heroTitle: 'ডাক্তার পরামর্শে ছাড়ের জন্য মাসিক ও বার্ষিক প্ল্যান',
    whySectionTitle: 'কেন আমরা এই সাবস্ক্রিপশন দিচ্ছি',
    billingMonthly: 'মাসিক প্ল্যান',
    billingYearly: 'বার্ষিক প্ল্যান',
    activatePlanBtn: 'প্ল্যান বেছে নিন',
    activePlanBtn: 'সক্রিয় প্ল্যান',
  },
  ta: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'சந்தா திட்டங்கள்',
    heroTitle: 'மருத்துவர் ஆலோசனைத் தள்ளுபடிக்கான மாதாந்திர & வருடாந்திர சந்தா',
    whySectionTitle: 'இந்த சந்தா திட்டங்களை ஏன் வழங்குகிறோம்',
    billingMonthly: 'மாதாந்திரம்',
    billingYearly: 'வருடாந்திரம்',
    activatePlanBtn: 'திட்டத்தைத் தேர்ந்தெடுக்கவும்',
    activePlanBtn: 'செயலில் உள்ள திட்டம்',
  },
  te: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'సభ్యత్వ ప్లాన్లు',
    heroTitle: 'డాక్టర్ సంప్రదింపుల రాయితీ కోసం నెలవారీ & వార్షిక సభ్యత్వాలు',
    whySectionTitle: 'ఈ సభ్యత్వాలను మేము ఎందుకు అందిస్తున్నాము',
    billingMonthly: 'నెలవారీ',
    billingYearly: 'వార్షిక',
    activatePlanBtn: 'ప్లాన్ ఎంచుకోండి',
    activePlanBtn: 'సక్రియ ప్లాన్',
  },
  kn: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'ಚಂದಾದಾರಿಕೆಗಳು',
    heroTitle: 'ಸಮಾಲೋಚನೆ ರಿಯಾಯಿತಿಗಾಗಿ ಮಾಸಿಕ ಮತ್ತು ವಾರ್ಷಿಕ ಚಂದಾದಾರಿಕೆಗಳು',
    whySectionTitle: 'ನಾವು ಈ ಚಂದಾದಾರಿಕೆಗಳನ್ನು ಏಕೆ ನೀಡುತ್ತಿದ್ದೇವೆ',
    billingMonthly: 'ಮಾಸಿಕ',
    billingYearly: 'ವಾರ್ಷಿಕ',
    activatePlanBtn: 'ಯೋಜನೆ ಆಯ್ಕೆಮಾಡಿ',
    activePlanBtn: 'ಸಕ್ರಿಯ ಯೋಜನೆ',
  },
  ml: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'സബ്സ്ക്രിപ്ഷനുകൾ',
    heroTitle: 'കൺസൾട്ടേഷൻ ഡിസ്കൗണ്ടിനായി പ്രതിമാസ & വാർഷിക സബ്സ്ക്രിപ്ഷനുകൾ',
    whySectionTitle: 'എന്തുകൊണ്ടാണ് ഞങ്ങൾ ഈ സബ്സ്ക്രിപ്ഷനുകൾ നൽകുന്നത്',
    billingMonthly: 'പ്രതിമാസം',
    billingYearly: 'വാർഷികം',
    activatePlanBtn: 'പ്ലാൻ തിരഞ്ഞെടുക്കുക',
    activePlanBtn: 'സജീവ പ്ലാൻ',
  },
  or: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'ସଦସ୍ୟତା',
    heroTitle: 'ପରାମର୍ଶ ରିହାତି ପାଇଁ ମାସିକ ଓ ବାର୍ଷିକ ସଦସ୍ୟତା',
    whySectionTitle: 'ଆମେ କାହିଁକି ଏହି ସଦସ୍ୟତା ଦେଉଛୁ',
    billingMonthly: 'ମାସିକ',
    billingYearly: 'ବାର୍ଷିକ',
    activatePlanBtn: 'ପ୍ଲାନ୍ ବାଛନ୍ତୁ',
    activePlanBtn: 'ସକ୍ରିୟ ପ୍ଲାନ୍',
  },
  as: {
    ...EN_SUBSCRIPTION_UI,
    navLabel: 'চাবস্ক্ৰিপচন',
    heroTitle: 'পৰামৰ্শ ৰেহাইৰ বাবে মাহেকীয়া আৰু বাৰ্ষিক চাবস্ক্ৰিপচন',
    whySectionTitle: 'আমি কিয় এই চাবস্ক্ৰিপচন দিছোঁ',
    billingMonthly: 'মাহেকীয়া',
    billingYearly: 'বাৰ্ষিক',
    activatePlanBtn: 'প্লেন বাছনি কৰক',
    activePlanBtn: 'সক্ৰিয় প্লেন',
  },
};

export function getSubscriptionUiText(languageCode: string): SubscriptionUiText {
  if (SUBSCRIPTION_UI_MAP[languageCode]) {
    return SUBSCRIPTION_UI_MAP[languageCode];
  }
  if (['mew', 'mar', 'dhu', 'she', 'har', 'wag', 'bho'].includes(languageCode)) {
    return SUBSCRIPTION_UI_MAP.hi;
  }
  if (languageCode === 'kok') {
    return SUBSCRIPTION_UI_MAP.mr;
  }
  return EN_SUBSCRIPTION_UI;
}
