import { REGIONAL_TRANSLATIONS } from './regionalTranslations';

export interface LanguageMeta {
  code: string;
  name: string;
  nativeName: string;
  stateOrRegion: string;
  group: 'Rajasthan Dialects' | 'North & Central India' | 'Western India' | 'Southern India' | 'Eastern & NE India' | 'Classical & National';
}

export const ALL_LANGUAGES: LanguageMeta[] = [
  // Primary Languages
  { code: 'en', name: 'English', nativeName: 'English', stateOrRegion: 'National & Global', group: 'Classical & National' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', stateOrRegion: 'All India / National', group: 'North & Central India' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', stateOrRegion: 'India / Classical', group: 'Classical & National' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو (Urdu)', stateOrRegion: 'Pan-India / Delhi, Lucknow, Hyderabad, Kashmir', group: 'North & Central India' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ (Punjabi)', stateOrRegion: 'Punjab, Delhi, Haryana', group: 'North & Central India' },

  // Western India
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', stateOrRegion: 'Gujarat, Daman & Diu', group: 'Western India' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', stateOrRegion: 'Maharashtra, Goa', group: 'Western India' },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', stateOrRegion: 'Goa, Coastal Maharashtra', group: 'Western India' },

  // Southern India
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', stateOrRegion: 'Tamil Nadu, Puducherry', group: 'Southern India' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', stateOrRegion: 'Andhra Pradesh, Telangana', group: 'Southern India' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', stateOrRegion: 'Karnataka', group: 'Southern India' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', stateOrRegion: 'Kerala, Lakshadweep', group: 'Southern India' },

  // Eastern & Central India
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', stateOrRegion: 'West Bengal, Tripura, Assam', group: 'Eastern & NE India' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', stateOrRegion: 'Odisha', group: 'Eastern & NE India' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', stateOrRegion: 'Assam', group: 'Eastern & NE India' },
  { code: 'bho', name: 'Bhojpuri', nativeName: 'भोजपुरी', stateOrRegion: 'Bihar, Eastern UP, Jharkhand', group: 'North & Central India' },

  // Rajasthan Dialects & Languages
  { code: 'mew', name: 'Mewari', nativeName: 'मेवाड़ी (उदयपुर)', stateOrRegion: 'Udaipur, Rajsamand, Chittorgarh', group: 'Rajasthan Dialects' },
  { code: 'mar', name: 'Marwari', nativeName: 'मारवाड़ी', stateOrRegion: 'Jodhpur, Bikaner, Jaisalmer, Barmer', group: 'Rajasthan Dialects' },
  { code: 'dhu', name: 'Dhundhari / Jaipuri', nativeName: 'ढूंढाड़ी (जयपुर)', stateOrRegion: 'Jaipur, Dausa, Tonk', group: 'Rajasthan Dialects' },
  { code: 'she', name: 'Shekhawati', nativeName: 'शेखावाटी', stateOrRegion: 'Sikar, Jhunjhunu, Churu', group: 'Rajasthan Dialects' },
  { code: 'har', name: 'Harauti', nativeName: 'हाड़ौती (कोटा)', stateOrRegion: 'Kota, Bundi, Baran, Jhalawar', group: 'Rajasthan Dialects' },
  { code: 'wag', name: 'Wagdi', nativeName: 'वागड़ी (डूंगरपुर-बांसवाड़ा)', stateOrRegion: 'Dungarpur, Banswara, South Rajasthan', group: 'Rajasthan Dialects' },
];

export interface Translations {
  appName: string;

  // Separated Top-Level Navigation (User Requested Sections)
  navDoctors: string;
  navChildCare: string;
  navMedicines: string;
  navYoga: string;
  navOthers: string;

  // Legacy / Sub-section Navigation Keys
  navConsult: string;
  navScan: string;
  navAssistant: string;
  navOrders: string;
  navPortals: string;
  navLeadership: string;
  navFeedback: string;

  // Header & Emergency
  emergencyAlert: string;
  callEmergency: string;
  ambulance: string;
  teleManas: string;
  textSize: string;
  textSizeStandard: string;
  textSizeLarge: string;
  intakeProfile: string;
  setProfile: string;
  verse: string;
  verseMeaning: string;

  // Consultations
  consultHeroTitle: string;
  consultHeroSubtitle: string;
  bookConsultButton: string;
  specialtiesHeading: string;
  allSpecialties: string;
  searchPlaceholder: string;
  consultFee: string;
  nextSlot: string;
  experience: string;
  years: string;
  bookSlotBtn: string;
  viewProfileBtn: string;
  compareBtn: string;

  // Scanner
  scanTitle: string;
  scanSubtitle: string;
  openCamera: string;
  closeCamera: string;
  sampleBarcodes: string;
  searchMedPlaceholder: string;
  whatUsedFor: string;
  precautions: string;
  whenDoctor: string;

  // Assistant & Floating Widget
  assistantTitle: string;
  assistantSubtitle: string;
  assistantWelcome: string;
  askPlaceholder: string;
  chatLauncherLabel: string;
  chatDrawerTitle: string;
  chatMinimize: string;

  // Orders
  ordersTitle: string;
  ordersSubtitle: string;
  homeCareTitle: string;
  homeCareLabel: string;

  // Portals & Separated Sections
  childrenPortal: string;
  elderlyPortal: string;
  medicinePortal: string;
  doctorPortal: string;
  childCareTitle: string;
  childCareSubtitle: string;
  medicinesScannerTab: string;
  medicinesCompareTab: string;
  elderlySubTab: string;
  ordersSubTab: string;
  leadershipSubTab: string;
  feedbackSubTab: string;

  // Footer & Copyright
  copyrightUdaipur: string;
  selectLanguage: string;
  searchLanguage: string;
}

const CORE_TRANSLATIONS: Record<string, Translations> = {
  // English (Default)
  en: {
    appName: 'AarogyaBharat',
    navDoctors: 'Doctors',
    navChildCare: 'Child Care',
    navMedicines: 'Medicines',
    navYoga: 'Yoga Studio',
    navOthers: 'Others',
    navConsult: 'Consult Doctors',
    navScan: 'Scan Medicine',
    navAssistant: 'Health Assistant',
    navOrders: 'Track & Remedies',
    navPortals: 'More Sections',
    navLeadership: 'Leadership (CEO)',
    navFeedback: 'Feedback',

    emergencyAlert: 'Medical Emergency? Signs: Chest pain, breathing difficulty, stroke signs, severe bleeding.',
    callEmergency: 'Call 112 (Emergency)',
    ambulance: 'Ambulance: 108',
    teleManas: 'Tele-MANAS: 14416',
    textSize: 'Text Size:',
    textSizeStandard: 'Standard',
    textSizeLarge: 'Large (+20%)',
    intakeProfile: 'Profile:',
    setProfile: 'Set Intake Profile',
    verse: 'Kshiti Jal Paavak Gagan Sameera, Panch Tatva Mil Bana Shareera.',
    verseMeaning: 'Earth, Water, Fire, Sky, and Air unite to compose the living body.',

    consultHeroTitle: 'Consult Top Doctors Online at Lower Clinic Fees',
    consultHeroSubtitle: 'Connect directly with verified specialists across 32 medical specialties with 50+ doctors in every department. Transparent fees in rupees (₹) and zero clinic queues.',
    bookConsultButton: 'Book an Online Consultation',
    specialtiesHeading: '32 Specialties & 1,600+ Doctors Directory',
    allSpecialties: 'All Specialties',
    searchPlaceholder: 'Search doctor or specialty...',
    consultFee: 'Consultation Fee:',
    nextSlot: 'Next Available Slot:',
    experience: 'experience',
    years: 'Years',
    bookSlotBtn: 'Book Slot',
    viewProfileBtn: 'View Profile & Reviews',
    compareBtn: 'Compare',

    scanTitle: 'Scan Medicine Barcode',
    scanSubtitle: 'Point your phone camera at the barcode or test with our sample Indian medicines below.',
    openCamera: 'Open Barcode Camera',
    closeCamera: 'Close Camera',
    sampleBarcodes: 'Quick Click-to-Scan Sample Barcodes:',
    searchMedPlaceholder: 'Or type barcode (e.g. 8901234567890) or medicine name...',
    whatUsedFor: '1. What it is used for',
    precautions: '2. Common Precautions',
    whenDoctor: '3. When to see a doctor',

    assistantTitle: 'Aarogya AI Health Assistant',
    assistantSubtitle: 'Safety-first assistant for symptoms, medicine guidance & emergency triage.',
    assistantWelcome: 'Namaste! I am your AarogyaBharat health assistant. Ask about symptoms, Indian medicines, pediatric dosing safety, or home care on any screen.',
    askPlaceholder: 'Ask about a medicine, symptom, or cold remedy...',
    chatLauncherLabel: 'Health AI',
    chatDrawerTitle: 'Aarogya AI Health Assistant',
    chatMinimize: 'Minimize',

    ordersTitle: 'Medicine Order Tracking & Supportive Home Care',
    ordersSubtitle: 'Track 6-stage delivery progression from pharmacy dispatch to doorstep arrival.',
    homeCareTitle: 'Ayurvedic & Home Remedies for Mild Conditions',
    homeCareLabel: 'Supportive care only. Not a replacement for prescribed medicine.',

    childrenPortal: 'Child Care (Safe Dosing)',
    elderlyPortal: 'Senior Care (Large Text)',
    medicinePortal: 'Medicine Systems Comparison',
    doctorPortal: '32 Specialties Directory',
    childCareTitle: "Children's Healthcare & Weight-Based Dosing Safety",
    childCareSubtitle: 'Enter verified child age (<18 yrs) and weight before reviewing pediatric dosing calculations.',
    medicinesScannerTab: 'Barcode Scanner & Expiry Check',
    medicinesCompareTab: 'Compare Allopathic / Ayurvedic / Homeopathic',
    elderlySubTab: 'Senior & Elderly Care',
    ordersSubTab: 'Orders & Home Remedies',
    leadershipSubTab: 'Leadership & CEO Team',
    feedbackSubTab: 'Patient Feedback',

    copyrightUdaipur: 'Copyright Udaipur · All rights reserved.',
    selectLanguage: 'Select Your Language / अपनी भाषा चुनें',
    searchLanguage: 'Search city, state, or language (e.g. Mewari, Punjabi, Urdu, Marathi)...',
  },

  // Hindi (हिन्दी)
  hi: {
    appName: 'आरोग्यभारत',
    navDoctors: 'डॉक्टर',
    navChildCare: 'शिशु एवं बाल देखभाल',
    navMedicines: 'दवाइयां',
    navYoga: '3D योगासन वेधशाला',
    navOthers: 'अन्य सेवाएं',
    navConsult: 'डॉक्टर से परामर्श',
    navScan: 'दवा बारकोड स्कैन',
    navAssistant: 'स्वास्थ्य सहायक (AI)',
    navOrders: 'दवा ट्रैकिंग व घरेलू उपचार',
    navPortals: 'अन्य सेवाएं',
    navLeadership: 'नेतृत्व (CEO व टीम)',
    navFeedback: 'प्रतिक्रिया (फीडबैक)',

    emergencyAlert: 'आपातकालीन लक्षण? छाती में दर्द, सांस लेने में तकलीफ, चेहरे का लटकना या गंभीर रक्तस्राव।',
    callEmergency: 'कॉल करें 112 (आपातकाल)',
    ambulance: 'एंबुलेंस: 108',
    teleManas: 'टेली-मानस: 14416',
    textSize: 'अक्षर आकार:',
    textSizeStandard: 'सामान्य',
    textSizeLarge: 'विशाल (+20%)',
    intakeProfile: 'स्वास्थ्य प्रोफाइल:',
    setProfile: 'स्वास्थ्य प्रोफाइल भरें',
    verse: 'क्षिति जल पावक गगन समीरा, पंच तत्व मिल बना शरीरा।',
    verseMeaning: 'पृथ्वी, जल, अग्नि, आकाश और वायु — इन पांच तत्वों के मिलन से यह शरीर बना है।',

    consultHeroTitle: 'कम क्लीनिक शुल्क पर शीर्ष डॉक्टरों से ऑनलाइन परामर्श',
    consultHeroSubtitle: '32 विशिष्ट विभागों में प्रत्येक विभाग में 50+ सत्यापित डॉक्टरों से सीधा संपर्क। पारदर्शी शुल्क (₹) और क्लीनिक कतारों से मुक्ति।',
    bookConsultButton: 'ऑनलाइन परामर्श बुक करें',
    specialtiesHeading: '32 विशेषज्ञ विभाग एवं 1,600+ डॉक्टर सूची',
    allSpecialties: 'सभी विशेषज्ञताएं',
    searchPlaceholder: 'डॉक्टर का नाम या बीमारी खोजें...',
    consultFee: 'परामर्श शुल्क:',
    nextSlot: 'अगला उपलब्ध समय:',
    experience: 'अनुभव',
    years: 'वर्ष',
    bookSlotBtn: 'समय बुक करें',
    viewProfileBtn: 'प्रोफाइल व समीक्षाएं देखें',
    compareBtn: 'तुलना करें',

    scanTitle: 'दवा का बारकोड स्कैन करें व एक्सपायरी जांचें',
    scanSubtitle: 'अपने फोन का कैमरा दवा के बारकोड पर केंद्रित करें या नीचे दिए गए भारतीय नमूनों से जांचें।',
    openCamera: 'बारकोड कैमरा चालू करें',
    closeCamera: 'कैमरा बंद करें',
    sampleBarcodes: 'तुरंत जांचने हेतु नमूना बारकोड:',
    searchMedPlaceholder: 'बारकोड संख्या या दवा का नाम लिखें...',
    whatUsedFor: '1. यह दवा किस काम आती है',
    precautions: '2. मुख्य सावधानियां व परहेज',
    whenDoctor: '3. डॉक्टर को कब दिखाना अनिवार्य है',

    assistantTitle: 'आरोग्य AI स्वास्थ्य सहायक',
    assistantSubtitle: 'लक्षणों, दवाओं और आपातकालीन सुरक्षा हेतु प्राथमिक सहायक।',
    assistantWelcome: 'नमस्ते! मैं आपका आरोग्यभारत स्वास्थ्य सहायक हूँ। आप किसी भी स्क्रीन से मुझसे सामान्य लक्षणों और भारतीय दवाओं के बारे में पूछ सकते हैं।',
    askPlaceholder: 'दवा, लक्षण या सर्दी-जुकाम के घरेलू नुस्खे के बारे में पूछें...',
    chatLauncherLabel: 'स्वास्थ्य AI',
    chatDrawerTitle: 'आरोग्य AI स्वास्थ्य सहायक',
    chatMinimize: 'छोटा करें',

    ordersTitle: 'दवा ऑर्डर ट्रैकिंग एवं सहायक घरेलू उपचार',
    ordersSubtitle: 'दुकान से प्रस्थान से लेकर घर के दरवाजे तक 6 चरणों में लाइव ट्रैकिंग।',
    homeCareTitle: 'सामान्य समस्याओं हेतु सुरक्षित घरेलू एवं आयुर्वेदिक उपाय',
    homeCareLabel: 'केवल सहायक उपचार। डॉक्टर द्वारा लिखी गई दवा का विकल्प नहीं।',

    childrenPortal: 'बाल चिकित्सा एवं खुराक सुरक्षा',
    elderlyPortal: 'वरिष्ठ नागरिक देखभाल (बड़े अक्षर)',
    medicinePortal: 'दवा तुलना (एलोपैथी/आयुर्वेद/होम्योपैथी)',
    doctorPortal: '32 विशेषज्ञ विभाग निर्देशिका',
    childCareTitle: 'शिशु एवं बाल स्वास्थ्य व वजन आधारित सुरक्षित खुराक',
    childCareSubtitle: 'बाल खुराक गणना से पहले बच्चे की सटीक आयु (<18 वर्ष) और वजन दर्ज करें।',
    medicinesScannerTab: 'बारकोड स्कैनर व एक्सपायरी जांच',
    medicinesCompareTab: 'एलोपैथी / आयुर्वेद / होम्योपैथी तुलना',
    elderlySubTab: 'वरिष्ठ नागरिक देखभाल',
    ordersSubTab: 'ऑर्डर ट्रैकिंग व घरेलू उपाय',
    leadershipSubTab: 'नेतृत्व (CEO व टीम)',
    feedbackSubTab: 'मरीज प्रतिक्रिया',

    copyrightUdaipur: 'सर्वाधिकार उदयपुर · सर्वाधिकार सुरक्षित।',
    selectLanguage: 'अपनी भाषा चुनें / Select Language',
    searchLanguage: 'शहर, राज्य या भाषा खोजें (उदा. मेवाड़ी, पंजाबी, उर्दू, मराठी)...',
  },

  // Urdu (اردو)
  ur: {
    appName: 'آروگیہ بھارت',
    navDoctors: 'ڈاکٹرز',
    navChildCare: 'بچوں کی نگہداشت',
    navMedicines: 'ادویات',
    navYoga: '3D یوگا اسٹوڈیو',
    navOthers: 'دیگر خدمات',
    navConsult: 'ڈاکٹر سے مشورہ',
    navScan: 'دوا بارکوڈ اسکین',
    navAssistant: 'صحت کا اے آئی معاون',
    navOrders: 'دوا ٹریکنگ اور گھریلو علاج',
    navPortals: 'دیگر خدمات',
    navLeadership: 'قیادت (سی ای او)',
    navFeedback: 'رائے اور تاثرات',

    emergencyAlert: 'طبی ہنگامی علامات؟ سینے میں درد، سانس میں دشواری، فالج کی علامات، یا شدید خون بہنا۔',
    callEmergency: 'کال کریں 112 (ایمرجنسی)',
    ambulance: 'ایمبولینس: 108',
    teleManas: 'ٹیلی مانس: 14416',
    textSize: 'حروف کا سائز:',
    textSizeStandard: 'معمول',
    textSizeLarge: 'بڑا (+20%)',
    intakeProfile: 'صحت کی معلومات:',
    setProfile: 'صحت کا پروفائل درج کریں',
    verse: 'مٹی، پانی، آگ، آسمان اور ہوا — پانچ عناصر سے مل کر بنا یہ بدن۔',
    verseMeaning: 'زمین، پانی، آگ، خلا اور ہوا مل کر انسانی جسم کی تشکیل کرتے ہیں۔',

    consultHeroTitle: 'بہترین ماہر ڈاکٹروں سے کم فیس پر آن لائن مشورہ',
    consultHeroSubtitle: '32 طبی شعبہ جات میں ہر شعبے میں 50+ تصدیق شدہ ماہرین سے براہ راست رابطہ کریں۔ شفاف فیس اور بغیر کسی انتظار کے۔',
    bookConsultButton: 'آن لائن مشورہ بک کریں',
    specialtiesHeading: '32 طبی شعبہ جات اور 1,600+ ڈاکٹرز',
    allSpecialties: 'تمام شعبہ جات',
    searchPlaceholder: 'ڈاکٹر یا طبی شعبہ تلاش کریں...',
    consultFee: 'مشورے کی فیس:',
    nextSlot: 'اگلا دستیاب وقت:',
    experience: 'تجربہ',
    years: 'سال',
    bookSlotBtn: 'وقت بک کریں',
    viewProfileBtn: 'پروفائل اور جائزے دیکھیں',
    compareBtn: 'موازنہ کریں',

    scanTitle: 'دوا کا بارکوڈ اسکین کریں اور معیاد چیک کریں',
    scanSubtitle: 'اپنے فون کا کیمرہ بارکوڈ کی طرف کریں یا نیچے دی گئی نمونہ ادویات سے ٹیسٹ کریں۔',
    openCamera: 'بارکوڈ کیمرہ کھولیں',
    closeCamera: 'کیمرہ بند کریں',
    sampleBarcodes: 'فوری اسکین کے لیے نمونہ بارکوڈز:',
    searchMedPlaceholder: 'بارکوڈ یا دوا کا نام لکھیں...',
    whatUsedFor: '1. یہ دوا کس مقصد کے لیے ہے',
    precautions: '2. ضروری احتیاطی تدابیر',
    whenDoctor: '3. ڈاکٹر سے کب رجوع کرنا ضروری ہے',

    assistantTitle: 'آروگیہ اے آئی ہیلتھ اسسٹنٹ',
    assistantSubtitle: 'محفوظ طبی رہنمائی، علامات اور ہنگامی صورتحال کے لیے ذہین معاون۔',
    assistantWelcome: 'سلام! میں آپ کا آروگیہ بھارت صحت کا معاون ہوں۔ آپ کسی بھی اسکرین پر عام علامات اور ادویات کے بارے میں پوچھ سکتے ہیں۔',
    askPlaceholder: 'کسی دوا، علامت یا نزلہ زکام کے علاج کے بارے میں پوچھیں...',
    chatLauncherLabel: 'صحت AI',
    chatDrawerTitle: 'آروگیہ اے آئی اسسٹنٹ',
    chatMinimize: 'چھوٹا کریں',

    ordersTitle: 'ادویات کی ترسیل کی ٹریکنگ اور معاون گھریلو نگہداشت',
    ordersSubtitle: 'فارمیسی سے آپ کے دروازے تک 6 مراحل میں ترسیل کی لائیو معلومات۔',
    homeCareTitle: 'معمولی بیماریوں کے لیے آیورویدک اور گھریلو علاج',
    homeCareLabel: 'صرف معاون نگہداشت۔ ڈاکٹر کے تجویز کردہ نسخے کا متبادل نہیں۔',

    childrenPortal: 'بچوں کی نگہداشت (خوراک کی پیمائش)',
    elderlyPortal: 'بزرگوں کا پورٹل (بڑے حروف)',
    medicinePortal: 'ادویات کا موازنہ',
    doctorPortal: '32 طبی شعبہ جات کی گائیڈ',
    childCareTitle: 'بچوں کی صحت اور وزن کے مطابق خوراک کی حفاظت',
    childCareSubtitle: 'بچوں کی خوراک دیکھنے سے پہلے عمر (<18 سال) اور وزن درج کریں۔',
    medicinesScannerTab: 'بارکوڈ اسکینر اور معیاد چیک',
    medicinesCompareTab: 'ایلوپیتھی / آیوروید / ہومیوپیتھی موازنہ',
    elderlySubTab: 'بزرگوں کی دیکھ بھال',
    ordersSubTab: 'آرڈر ٹریکنگ اور گھریلو علاج',
    leadershipSubTab: 'قیادت (سی ای او)',
    feedbackSubTab: 'رائے اور تاثرات',

    copyrightUdaipur: 'جملہ حقوق محفوظ ہیں ادے پور · راجستھان',
    selectLanguage: 'اپنی زبان منتخب کریں / Select Language',
    searchLanguage: 'شہر، ریاست یا زبان تلاش کریں (مثلاً اردو، پنجابی، مراٹھی)...',
  },

  // Sanskrit (संस्कृतम्)
  sa: {
    appName: 'आरोग्यभारतम्',
    navDoctors: 'वैद्याः',
    navChildCare: 'शिशु-रक्षा',
    navMedicines: 'औषधानि',
    navYoga: '३D योगासन-वेधशाला',
    navOthers: 'अन्य-सेवाः',
    navConsult: 'वैद्य-परामर्शः',
    navScan: 'औषध-कूटलेख-परीक्षणम्',
    navAssistant: 'आरोग्य-सहायकः (AI)',
    navOrders: 'औषध-प्रेषणम् गृहचिकित्सा च',
    navPortals: 'विशेष-सेवाः',
    navLeadership: 'नेतृत्वम् (CEO)',
    navFeedback: 'प्रतिक्रिया',

    emergencyAlert: 'आत्ययिक-स्थितिः? वक्षःस्थले तीव्रपीडा, श्वासकृच्छ्रता, पक्षाघात-लक्षणानि, तीव्र-रक्तस्रावो वा।',
    callEmergency: 'सम्पर्कः 112 (आत्ययिकम्)',
    ambulance: 'रुग्णवाहिनी: 108',
    teleManas: 'टेली-मानस: 14416',
    textSize: 'अक्षर-परिमाणम्:',
    textSizeStandard: 'सामान्यम्',
    textSizeLarge: 'विशालम् (+20%)',
    intakeProfile: 'स्वास्थ्य-विवरणम्:',
    setProfile: 'स्वास्थ्य-विवरणं पूरयतु',
    verse: 'क्षितिजलपावकगगनसमीराः, पञ्चतत्त्वमिलितं रचितं शरीरम्।',
    verseMeaning: 'पृथिवी, जलम्, अग्निः, आकाशः, वायुश्च — एतैः पञ्चमहाभूतैः शरीरं निर्मितम्।',

    consultHeroTitle: 'स्वल्प-शुल्कैः श्रेष्ठ-वैद्यैः सह अन्तर्जाल-परामर्शः',
    consultHeroSubtitle: 'द्वात्रिंशत् (32) विभागेषु प्रत्येकं पञ्चाशत्+ (50+) प्रामाणिक-चिकित्सकैः सह साक्षात् परामर्शः। पारदर्शिक-शुल्कं सुरक्षित-मार्गदर्शनं च।',
    bookConsultButton: 'अन्तर्जाल-परामर्शं पञ्जीकरोतु',
    specialtiesHeading: '32 चिकित्सा-विभागाः 1,600+ वैद्य-सूची च',
    allSpecialties: 'सर्वे विभागाः',
    searchPlaceholder: 'वैद्यस्य विभागस्य वा नाम अन्विषतु...',
    consultFee: 'परामर्श-शुल्कम्:',
    nextSlot: 'अग्रिमः उपलब्ध-समयः:',
    experience: 'अनुभवः',
    years: 'वर्षाणि',
    bookSlotBtn: 'समयः आरक्ष्यतु',
    viewProfileBtn: 'विवरणं समीक्षाश्च पश्यतु',
    compareBtn: 'तुलनां करोतु',

    scanTitle: 'औषध-कूटलेखं (Barcode) परीक्ष्यतां कालदोषं च पश्यतु',
    scanSubtitle: 'दूरवाणी-छायाचित्रकम् औषध-पुटस्य उपरि धारयतु अधस्तनेभ्यो वा प्रतिदर्श-कूटलेखेभ्यः परीक्ष्यताम्।',
    openCamera: 'कूटलेख-छायाचित्रकम् उद्घाटयतु',
    closeCamera: 'छायाचित्रकं पिदधातु',
    sampleBarcodes: 'सद्यः परीक्षणार्थं प्रतिदर्श-कूटलेखाः:',
    searchMedPlaceholder: 'कूटलेख-सङ्ख्याम् औषधनाम वा लिखतु...',
    whatUsedFor: '1. अस्य औषधस्य उपयोगः कः',
    precautions: '2. मुख्याः सावधानताः निर्देशाश्च',
    whenDoctor: '3. वैद्यस्य परामर्शः कदा अनिवार्यः',

    assistantTitle: 'आरोग्य AI स्वास्थ्य-सहायकः',
    assistantSubtitle: 'लक्षणेषु औषधेषु च सुरक्षा-प्राथमिक-मार्गदर्शकः।',
    assistantWelcome: 'नमस्ते! अहं भवतां आरोग्यभारत-सहायकः अस्मि। भवान् यत्र कुत्रापि सामान्य-लक्षणानि, भारतीय-औषधानि, गृह-चिकित्सां च सरलेन संस्कृतेन पृच्छतु।',
    askPlaceholder: 'औषधं, लक्षणं, कास-प्रतिश्याय-उपायं वा पृच्छतु...',
    chatLauncherLabel: 'स्वास्थ्य AI',
    chatDrawerTitle: 'आरोग्य AI स्वास्थ्य-सहायकः',
    chatMinimize: 'सङ्कोचयतु',

    ordersTitle: 'औषध-प्रेषण-मार्गदर्शनं सहायिका गृह-सुश्रूषा च',
    ordersSubtitle: 'औषधालयात् गृहद्वारं यावत् षड्-चरणेषु सत्य-समय-विवरणम्।',
    homeCareTitle: 'लघु-रोगेषु आयुर्वेदीया गृह-सुश्रूषा च',
    homeCareLabel: 'केवलं सहायक-सुश्रूषा। न खलु वैद्य-प्रदत्त-औषधस्य विकल्पः।',

    childrenPortal: 'शिशु-प्रवेशद्वारम् (मात्रा-गणना)',
    elderlyPortal: 'वृद्ध-प्रवेशद्वारम् (विशालाक्षराणि)',
    medicinePortal: 'औषध-तुलना (एलोपैथी/आयुर्वेद/होम्योपैथी)',
    doctorPortal: '32 चिकित्सा-विभाग-निर्देशिका',
    childCareTitle: 'शिशु-रक्षा भार-आधारित-मात्रा-सुरक्षा च',
    childCareSubtitle: 'शिशोः सुरक्षित-मात्रा-गणनायाः पूर्वं वयः (<18 वर्षाणि) भारं च पूरयतु।',
    medicinesScannerTab: 'कूटलेख-परीक्षणं कालदोष-निर्णयश्च',
    medicinesCompareTab: 'चिकित्सा-पद्धति-तुलना (एलोपैथी / आयुर्वेद / होम्योपैथी)',
    elderlySubTab: 'वृद्धजन-सुश्रूषा',
    ordersSubTab: 'औषध-प्रेषणं गृह-उपायाश्च',
    leadershipSubTab: 'नेतृत्वम् (CEO व दलम्)',
    feedbackSubTab: 'अभिमतम् (प्रतिक्रिया)',

    copyrightUdaipur: 'सर्वाधिकारः उदयपुरम् · सर्वे अधिकाराः सुरक्षिताः।',
    selectLanguage: 'स्वस्य इष्टां भाषां चिनोतु (संस्कृतम् / हिन्दी / English / اردو)',
    searchLanguage: 'नगरं, राज्यं, भाषां वा अन्विषतु (उदा. संस्कृतम्, हिन्दी, اردو)...',
  },

  // Mewari (मेवाड़ी - उदयपुर)
  mew: {
    appName: 'आरोग्यभारत (उदयपुर)',
    navDoctors: 'डाक्टर सा’ब',
    navChildCare: 'टाबरां री संभाळ',
    navMedicines: 'दवाई-बूटी',
    navYoga: '3D योगासन',
    navOthers: 'दूजी सेवावां',
    navConsult: 'डाक्टर सूं बात',
    navScan: 'दवाई रो बारकोड जाचो',
    navAssistant: 'आरोग्य साथी (AI)',
    navOrders: 'दवाई रो रस्तो व नुस्खा',
    navPortals: 'खास ओसरा',
    navLeadership: 'म्हारा अगुआ (CEO)',
    navFeedback: 'आपरो सुझाव',

    emergencyAlert: 'आपातकालीन वेला? छाती में घणो दरद, सांस लेवा में तकलीफ या घणो लोही बहे।',
    callEmergency: 'फोन लगाओ 112 (आपातकाल)',
    ambulance: 'एम्बुलेंस बुलाओ: 108',
    teleManas: 'मानसिक धीरज (टेली-मानस): 14416',
    textSize: 'अक्षर रो नाप:',
    textSizeStandard: 'साधारण',
    textSizeLarge: 'बड़ो (+20%)',
    intakeProfile: 'म्हारी तबियत रो हाल:',
    setProfile: 'तबियत रो ब्यौरो भरो',
    verse: 'क्षिति जल पावक गगन समीरा, पांच तत्वां सूं बण्यो शरीरा।',
    verseMeaning: 'माटी, पाणी, आगी, आभा अर बयार — इण पांच तत्वां सूं म्हारो शरीर बण्यो है।',

    consultHeroTitle: 'उदयपुर अर भारत रा नामी डाक्टरां सूं कम फीस में सलाह',
    consultHeroSubtitle: '32 खास महकमा अर हर महकमे में 50+ जाचिया डाक्टर सा’ब। साफ़-सुथरी फीस रुपिया में, दवाखाना री लांबी कतार सूं छुटकारो।',
    bookConsultButton: 'डाक्टर सा’ब सूं ओसरो लेवो',
    specialtiesHeading: '32 इलाज महकमा अर 1,600+ डाक्टरां री सूची',
    allSpecialties: 'सगळा इलाज',
    searchPlaceholder: 'डाक्टर रो नाम या बीमारी खोजो...',
    consultFee: 'सलाह री फीस:',
    nextSlot: 'मिलवा रो आगलो टेम:',
    experience: 'तजुर्बो',
    years: 'साल',
    bookSlotBtn: 'टेम पक्को करो',
    viewProfileBtn: 'पूरी बात व राय देखो',
    compareBtn: 'आपस में जाचो',

    scanTitle: 'दवाई रो बारकोड जाचो अर मियाद देखो',
    scanSubtitle: 'मोबाईल रो कैमरो बारकोड माथे लगाओ अर देखो दवाई ठीक है या मियाद निकळगी।',
    openCamera: 'कैमरो खोलो',
    closeCamera: 'कैमरो बंद करो',
    sampleBarcodes: 'जांच करवा वास्ते नमूना:',
    searchMedPlaceholder: 'बारकोड नंबर या दवाई रो नाम लिखो...',
    whatUsedFor: '1. या दवाई किस काम आवे',
    precautions: '2. जरूरी बचाव अर सावधानी',
    whenDoctor: '3. डाक्टर सा’ब ने कदे दिखावणो जरूरी है',

    assistantTitle: 'आरोग्य मेवाड़ी AI साथी',
    assistantSubtitle: 'दवाई अर बीमारी माथे भरोसेमंद मारगदर्शक।',
    assistantWelcome: 'खम्मा घणी! म्हूं आपरो आरोग्यभारत साथी हूं। आप हर पन्ने माथे सर्दी-खांसी, दवाई अर घरेलु नुस्खा पूछ सको हो।',
    askPlaceholder: 'दवाई, बीमारी या घरेलु काढ़ा माथे पूछो...',
    chatLauncherLabel: 'मेवाड़ी AI',
    chatDrawerTitle: 'आरोग्य मेवाड़ी AI साथी',
    chatMinimize: 'छोटो करो',

    ordersTitle: 'दवाई री रवानगी अर घरेलु देसज नुस्खा',
    ordersSubtitle: 'दुकान सूं रवाना होय’र आपरे घर तांई 6 पायरी में जाचो।',
    homeCareTitle: 'हल्की बीमारी में मेवाड़ रा घरेलु नुस्खा',
    homeCareLabel: 'सिर्फ मदद वास्ते। डाक्टर री पर्ची रो बदलो कोनी।',

    childrenPortal: 'टाबरां रो ओसरो (सही खुराक)',
    elderlyPortal: 'बुजुर्ग रो ओसरो (मोटा आखर)',
    medicinePortal: 'दवाई री परख',
    doctorPortal: '32 इलाज महकमा',
    childCareTitle: 'टाबरां री सेहत अर वजन सूं पक्की खुराक जाँच',
    childCareSubtitle: 'टाबर री उमर (<18 बरस) अर वजन भरो पछे ही खुराक दिखेला।',
    medicinesScannerTab: 'बारकोड जाँच अर मियाद',
    medicinesCompareTab: 'एलोपैथी / आयुर्वेद / होम्योपैथी परख',
    elderlySubTab: 'बड़ां री संभाळ',
    ordersSubTab: 'दवाई रस्तो अर घरेलु नुस्खा',
    leadershipSubTab: 'म्हारा अगुआ (CEO व टीम)',
    feedbackSubTab: 'आपरो सुझाव',

    copyrightUdaipur: 'कापीराइट उदयपुर · सगळा हक महफ़ूज।',
    selectLanguage: 'आपरी बोली चुणो / Select Language',
    searchLanguage: 'गाव, से’र या भासा खोजो (उदा. मेवाड़ी, हिन्दी, पंजाबी)...',
  },

  // Marwari (मारवाड़ी)
  mar: {
    appName: 'आरोग्यभारत (मारवाड़)',
    navDoctors: 'डाक्टर सा’ब',
    navChildCare: 'टाबरां री सार-संभाळ',
    navMedicines: 'दवाई-गोळी',
    navYoga: '3D योगासन',
    navOthers: 'दूजी सेवावां',
    navConsult: 'डाक्टर सूं सलाह',
    navScan: 'दवाई बारकोड जाचो',
    navAssistant: 'आरोग्य साथी (AI)',
    navOrders: 'दवाई रो पतो व नुस्खा',
    navPortals: 'खास पोर्टल',
    navLeadership: 'म्हारा अगुआ (CEO)',
    navFeedback: 'सुझाव देवो',

    emergencyAlert: 'आपातकालीन संकट? छाती में दरद, सांस में तकलीफ या घणो लोही बहे।',
    callEmergency: 'फोन करो 112 (आपातकाल)',
    ambulance: 'एम्बुलेंस: 108',
    teleManas: 'टेली-मानस: 14416',
    textSize: 'आखर नाप:',
    textSizeStandard: 'साधारण',
    textSizeLarge: 'मोटो (+20%)',
    intakeProfile: 'म्हारी सेहत:',
    setProfile: 'सेहत ब्यौरो लिखो',
    verse: 'क्षिति जल पावक गगन समीरा, पांच तत्वां रो बण्यो शरीरा।',
    verseMeaning: 'माटी, पाणी, अगन, आभा अर पवन — पांच तत्वां सूं देह बणी है।',

    consultHeroTitle: 'सस्ता में चोखा डाक्टरां सूं ऑनलाइन सलाह',
    consultHeroSubtitle: '32 खास महकमा अर हरेक महकमे में 50+ जाचिया डाक्टर। रुपिया में फीस अर कतार सूं छुटकारो।',
    bookConsultButton: 'सलाह रो टेम लेवो',
    specialtiesHeading: '32 महकमा अर 1,600+ डाक्टरां री सूची',
    allSpecialties: 'सगळा विभाग',
    searchPlaceholder: 'डाक्टर रो नाम या बीमारी खोजो...',
    consultFee: 'सलाह फीस:',
    nextSlot: 'मिलवा रो टेम:',
    experience: 'तजुर्बो',
    years: 'साल',
    bookSlotBtn: 'टेम बुक करो',
    viewProfileBtn: 'प्रोफाइल देखो',
    compareBtn: 'तुलना करो',

    scanTitle: 'दवाई रो बारकोड जाचो',
    scanSubtitle: 'फोन रो कैमरो बारकोड माथे लगाओ अर मियाद देखो।',
    openCamera: 'कैमरो खोलो',
    closeCamera: 'कैमरो बंद करो',
    sampleBarcodes: 'जांच वास्ते नमूना:',
    searchMedPlaceholder: 'बारकोड या दवाई रो नाम लिखो...',
    whatUsedFor: '1. या दवाई किस काम आवे',
    precautions: '2. मुख्य सावधानी',
    whenDoctor: '3. डाक्टर ने कद दिखावणो जरूरी',

    assistantTitle: 'आरोग्य मारवाड़ी AI साथी',
    assistantSubtitle: 'सेहत अर दवाई माथे साचो मारगदर्शन।',
    assistantWelcome: 'राम-राम सा! म्हूं आपरो आरोग्यभारत साथी हूं। दवाई अर नुस्खां बाबत हर पन्ने माथे पूछ सको हो।',
    askPlaceholder: 'दवाई या बीमारी बाबत पूछो...',
    chatLauncherLabel: 'मारवाड़ी AI',
    chatDrawerTitle: 'आरोग्य मारवाड़ी AI साथी',
    chatMinimize: 'छोटो करो',

    ordersTitle: 'दवाई रो पतो अर घरेलु काढ़ा',
    ordersSubtitle: 'दुकान सूं घर तांई 6 पायरी में जाचो।',
    homeCareTitle: 'घरेलु व देसी नुस्खा',
    homeCareLabel: 'मदद वास्ते। डाक्टर री पर्ची रो बदलो कोनी।',

    childrenPortal: 'टाबरां रो पोर्टल',
    elderlyPortal: 'बुजुर्गां रो पोर्टल',
    medicinePortal: 'दवाई तुलना',
    doctorPortal: '32 विभाग',
    childCareTitle: 'टाबरां री सेहत अर पक्की खुराक गाइड',
    childCareSubtitle: 'वजन अर उमर भरने पर सही खुराक दिखेला।',
    medicinesScannerTab: 'बारकोड जाँच अर मियाद',
    medicinesCompareTab: 'एलोपैथी / आयुर्वेद / होम्योपैथी',
    elderlySubTab: 'बुजुर्गां री सेवा',
    ordersSubTab: 'दवाई ट्रैकिंग अर नुस्खा',
    leadershipSubTab: 'अगुआ (CEO)',
    feedbackSubTab: 'सुझाव',

    copyrightUdaipur: 'सर्वाधिकार उदयपुर · सगळा हक महफ़ूज।',
    selectLanguage: 'बोली चुणो / Select Language',
    searchLanguage: 'भासा खोजो...',
  },

  // Punjabi (ਪੰਜਾਬੀ)
  pa: {
    appName: 'ਅਰੋਗਯ ਭਾਰਤ',
    navDoctors: 'ਡਾਕਟਰ',
    navChildCare: 'ਬੱਚਿਆਂ ਦੀ ਸੰਭਾਲ',
    navMedicines: 'ਦਵਾਈਆਂ',
    navYoga: '3D ਯੋਗਾ ਸਟੂਡੀਓ',
    navOthers: 'ਹੋਰ ਸੇਵਾਵਾਂ',
    navConsult: 'ਡਾਕਟਰ ਨਾਲ ਸਲਾਹ',
    navScan: 'ਦਵਾਈ ਬਾਰਕੋਡ ਸਕੈਨ',
    navAssistant: 'ਸਿਹਤ ਸਹਾਇਕ (AI)',
    navOrders: 'ਦਵਾਈ ਟਰੈਕਿੰਗ ਅਤੇ ਨੁਸਖੇ',
    navPortals: 'ਵਿਸ਼ੇਸ਼ ਪੋਰਟਲ',
    navLeadership: 'ਅਗਵਾਈ (CEO)',
    navFeedback: 'ਫੀਡਬੈਕ',

    emergencyAlert: 'ਐਮਰਜੈਂਸੀ ਲੱਛਣ? ਛਾਤੀ ਵਿੱਚ ਤੇਜ਼ ਦਰਦ, ਸਾਹ ਲੈਣ ਵਿੱਚ ਤਕਲੀਫ਼ ਜਾਂ ਜ਼ਿਆਦਾ ਖੂਨ ਵਗਣਾ।',
    callEmergency: 'ਕਾਲ ਕਰੋ 112 (ਐਮਰਜੈਂਸੀ)',
    ambulance: 'ਐਂਬੂਲੈਂਸ: 108',
    teleManas: 'ਟੈਲੀ-ਮਾਨਸ: 14416',
    textSize: 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ:',
    textSizeStandard: 'ਆਮ',
    textSizeLarge: 'ਵੱਡਾ (+20%)',
    intakeProfile: 'ਸਿਹਤ ਪ੍ਰੋਫਾਈਲ:',
    setProfile: 'ਸਿਹਤ ਜਾਣਕਾਰੀ ਭਰੋ',
    verse: 'ਖਿਤੀ ਜਲ ਪਾਵਕ ਗਗਨ ਸਮੀਰਾ, ਪੰਚ ਤੱਤ ਮਿਲ ਬਣਿਆ ਸਰੀਰਾ।',
    verseMeaning: 'ਮਿੱਟੀ, ਪਾਣੀ, ਅੱਗ, ਅਸਮਾਨ ਅਤੇ ਹਵਾ — ਪੰਜ ਤੱਤਾਂ ਦੇ ਮੇਲ ਨਾਲ ਸਰੀਰ ਬਣਿਆ ਹੈ।',

    consultHeroTitle: 'ਘੱਟ ਫੀਸ ਵਿੱਚ ਮਾਹਿਰ ਡਾਕਟਰਾਂ ਨਾਲ ਆਨਲਾਈਨ ਸਲਾਹ',
    consultHeroSubtitle: '32 ਵਿਭਾਗਾਂ ਵਿੱਚ ਹਰ ਵਿਭਾਗ ਵਿੱਚ 50+ ਤਸਦੀਕਸ਼ੁਦਾ ਮਾਹਿਰਾਂ ਨਾਲ ਸਿੱਧਾ ਸੰਪਰਕ। ਪਾਰਦਰਸ਼ੀ ਫੀਸ ਰੁਪਿਆਂ ਵਿੱਚ ਅਤੇ ਕਤਾਰਾਂ ਤੋਂ ਛੁਟਕਾਰਾ।',
    bookConsultButton: 'ਆਨਲਾਈਨ ਸਲਾਹ ਬੁੱਕ ਕਰੋ',
    specialtiesHeading: '32 ਮਾਹਿਰ ਵਿਭਾਗ ਅਤੇ 1,600+ ਡਾਕਟਰ',
    allSpecialties: 'ਸਾਰੇ ਵਿਭਾਗ',
    searchPlaceholder: 'ਡਾਕਟਰ ਜਾਂ ਬਿਮਾਰੀ ਖੋਜੋ...',
    consultFee: 'ਸਲਾਹ ਫੀਸ:',
    nextSlot: 'ਅਗਲਾ ਉਪਲਬਧ ਸਮਾਂ:',
    experience: 'ਤਜਰਬਾ',
    years: 'ਸਾਲ',
    bookSlotBtn: 'ਸਮਾਂ ਬੁੱਕ ਕਰੋ',
    viewProfileBtn: 'ਪ੍ਰੋਫਾਈਲ ਤੇ ਰੀਵਿਊ ਦੇਖੋ',
    compareBtn: 'ਤੁਲਨਾ ਕਰੋ',

    scanTitle: 'ਦਵਾਈ ਦਾ ਬਾਰਕੋਡ ਸਕੈਨ ਕਰੋ ਅਤੇ ਐਕਸਪਾਇਰੀ ਜਾਂਚੋ',
    scanSubtitle: 'ਆਪਣੇ ਫ਼ੋਨ ਦਾ ਕੈਮਰਾ ਦਵਾਈ ਦੇ ਪੈਕਟ ਵੱਲ ਕਰੋ ਜਾਂ ਹੇਠਾਂ ਦਿੱਤੇ ਨਮੂਨਿਆਂ ਦੀ ਜਾਂਚ ਕਰੋ।',
    openCamera: 'ਕੈਮਰਾ ਚਾਲੂ ਕਰੋ',
    closeCamera: 'ਕੈਮਰਾ ਬੰਦ ਕਰੋ',
    sampleBarcodes: 'ਜਾਂਚਣ ਲਈ ਨਮੂਨਾ ਬਾਰਕੋਡ:',
    searchMedPlaceholder: 'ਬਾਰਕੋਡ ਨੰਬਰ ਜਾਂ ਦਵਾਈ ਦਾ ਨਾਮ ਲਿਖੋ...',
    whatUsedFor: '1. ਇਹ ਦਵਾਈ ਕਿਸ ਕੰਮ ਆਉਂਦੀ ਹੈ',
    precautions: '2. ਜ਼ਰੂਰੀ ਸਾਵਧਾਨੀਆਂ',
    whenDoctor: '3. ਡਾਕਟਰ ਨੂੰ ਕਦੋਂ ਦਿਖਾਉਣਾ ਜ਼ਰੂਰੀ ਹੈ',

    assistantTitle: 'ਆਰੋਗਿਆ ਪੰਜਾਬੀ AI ਸਿਹਤ ਸਹਾਇਕ',
    assistantSubtitle: 'ਲੱਛਣਾਂ, ਦਵਾਈਆਂ ਅਤੇ ਸੁਰੱਖਿਆ ਲਈ ਭਰੋਸੇਮੰਦ ਮਾਰਗਦਰਸ਼ਕ।',
    assistantWelcome: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਆਰੋਗਿਆਭਾਰਤ ਸਿਹਤ ਸਹਾਇਕ ਹਾਂ। ਤੁਸੀਂ ਕਿਸੇ ਵੀ ਪੰਨੇ ਤੇ ਆਮ ਲੱਛਣਾਂ ਅਤੇ ਦਵਾਈਆਂ ਬਾਰੇ ਪੁੱਛ ਸਕਦੇ ਹੋ।',
    askPlaceholder: 'ਦਵਾਈ, ਲੱਛਣ ਜਾਂ ਘਰੇਲੂ ਕਾੜ੍ਹੇ ਬਾਰੇ ਪੁੱਛੋ...',
    chatLauncherLabel: 'ਸਿਹਤ AI',
    chatDrawerTitle: 'ਆਰੋਗਿਆ AI ਸਿਹਤ ਸਹਾਇਕ',
    chatMinimize: 'ਛੋਟਾ ਕਰੋ',

    ordersTitle: 'ਦਵਾਈ ਦੀ ਰਵਾਨਗੀ ਅਤੇ ਘਰੇਲੂ ਨੁਸਖੇ',
    ordersSubtitle: 'ਦੁਕਾਨ ਤੋਂ ਲੈ ਕੇ ਘਰ ਤੱਕ 6 ਪੜਾਵਾਂ ਵਿੱਚ ਲਾਈਵ ਟਰੈਕਿੰਗ।',
    homeCareTitle: 'ਹਲਕੀ ਬਿਮਾਰੀ ਲਈ ਆਯੁਰਵੇਦਿਕ ਘਰੇਲੂ ਨੁਸਖੇ',
    homeCareLabel: 'ਸਿਰਫ ਮਦਦ ਲਈ। ਡਾਕਟਰ ਦੀ ਪਰਚੀ ਦਾ ਬਦਲ ਨਹੀਂ।',

    childrenPortal: 'ਬੱਚਿਆਂ ਦਾ ਪੋਰਟਲ (ਸਹੀ ਖੁਰਾਕ)',
    elderlyPortal: 'ਬਜ਼ੁਰਗਾਂ ਦਾ ਪੋਰਟਲ (ਵੱਡੇ ਅੱਖਰ)',
    medicinePortal: 'ਦਵਾਈ ਤੁਲਨਾ',
    doctorPortal: '32 ਮਾਹਿਰ ਵਿਭਾਗ',
    childCareTitle: 'ਬੱਚਿਆਂ ਦੀ ਸਿਹਤ ਅਤੇ ਭਾਰ ਅਨੁਸਾਰ ਸੁਰੱਖਿਅਤ ਖੁਰਾਕ',
    childCareSubtitle: 'ਬੱਚੇ ਦੀ ਉਮਰ (<18 ਸਾਲ) ਅਤੇ ਭਾਰ ਭਰਨ ਤੋਂ ਬਾਅਦ ਖੁਰਾਕ ਦੇਖੋ।',
    medicinesScannerTab: 'ਬਾਰਕੋਡ ਸਕੈਨਰ ਅਤੇ ਐਕਸਪਾਇਰੀ',
    medicinesCompareTab: 'ਐਲੋਪੈਥੀ / ਆਯੁਰਵੈਦਿਕ / ਹੋਮੀਓਪੈਥੀ',
    elderlySubTab: 'ਬਜ਼ੁਰਗਾਂ ਦੀ ਸੰਭਾਲ',
    ordersSubTab: 'ਦਵਾਈ ਟਰੈਕਿੰਗ ਅਤੇ ਨੁਸਖੇ',
    leadershipSubTab: 'ਅਗਵਾਈ (CEO)',
    feedbackSubTab: 'ਫੀਡਬੈਕ',

    copyrightUdaipur: 'ਕਾਪੀਰਾਈਟ ਉਦੈਪੁਰ · ਸਾਰੇ ਹੱਕ ਰਾਖਵੇਂ ਹਨ।',
    selectLanguage: 'ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ / Select Language',
    searchLanguage: 'ਸ਼ਹਿਰ, ਰਾਜ ਜਾਂ ਭਾਸ਼ਾ ਖੋਜੋ...',
  },

  // Gujarati (ગુજરાતી)
  gu: {
    appName: 'આરોગ્યભારત',
    navDoctors: 'ડૉક્ટરો',
    navChildCare: 'બાળ સંભાળ',
    navMedicines: 'દવાઓ',
    navYoga: '3D યોગાસન સ્ટુડિયો',
    navOthers: 'અન્ય સેવાઓ',
    navConsult: 'ડૉક્ટર સાથે સલાહ',
    navScan: 'દવા બારકોડ સ્કેન',
    navAssistant: 'આરોગ્ય સહાયક (AI)',
    navOrders: 'દવા ટ્રેકિંગ અને ઉપચાર',
    navPortals: 'વિશેષ પોર્ટલ',
    navLeadership: 'નેતૃત્વ (CEO)',
    navFeedback: 'પ્રતિસાદ',

    emergencyAlert: 'કટોકટીના ચિહ્નો? છાતીમાં દુખાવો, શ્વાસ લેવામાં તકલીફ અથવા ભારે રક્તસ્રાવ.',
    callEmergency: 'કૉલ કરો 112 (ઇમરજન્સી)',
    ambulance: 'એમ્બ્યુલન્સ: 108',
    teleManas: 'ટેલી-માનસ: 14416',
    textSize: 'અક્ષર માપ:',
    textSizeStandard: 'સામાન્ય',
    textSizeLarge: 'મોટું (+20%)',
    intakeProfile: 'આરોગ્ય પ્રોફાઇલ:',
    setProfile: 'પ્રોફાઇલ નોંધો',
    verse: 'ક્ષિતિ જલ પાવક ગગન સમીરા, પંચ તત્વ મિલ બના શરીરા.',
    verseMeaning: 'પૃથ્વી, જળ, અગ્નિ, આકાશ અને વાયુ — આ પાંચ તત્વોથી શરીર બન્યું છે.',

    consultHeroTitle: 'ઓછી ફીમાં ટોચના નિષ્ણાત ડૉક્ટરો સાથે ઓનલાઇન કન્સલ્ટેશન',
    consultHeroSubtitle: '32 વિશેષ વિભાગોમાં દરેક વિભાગમાં 50+ પ્રમાણિત ડૉક્ટરો સાથે સીધો સંપર્ક. પારદર્શક ફી (₹) અને લાઇન મુક્તિ.',
    bookConsultButton: 'ઓનલાઇન કન્સલ્ટેશન બુક કરો',
    specialtiesHeading: '32 તબીબી વિભાગો અને 1,600+ ડૉક્ટરો',
    allSpecialties: 'તમામ વિશેષતાઓ',
    searchPlaceholder: 'ડૉક્ટર અથવા વિશેષતા શોધો...',
    consultFee: 'કન્સલ્ટેશન ફી:',
    nextSlot: 'આગામી ઉપલબ્ધ સમય:',
    experience: 'અનુભવ',
    years: 'વર્ષ',
    bookSlotBtn: 'સમય બુક કરો',
    viewProfileBtn: 'પ્રોફાઇલ અને રિવ્યુ જુઓ',
    compareBtn: 'સરખામણી કરો',

    scanTitle: 'દવા બારકોડ સ્કેન કરો અને એક્સપાયરી તપાસો',
    scanSubtitle: 'ફોન કેમેરાથી બારકોડ સ્કેન કરો અથવા નીચે આપેલા ભારતીય નમૂનાઓથી ચકાસો.',
    openCamera: 'કેમેરા શરૂ કરો',
    closeCamera: 'કેમેરા બંધ કરો',
    sampleBarcodes: 'ઝડપી તપાસ માટે નમૂના બારકોડ:',
    searchMedPlaceholder: 'બારકોડ અથવા દવાનું નામ લખો...',
    whatUsedFor: '1. આ દવા શા માટે વપરાય છે',
    precautions: '2. મુખ્ય સાવચેતીઓ',
    whenDoctor: '3. ડૉક્ટરને ક્યારે બતાવવું જરૂરી છે',

    assistantTitle: 'આરોગ્ય ગુજરાતી AI આરોગ્ય આસિસ્ટન્ટ',
    assistantSubtitle: 'લક્ષણો અને દવા માર્ગદર્શન માટે સલામત સહાયક.',
    assistantWelcome: 'નમસ્તે! હું તમારો આરોગ્યભારત સહાયક છું. તમે કોઈપણ સ્ક્રીન પર સામાન્ય લક્ષણો અને દવાઓ વિશે પૂછી શકો છો.',
    askPlaceholder: 'દવા, લક્ષણ કે ઘરેલું ઉપચાર વિશે પૂછો...',
    chatLauncherLabel: 'આરોગ્ય AI',
    chatDrawerTitle: 'આરોગ્ય AI સહાયક',
    chatMinimize: 'નાનું કરો',

    ordersTitle: 'દવા ઓર્ડર ટ્રેકિંગ અને સહાયક ઘરેલું સંભાળ',
    ordersSubtitle: 'ફાર્મસીથી ઘરના આંગણે પહોંચવા સુધી 6 તબક્કામાં લાઇવ ટ્રેકિંગ.',
    homeCareTitle: 'સામાન્ય તકલીફો માટે આયુર્વેદિક ઉપચાર',
    homeCareLabel: 'માત્ર સહાયક સંભાળ. ડૉક્ટરની દવા નો વિકલ્પ નથી.',

    childrenPortal: 'બાળ આરોગ્ય પોર્ટલ (સચોટ માત્રા)',
    elderlyPortal: 'વડીલોનું પોર્ટલ (મોટા અક્ષરો)',
    medicinePortal: 'દવા સરખામણી',
    doctorPortal: '32 વિશેષતા વિભાગ',
    childCareTitle: 'બાળ આરોગ્ય અને વજન આધારિત સુરક્ષિત માત્રા',
    childCareSubtitle: 'બાળકની ઉંમર (<18 વર્ષ) અને વજન દાખલ કરો.',
    medicinesScannerTab: 'બારકોડ સ્કેનર અને એક્સપાયરી',
    medicinesCompareTab: 'એલોપેથી / આયુર્વેદિક / હોમિયોપેથી',
    elderlySubTab: 'વડીલોની સંભાળ',
    ordersSubTab: 'ઓર્ડર ટ્રેકિંગ અને ઘરેલું ઉપચાર',
    leadershipSubTab: 'નેતૃત્વ (CEO)',
    feedbackSubTab: 'પ્રતિસાદ',

    copyrightUdaipur: 'કૉપિરાઇટ ઉદયપુર · સર્વાધિકાર સુરક્ષિત.',
    selectLanguage: 'તમારી ભાષા પસંદ કરો / Select Language',
    searchLanguage: 'શહેર, રાજ્ય કે ભાષા શોધો...',
  },

  // Marathi (मराठी)
  mr: {
    appName: 'आरोग्यभारत',
    navDoctors: 'डॉक्टर',
    navChildCare: 'बाल आरोग्य',
    navMedicines: 'औषधे',
    navYoga: '3D योगासन स्टुडिओ',
    navOthers: 'इतर सेवा',
    navConsult: 'तज्ज्ञ डॉक्टरांचा सल्ला',
    navScan: 'औषध बारकोड स्कॅन',
    navAssistant: 'आरोग्य सहाय्यक (AI)',
    navOrders: 'औषध ट्रॅकिंग व उपाय',
    navPortals: 'विशेष दालन',
    navLeadership: 'नेतृत्व (CEO)',
    navFeedback: 'अभिप्राय',

    emergencyAlert: 'तातडीची लक्षणे? छातीत तीव्र वेदना, श्वास घेण्यास त्रास, पक्षाघाताची चिन्हे किंवा अतिरक्तस्राव.',
    callEmergency: 'कॉल करा 112 (आपत्कालीन)',
    ambulance: 'रुग्णवाहिका: 108',
    teleManas: 'टेली-मानस: 14416',
    textSize: 'फॉन्ट आकार:',
    textSizeStandard: 'सामान्य',
    textSizeLarge: 'मोठा (+20%)',
    intakeProfile: 'आरोग्य माहिती:',
    setProfile: 'आरोग्य प्रोफाइल भरा',
    verse: 'क्षिति जल पावक गगन समीरा, पंचतत्त्वांनी घडला हा देह सारा.',
    verseMeaning: 'पृथ्वी, पाणी, अग्नी, आकाश आणि वायू — या पंचमहाभूतांनी हे शरीर घडले आहे.',

    consultHeroTitle: 'कमी शुल्कात नामवंत डॉक्टरांचा थेट ऑनलाइन सल्ला',
    consultHeroSubtitle: '32 वैद्यकीय विभागांत प्रत्येक शाखेत 50+ खात्रीशीर तज्ज्ञांशी थेट संपर्क. पारदर्शक शुल्क (₹) आणि रांगेतून सुटका.',
    bookConsultButton: 'ऑनलाइन सल्ला बुक करा',
    specialtiesHeading: '32 वैद्यकीय शाखा व 1,600+ डॉक्टर सूची',
    allSpecialties: 'सर्व शाखा',
    searchPlaceholder: 'डॉक्टर किंवा आजार शोधा...',
    consultFee: 'सल्ला शुल्क:',
    nextSlot: 'पुढील उपलब्ध वेळ:',
    experience: 'अनुभव',
    years: 'वर्षे',
    bookSlotBtn: 'वेळ बुक करा',
    viewProfileBtn: 'प्रोफाइल व समीक्षा पहा',
    compareBtn: 'तुलना करा',

    scanTitle: 'औषध बारकोड स्कॅन करा आणि मुदत तपासा',
    scanSubtitle: 'कॅमेरा औषधाच्या बारकोडवर धरा किंवा खालील नमुना औषधांवरून तपासा.',
    openCamera: 'कॅमेरा सुरू करा',
    closeCamera: 'कॅमेरा बंद करा',
    sampleBarcodes: 'चाचणीसाठी नमुना बारकोड:',
    searchMedPlaceholder: 'बारकोड किंवा औषधाचे नाव टाइप करा...',
    whatUsedFor: '1. हे औषध कशासाठी वापरले जाते',
    precautions: '2. आवश्यक खबरदारी',
    whenDoctor: '3. डॉक्टरांना दाखवणे केव्हा आवश्यक आहे',

    assistantTitle: 'आरोग्य AI स्वास्थ्य सहाय्यक',
    assistantSubtitle: 'लक्षणे, औषधे आणि सुरक्षिततेसाठी तत्पर सल्लागार.',
    assistantWelcome: 'नमस्कार! मी तुमचा आरोग्यभारत सहाय्यक आहे. आपण कुठल्याही स्क्रीनवर सामान्य लक्षणे आणि औषधांबद्दल विचारू शकता.',
    askPlaceholder: 'औषध, लक्षण किंवा घरगुती काढ्याबद्दल विचारा...',
    chatLauncherLabel: 'आरोग्य AI',
    chatDrawerTitle: 'आरोग्य AI सहाय्यक',
    chatMinimize: 'लहान करा',

    ordersTitle: 'औषध डिलिव्हरी ट्रॅकिंग व घरगुती काळजी',
    ordersSubtitle: 'औषधालयातून घरापर्यंत 6 टप्प्यांत थेट ट्रॅकिंग.',
    homeCareTitle: 'किरकोळ आजारांवर आयुर्वेदिक व घरगुती उपचार',
    homeCareLabel: 'फक्त साहाय्यक काळजी. डॉक्टरांच्या औषधांचा पर्याय नाही.',

    childrenPortal: 'बाल आरोग्य दालन (योग्य डोस)',
    elderlyPortal: 'ज्येष्ठ नागरिक दालन (मोठे अक्षर)',
    medicinePortal: 'औषध तुलना',
    doctorPortal: '32 वैद्यकीय विभाग',
    childCareTitle: 'बाल आरोग्य व वजनानुसार सुरक्षित डोस मार्गदर्शन',
    childCareSubtitle: 'बालकांचे वय (<18 वर्षे) आणि वजन नोंदवा.',
    medicinesScannerTab: 'बारकोड स्कॅनर व मुदत तपासणी',
    medicinesCompareTab: 'अ‍ॅलोपॅथी / आयुर्वेद / होमिओपॅथी तुलना',
    elderlySubTab: 'ज्येष्ठ नागरिक सेवा',
    ordersSubTab: 'ऑर्डर ट्रॅकिंग व घरगुती उपाय',
    leadershipSubTab: 'नेतृत्व (CEO)',
    feedbackSubTab: 'अभिप्राय',

    copyrightUdaipur: 'कॉपीराइट उदयपूर · सर्व हक्क राखीव.',
    selectLanguage: 'भाषा निवडा / Select Language',
    searchLanguage: 'शहर, राज्य किंवा भाषा शोधा...',
  },

  // Tamil (தமிழ்)
  ta: {
    appName: 'ஆரோக்கியபாரத்',
    navDoctors: 'மருத்துவர்கள்',
    navChildCare: 'குழந்தை நலம்',
    navMedicines: 'மருந்துகள்',
    navYoga: '3D யோகா ஸ்டுடியோ',
    navOthers: 'மற்ற சேவைகள்',
    navConsult: 'மருத்துவர் ஆலோசனை',
    navScan: 'மருந்து பார்கோடு ஸ்கேன்',
    navAssistant: 'சுகாதார உதவியாளர் (AI)',
    navOrders: 'மருந்து கண்காணிப்பு & கைவைத்தியம்',
    navPortals: 'சிறப்பு போர்டல்கள்',
    navLeadership: 'தலைமை (CEO)',
    navFeedback: 'கருத்துகள்',

    emergencyAlert: 'மருத்துவ அவசரநிலை? நெஞ்சு வலி, மூச்சுத் திணறல், பக்கவாத அறிகுறிகள் அல்லது தீவிர ரத்தப்போக்கு.',
    callEmergency: 'அவசர அழைப்பு 112',
    ambulance: 'ஆம்புலன்ஸ்: 108',
    teleManas: 'மனநல உதவி (Tele-MANAS): 14416',
    textSize: 'எழுத்து அளவு:',
    textSizeStandard: 'சாதாரண',
    textSizeLarge: 'பெரிய (+20%)',
    intakeProfile: 'உடல்நல விவரம்:',
    setProfile: 'விவரங்களை பதிவு செய்க',
    verse: 'க்ஷிதி ஜல பாவக ககன சமீரா, பஞ்ச தத்துவம் இணைந்தே சரீரா.',
    verseMeaning: 'நிலம், நீர், நெருப்பு, காற்று, ஆகாயம் ஆகிய ஐம்பூதங்களால் இந்த உடல் உருவானது.',

    consultHeroTitle: 'குறைந்த கட்டணத்தில் சிறந்த மருத்துவர்களுடன் ஆன்லைன் ஆலோசனை',
    consultHeroSubtitle: '32 சிறப்பு பிரிவுகளில் ஒவ்வொரு பிரிவிலும் 50+ சரிபார்க்கப்பட்ட மருத்துவர்களுடன் நேரடி தொடர்பு.',
    bookConsultButton: 'ஆலோசனை முன்பதிவு செய்க',
    specialtiesHeading: '32 மருத்துவப் பிரிவுகள் & 1,600+ மருத்துவர்கள்',
    allSpecialties: 'அனைத்து பிரிவுகள்',
    searchPlaceholder: 'மருத்துவர் அல்லது நோய் தேடவும்...',
    consultFee: 'ஆலோசனை கட்டணம்:',
    nextSlot: 'அடுத்த நேரம்:',
    experience: 'அனுபவம்',
    years: 'ஆண்டுகள்',
    bookSlotBtn: 'நேரம் புக் செய்க',
    viewProfileBtn: 'விவரம் & மதிப்புரைகள்',
    compareBtn: 'ஒப்பிடுக',

    scanTitle: 'மருந்து பார்கோடை ஸ்கேன் செய்து காலாவதி தேதியை சரிபார்க்கவும்',
    scanSubtitle: 'உங்கள் மொபைல் கேமராவை பார்கோடு மீது காட்டவும்.',
    openCamera: 'கேமராவை திறக்கவும்',
    closeCamera: 'கேமராவை மூடவும்',
    sampleBarcodes: 'பரிசோதிக்க மாதிரி பார்கோடுகள்:',
    searchMedPlaceholder: 'பார்கோடு அல்லது மருந்து பெயர்...',
    whatUsedFor: '1. இந்த மருந்து எதற்கு பயன்படுகிறது',
    precautions: '2. முக்கிய முன்னெச்சரிக்கைகள்',
    whenDoctor: '3. மருத்துவரை எப்போது பார்க்க வேண்டும்',

    assistantTitle: 'ஆரோக்கியா AI மருத்துவ உதவியாளர்',
    assistantSubtitle: 'அறிகுறிகள் மற்றும் மருந்துகளுக்கான பாதுகாப்பு வழிகாட்டி.',
    assistantWelcome: 'வணக்கம்! நான் உங்கள் ஆரோக்கியபாரத் உதவியாளர். எந்தத் திரையிலும் தமிழில் மருத்துவ சந்தேகங்களை கேட்கலாம்.',
    askPlaceholder: 'மருந்து அல்லது வீட்டு சிகிச்சை பற்றி கேட்கவும்...',
    chatLauncherLabel: 'ஆரோக்கிய AI',
    chatDrawerTitle: 'ஆரோக்கிய AI உதவியாளர்',
    chatMinimize: 'சுருக்குக',

    ordersTitle: 'மருந்து டெலிவரி & கைவைத்தியம்',
    ordersSubtitle: 'மருந்தகத்திலிருந்து உங்கள் வீடு வரை 6 நிலைகளில் நேரடி கண்காணிப்பு.',
    homeCareTitle: 'ஆயுர்வேத வீட்டு வைத்தியம்',
    homeCareLabel: 'துணைப் பராமரிப்பு மட்டுமே. மருத்துவ சிகிச்சைக்கு மாற்றல்ல.',

    childrenPortal: 'குழந்தைகள் போர்டல்',
    elderlyPortal: 'முதியோர் போர்டல் (பெரிய எழுத்துகள்)',
    medicinePortal: 'மருந்துகள் ஒப்பீடு',
    doctorPortal: '32 மருத்துவப் பிரிவுகள்',
    childCareTitle: 'குழந்தைகள் நலம் & எடை அடிப்படையிலான பாதுகாப்பான அளவு',
    childCareSubtitle: 'குழந்தையின் வயது (<18) மற்றும் எடையை உள்ளிடவும்.',
    medicinesScannerTab: 'பார்கோடு ஸ்கேனர் & காலாவதி',
    medicinesCompareTab: 'அலோபதி / ஆயுர்வேதம் / ஹோமியோபதி',
    elderlySubTab: 'முதியோர் பராமரிப்பு',
    ordersSubTab: 'ஆர்டர் கண்காணிப்பு & கைவைத்தியம்',
    leadershipSubTab: 'தலைமை (CEO)',
    feedbackSubTab: 'கருத்துகள்',

    copyrightUdaipur: 'பதிப்புரிமை உதய்பூர் · அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
    selectLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    searchLanguage: 'நகரம், மாநிலம் அல்லது மொழி...',
  },

  // Bengali (বাংলা)
  bn: {
    appName: 'আরোগ্যভারত',
    navDoctors: 'ডাক্তার',
    navChildCare: 'শিশু যত্ন',
    navMedicines: 'ওষুধপত্র',
    navYoga: '3D যোগাসন স্টুডিও',
    navOthers: 'অন্যান্য সেবা',
    navConsult: 'ডাক্তারের পরামর্শ',
    navScan: 'ওষুধের বারকোড স্ক্যান',
    navAssistant: 'স্বাস্থ্য সহকারী (AI)',
    navOrders: 'ওষুধ ট্র্যাকিং ও প্রতিকার',
    navPortals: 'বিশেষ পোর্টাল',
    navLeadership: 'নেতৃত্ব (CEO)',
    navFeedback: 'মতামত',

    emergencyAlert: 'জরুরি অবস্থা? বুকে তীব্র ব্যথা, শ্বাসকষ্ট, স্ট্রোকের লক্ষণ বা অতিরিক্ত রক্তক্ষরণ।',
    callEmergency: 'কল করুন 112 (জরুরি)',
    ambulance: 'অ্যাম্বুলেন্স: 108',
    teleManas: 'টেলি-মানস: 14416',
    textSize: 'ফন্টের আকার:',
    textSizeStandard: 'স্বাভাবিক',
    textSizeLarge: 'বড় (+20%)',
    intakeProfile: 'স্বাস্থ্য প্রোফাইল:',
    setProfile: 'তথ্য পূরণ করুন',
    verse: 'ক্ষিতি জল পাবক গগন সমীরা, পঞ্চ তত্ত্ব মিলি গঠিত শরীরা।',
    verseMeaning: 'মাটি, জল, আগুন, আকাশ ও বাতাস — এই পঞ্চভূতের মিলনে শরীর গঠিত।',

    consultHeroTitle: 'কম ফিতে শীর্ষ ডাক্তারদের সাথে অনলাইনে পরামর্শ',
    consultHeroSubtitle: '৩২টি বিশেষ বিভাগের প্রতিটি বিভাগে ৫০+ যাচাইকৃত বিশেষজ্ঞের সাথে সরাসরি যোগাযোগ।',
    bookConsultButton: 'অনলাইনে পরামর্শ বুক করুন',
    specialtiesHeading: '৩২টি চিকিৎসা বিভাগ ও ১,৬০০+ ডাক্তার',
    allSpecialties: 'সকল বিভাগ',
    searchPlaceholder: 'ডাক্তার বা রোগের নাম খুঁজুন...',
    consultFee: 'পরামর্শ ফি:',
    nextSlot: 'পরবর্তী উপলব্ধ সময়:',
    experience: 'অভিজ্ঞতা',
    years: 'বছর',
    bookSlotBtn: 'সময় বুক করুন',
    viewProfileBtn: 'প্রোফাইল ও রিভিউ দেখুন',
    compareBtn: 'তুলনা করুন',

    scanTitle: 'ওষুধের বারকোড স্ক্যান ও মেয়াদ পরীক্ষা',
    scanSubtitle: 'ফোনের ক্যামেরা বারকোডের ওপর ধরুন বা নিচের নমুনা দেখে নিন।',
    openCamera: 'ক্যামেরা চালু করুন',
    closeCamera: 'ক্যামেরা বন্ধ করুন',
    sampleBarcodes: 'নমুনা বারকোডসমূহ:',
    searchMedPlaceholder: 'বারকোড বা ওষুধের নাম লিখুন...',
    whatUsedFor: '১. এই ওষুধ কিসের জন্য ব্যবহৃত হয়',
    precautions: '২. প্রয়োজনীয় সতর্কতা',
    whenDoctor: '৩. কখন ডাক্তার দেখানো বাধ্যতামূলক',

    assistantTitle: 'আরোগ্য AI স্বাস্থ্য সহকারী',
    assistantSubtitle: 'লক্ষণ ও ওষুধের জন্য নির্ভরযোগ্য গাইড।',
    assistantWelcome: 'নমস্কার! আমি আপনার আরোগ্যভারত স্বাস্থ্য সহকারী। যেকোনো পাতা থেকেই বাংলায় প্রশ্ন করতে পারেন।',
    askPlaceholder: 'ওষুধ, লক্ষণ বা ঘরোয়া উপায় সম্পর্কে জানুন...',
    chatLauncherLabel: 'স্বাস্থ্য AI',
    chatDrawerTitle: 'আরোগ্য AI স্বাস্থ্য সহকারী',
    chatMinimize: 'ছোট করুন',

    ordersTitle: 'ওষুধ ডেলিভারি ট্র্যাকিং ও ঘরোয়া যত্ন',
    ordersSubtitle: 'ফার্মেসি থেকে আপনার দোরগোড়া পর্যন্ত ৬টি ধাপে ট্র্যাকিং।',
    homeCareTitle: 'আয়ুর্বেদিক ও ঘরোয়া প্রতিকার',
    homeCareLabel: 'কেবলমাত্র সহায়ক যত্ন। ডাক্তারের প্রেসক্রিপশনের বিকল্প নয়।',

    childrenPortal: 'শিশু স্বাস্থ্য পোর্টাল (সঠিক ডোজ)',
    elderlyPortal: 'প্রবীণদের পোর্টাল (বড় হরফ)',
    medicinePortal: 'ওষুধ তুলনা',
    doctorPortal: '৩২টি চিকিৎসা বিভাগ',
    childCareTitle: 'শিশু স্বাস্থ্য ও ওজন-ভিত্তিক নিরাপদ ডোজ',
    childCareSubtitle: 'সঠিক ডোজের জন্য শিশুর বয়স (<১৮) ও ওজন লিখুন।',
    medicinesScannerTab: 'বারকোড স্ক্যানার ও মেয়াদ',
    medicinesCompareTab: 'অ্যালোপ্যাথি / আয়ুর্বেদ / হোমিওপ্যাথি',
    elderlySubTab: 'প্রবীণদের যত্ন',
    ordersSubTab: 'অর্ডার ট্র্যাকিং ও ঘরোয়া উপায়',
    leadershipSubTab: 'নেতৃত্ব (CEO)',
    feedbackSubTab: 'মতামত',

    copyrightUdaipur: 'কপিরাইট উদয়পুর · সর্বস্বত্ব সংরক্ষিত।',
    selectLanguage: 'ভাষা বেছে নিন / Select Language',
    searchLanguage: 'শহর, রাজ্য বা ভাষা খুঁজুন...',
  },
};

export const TRANSLATIONS: Record<string, Translations> = {
  ...CORE_TRANSLATIONS,
  ...REGIONAL_TRANSLATIONS,
};

/**
 * Returns translated string object for the requested language code.
 * Every one of the 22 ALL_LANGUAGES has an explicit native dictionary in TRANSLATIONS.
 */
export function getTranslations(code: string): Translations {
  if (code && TRANSLATIONS[code]) {
    return TRANSLATIONS[code];
  }
  return TRANSLATIONS['en'];
}
