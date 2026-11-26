import { generateDoctorsForSpecialties } from './doctorGenerator';
import {
  EXTRA_ALLOPATHIC_MEDICINES,
  EXTRA_AYURVEDIC_MEDICINES,
  EXTRA_HOMEOPATHIC_MEDICINES,
} from './medicineCatalog';

export interface Specialty {
  id: string;
  name: string;
  description: string;
  core: boolean;
  iconName?: string;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  date: string;
  author: string;
}

export interface Doctor {
  id: string;
  name: string;
  qualification: string;
  specialtyId: string;
  specialtyName: string;
  experienceYears: number;
  consultationFee: number; // in INR (₹)
  nextSlot: string;
  rating: number;
  reviewCount: number;
  avatarUrl?: string;
  languages: string[];
  reviews: Review[];
}

export type MedicineType = 'Allopathic' | 'Ayurvedic' | 'Homeopathic';

export interface Medicine {
  id: string;
  genericName: string;
  brandName?: string;
  strength: string;
  manufacturer: string;
  type: MedicineType;
  usedFor: string;
  precautions: string;
  whenToSeeDoctor: string;
  barcode: string;
  expiryDate: string; // YYYY-MM-DD
  isForChildren: boolean;
  isForElderly: boolean;
  pediatricDosing?: {
    guideline: string;
    source: string;
    checkedDate: string;
    minAgeMonths?: number;
    dosePerKg?: string;
  };
  elderlyCautions?: string;
  composition?: string;
  dosageForm?: 'tablet' | 'capsule' | 'syrup' | 'drops' | 'inhaler' | 'powder' | 'ointment' | 'sachet' | 'spray' | 'softgel' | 'globules' | 'tincture';
}

export type OrderStage = 
  | 'order_placed'
  | 'confirmed'
  | 'packed'
  | 'dispatched'
  | 'out_for_delivery'
  | 'delivered';

export interface OrderStageInfo {
  stage: OrderStage;
  label: string;
  description: string;
  timestamp: string;
  nextExpectedStep: string;
}

export interface MedicineOrder {
  id: string;
  orderNumber: string;
  placedAt: string;
  items: {
    medicineName: string;
    quantity: number;
    strength: string;
    unitPrice?: number;
    lineTotal?: number;
    composition?: string;
  }[];
  currentStage: OrderStage;
  isDelayed: boolean;
  delayReason?: string;
  newEstimatedDelivery?: string;
  deliveredAt?: string;
  pharmacyName: string;
  deliveryAddress: string;
  totalAmount: number;
  recipientName?: string;
  invoiceNumber?: string;
  gstin?: string;
  subtotal?: number;
  discountAmount?: number;
  couponCode?: string;
  bankOfferLabel?: string;
  deliveryFee?: number;
  cgstAmount?: number;
  sgstAmount?: number;
  paymentMethod?: string;
}

export interface HomeRemedy {
  id: string;
  mildCondition: string;
  supportiveSuggestion: string;
  checkBeforeUse: string;
  contraindications: {
    pregnancySafe: boolean;
    minAgeYears?: number;
    allergyKeywords: string[];
    medicationInteractions: string[]; // e.g. ["blood thinners", "aspirin", "warfarin"]
  };
}

export interface UserIntake {
  age?: number;
  weight?: number; // in kg
  medicalConditions: string[];
  currentMedicines: string[];
  isPregnantOrNursing: boolean;
  knownAllergies: string[];
}

// 32 Comprehensive Medical Specialties
export const ALL_SPECIALTIES: Specialty[] = [
  { id: 'general-medicine', name: 'General Medicine / GP', description: 'Primary health care, fever, cough, diabetes & general checkups', core: true, iconName: 'Stethoscope' },
  { id: 'cardiology', name: 'Cardiology', description: 'Heart health, hypertension, cholesterol & cardiac care', core: true, iconName: 'Heart' },
  { id: 'pediatrics', name: 'Pediatrics', description: 'Infant, child and adolescent health and developmental care', core: true, iconName: 'Baby' },
  { id: 'dermatology', name: 'Dermatology', description: 'Skin disorders, allergies, acne, hair and nail treatments', core: true, iconName: 'Sparkles' },
  { id: 'gynecology', name: 'Obstetrics & Gynecology (OB/GYN)', description: "Women's reproductive health, prenatal care & wellness", core: true, iconName: 'ShieldAlert' },
  { id: 'orthopedics', name: 'Orthopedics', description: 'Bone, joint, spinal pain, fractures and mobility therapy', core: true, iconName: 'Activity' },
  { id: 'psychiatry', name: 'Psychiatry', description: 'Mental wellness, anxiety, depression and stress care', core: true, iconName: 'Brain' },
  { id: 'oncology', name: 'Oncologist', description: 'Cancer consultation, screenings and therapy guidance', core: true },
  { id: 'allergy-immunology', name: 'Allergist / Immunologist', description: 'Severe allergic reactions, food allergies & immunity', core: true },
  { id: 'geriatrics', name: 'Geriatrician', description: 'Comprehensive health and aging care for elderly adults', core: true },
  { id: 'infectious-disease', name: 'Infectious Disease Specialist', description: 'Complex bacterial, viral, fungal & tropical infections', core: true },
  { id: 'sleep-medicine', name: 'Sleep Medicine Specialist', description: 'Sleep apnea, insomnia, restless leg and sleep rhythm', core: true },
  { id: 'sports-medicine', name: 'Sports Medicine Physician', description: 'Athletic injuries, fitness conditioning & joint strain', core: true },
  { id: 'physiatry', name: 'Physiatrist', description: 'Physical medicine, rehabilitation and functional recovery', core: true },
  { id: 'neurology', name: 'Neurologist', description: 'Brain, spinal cord, nerve disorders, migraine & epilepsy', core: true },
  { id: 'endocrinology', name: 'Endocrinologist', description: 'Diabetes, thyroid disorders, hormones and metabolism', core: true },
  { id: 'gastroenterology', name: 'Gastroenterologist', description: 'Stomach, liver, digestion, acid reflux and gut health', core: true },
  { id: 'nephrology', name: 'Nephrologist', description: 'Kidney health, dialysis, renal filtration and blood pressure', core: true },
  { id: 'pulmonology', name: 'Pulmonologist', description: 'Lungs, asthma, chronic bronchitis, breathing and chest', core: true },
  { id: 'ophthalmology', name: 'Ophthalmologist', description: 'Eye exams, cataracts, vision correction and ocular health', core: true },
  { id: 'ent', name: 'ENT Specialist (Otolaryngologist)', description: 'Ear infections, sinusitis, throat disorders and hearing', core: true },
  { id: 'urology', name: 'Urologist', description: 'Urinary tract, bladder, prostate and male reproductive health', core: true },
  { id: 'rheumatology', name: 'Rheumatologist', description: 'Rheumatoid arthritis, lupus, gout and autoimmune joints', core: true },
  { id: 'ayurveda', name: 'Ayurvedic Physician (Vaidya)', description: 'Tridosha balance, Panchakarma, Rasayana herbal therapy', core: true },
  { id: 'hematology', name: 'Hematologist', description: 'Anemia, clotting disorders, thalassemia & blood diseases', core: true },
  { id: 'hepatology', name: 'Hepatologist', description: 'Jaundice, fatty liver, cirrhosis & viral hepatitis care', core: true },
  { id: 'neonatology', name: 'Neonatologist', description: 'Newborn critical care, premature infant nutrition & growth', core: true },
  { id: 'plastic-surgery', name: 'Plastic & Reconstructive Surgeon', description: 'Reconstructive trauma repair, burns & microsurgery', core: true },
  { id: 'vascular-surgery', name: 'Vascular Surgeon', description: 'Varicose veins, arterial circulation & diabetic foot care', core: true },
  { id: 'nuclear-medicine', name: 'Nuclear Medicine Specialist', description: 'PET-CT imaging, thyroid radio-iodine & diagnostic scans', core: true },
  { id: 'pain-palliative', name: 'Pain & Palliative Care Specialist', description: 'Chronic nerve pain relief & compassionate supportive care', core: true },
  { id: 'clinical-nutrition', name: 'Clinical Nutritionist & Dietitian', description: 'Medical nutrition plans for diabetes, renal, cardiac & weight', core: true },
];

export const CORE_SPECIALTIES = ALL_SPECIALTIES.filter(s => s.core);

// Curated base doctors (augmented deterministically to 50+ per specialty below)
const BASE_DOCTORS: Doctor[] = [
  // General Medicine
  {
    id: 'doc-gm-1',
    name: 'Dr. Ramesh Kulkarni',
    qualification: 'MBBS, MD (General Medicine)',
    specialtyId: 'general-medicine',
    specialtyName: 'General Medicine',
    experienceYears: 16,
    consultationFee: 350,
    nextSlot: 'Today, 2:30 PM',
    rating: 4.8,
    reviewCount: 312,
    languages: ['English', 'Hindi', 'Marathi'],
    reviews: [
      { id: 'r1', rating: 5, comment: 'Very patient listener. Explained medication clearly and avoided unnecessary tests.', date: '2026-11-04', author: 'Anita Sharma' },
      { id: 'r2', rating: 5, comment: 'Resolved my seasonal flu symptoms quickly. Affordable consultation.', date: '2026-10-28', author: 'Vikram Patel' },
      { id: 'r3', rating: 4, comment: 'Good guidance on managing routine blood sugar variations.', date: '2026-10-15', author: 'Suresh Iyer' },
    ],
  },
  {
    id: 'doc-gm-2',
    name: 'Dr. Sunita Deshmukh',
    qualification: 'MBBS, DNB (Family Medicine)',
    specialtyId: 'general-medicine',
    specialtyName: 'General Medicine',
    experienceYears: 11,
    consultationFee: 300,
    nextSlot: 'Today, 4:00 PM',
    rating: 4.7,
    reviewCount: 198,
    languages: ['English', 'Hindi'],
    reviews: [
      { id: 'r4', rating: 5, comment: 'Very reassuring and practical advice for home recovery.', date: '2026-11-02', author: 'Pooja Nair' },
      { id: 'r5', rating: 4, comment: 'Prompt video consultation on time without waiting.', date: '2026-10-22', author: 'Rahul Gupta' },
      { id: 'r6', rating: 5, comment: 'Diagnosed mild gastro infection accurately.', date: '2026-10-11', author: 'Meera Rao' },
    ],
  },

  // Cardiology
  {
    id: 'doc-card-1',
    name: 'Dr. Arvind Swaminathan',
    qualification: 'MBBS, MD, DM (Cardiology)',
    specialtyId: 'cardiology',
    specialtyName: 'Cardiology',
    experienceYears: 22,
    consultationFee: 700,
    nextSlot: 'Tomorrow, 10:30 AM',
    rating: 4.9,
    reviewCount: 485,
    languages: ['English', 'Hindi', 'Tamil'],
    reviews: [
      { id: 'r7', rating: 5, comment: 'Top-tier cardiologist. Reviewed my lipid profile and adjusted statins gently.', date: '2026-11-06', author: 'K. Narayanan' },
      { id: 'r8', rating: 5, comment: 'Very thorough check on blood pressure logs. Highly recommended.', date: '2026-10-29', author: 'Sunil Verma' },
      { id: 'r9', rating: 4.5, comment: 'Explains complex ECG terms in plain language.', date: '2026-10-14', author: 'Geeta Joshi' },
    ],
  },
  {
    id: 'doc-card-2',
    name: 'Dr. Priya Singhania',
    qualification: 'MBBS, MD, DNB (Cardiology)',
    specialtyId: 'cardiology',
    specialtyName: 'Cardiology',
    experienceYears: 14,
    consultationFee: 600,
    nextSlot: 'Today, 6:00 PM',
    rating: 4.8,
    reviewCount: 260,
    languages: ['English', 'Hindi', 'Bengali'],
    reviews: [
      { id: 'r10', rating: 5, comment: 'Compassionate and insightful regarding heart palpitation management.', date: '2026-11-01', author: 'Arun Sen' },
      { id: 'r11', rating: 5, comment: 'Clear plan for preventative cardiac fitness and diet.', date: '2026-10-20', author: 'Deepa Roy' },
      { id: 'r12', rating: 4, comment: 'Very helpful follow-up notes.', date: '2026-10-05', author: 'Mohit Agarwal' },
    ],
  },

  // Pediatrics
  {
    id: 'doc-ped-1',
    name: 'Dr. Ananya Mathur',
    qualification: 'MBBS, MD (Pediatrics), DCH',
    specialtyId: 'pediatrics',
    specialtyName: 'Pediatrics',
    experienceYears: 15,
    consultationFee: 400,
    nextSlot: 'Today, 3:15 PM',
    rating: 4.9,
    reviewCount: 420,
    languages: ['English', 'Hindi'],
    reviews: [
      { id: 'r13', rating: 5, comment: 'Amazing with anxious toddlers. Dosing calculation for paracetamol syrup was spot on.', date: '2026-11-08', author: 'Ritu Kapoor' },
      { id: 'r14', rating: 5, comment: 'Calmed our panic over baby teething fever.', date: '2026-10-25', author: 'Aditya Mehta' },
      { id: 'r15', rating: 5, comment: 'Always gives safe, verified pediatric advice.', date: '2026-10-18', author: 'Farah Khan' },
    ],
  },
  {
    id: 'doc-ped-2',
    name: 'Dr. Harish Nambiar',
    qualification: 'MBBS, DNB (Pediatrics)',
    specialtyId: 'pediatrics',
    specialtyName: 'Pediatrics',
    experienceYears: 12,
    consultationFee: 350,
    nextSlot: 'Tomorrow, 11:00 AM',
    rating: 4.7,
    reviewCount: 215,
    languages: ['English', 'Malayalam', 'Hindi'],
    reviews: [
      { id: 'r16', rating: 5, comment: 'Very patient with new mothers. Great vaccination advice.', date: '2026-11-05', author: 'Divya Menon' },
      { id: 'r17', rating: 4, comment: 'Helpful guidance on child hydration during summer heat.', date: '2026-10-24', author: 'Sanjay Pillai' },
      { id: 'r18', rating: 5, comment: 'Checked child weight and gave exact weight-based syrup measurements.', date: '2026-10-09', author: 'Shreya Shah' },
    ],
  },

  // Dermatology
  {
    id: 'doc-derm-1',
    name: 'Dr. Shalini Oberoi',
    qualification: 'MBBS, DVD, MD (Dermatology)',
    specialtyId: 'dermatology',
    specialtyName: 'Dermatology',
    experienceYears: 18,
    consultationFee: 450,
    nextSlot: 'Today, 5:30 PM',
    rating: 4.8,
    reviewCount: 340,
    languages: ['English', 'Hindi', 'Punjabi'],
    reviews: [
      { id: 'r19', rating: 5, comment: 'Identified contact dermatitis immediately from photos and prescribed mild calamine lotion.', date: '2026-11-07', author: 'Simran Sandhu' },
      { id: 'r20', rating: 4.5, comment: 'Clear skincare advice without pushing expensive cosmetic products.', date: '2026-10-27', author: 'Gaurav Jain' },
      { id: 'r21', rating: 5, comment: 'Great result for eczema flare-up.', date: '2026-10-12', author: 'Nisha Bhatt' },
    ],
  },
  {
    id: 'doc-derm-2',
    name: 'Dr. Tariq Sheikh',
    qualification: 'MBBS, MD (DVL)',
    specialtyId: 'dermatology',
    specialtyName: 'Dermatology',
    experienceYears: 9,
    consultationFee: 350,
    nextSlot: 'Tomorrow, 2:00 PM',
    rating: 4.6,
    reviewCount: 165,
    languages: ['English', 'Hindi', 'Urdu'],
    reviews: [
      { id: 'r22', rating: 5, comment: 'Helped heal chronic fungal ringworm with antifungal protocol.', date: '2026-11-03', author: 'Zubair Ansari' },
      { id: 'r23', rating: 4, comment: 'Very straightforward explanation.', date: '2026-10-21', author: 'Harish Chawla' },
      { id: 'r24', rating: 5, comment: 'Reasonable fee and very courteous.', date: '2026-10-08', author: 'Rashmi D' },
    ],
  },

  // Gynecology
  {
    id: 'doc-gyn-1',
    name: 'Dr. Vasundhara Sen',
    qualification: 'MBBS, MS (Obstetrics & Gynecology)',
    specialtyId: 'gynecology',
    specialtyName: 'Obstetrics & Gynecology',
    experienceYears: 20,
    consultationFee: 500,
    nextSlot: 'Today, 1:45 PM',
    rating: 4.9,
    reviewCount: 520,
    languages: ['English', 'Hindi', 'Bengali'],
    reviews: [
      { id: 'r25', rating: 5, comment: 'Most empathetic doctor. Guided me through first-trimester nausea safely.', date: '2026-11-09', author: 'Swati Mukherjee' },
      { id: 'r26', rating: 5, comment: 'Safe medication checks during lactation. Extremely knowledgeable.', date: '2026-10-30', author: 'Pratibha Sinha' },
      { id: 'r27', rating: 4.5, comment: 'Clear explanation of hormonal changes in PCOS.', date: '2026-10-16', author: 'Tanvi G' },
    ],
  },
  {
    id: 'doc-gyn-2',
    name: 'Dr. Kavita Reddy',
    qualification: 'MBBS, DGO, DNB (OBGYN)',
    specialtyId: 'gynecology',
    specialtyName: 'Obstetrics & Gynecology',
    experienceYears: 13,
    consultationFee: 420,
    nextSlot: 'Tomorrow, 4:30 PM',
    rating: 4.8,
    reviewCount: 290,
    languages: ['English', 'Telugu', 'Hindi'],
    reviews: [
      { id: 'r28', rating: 5, comment: 'Comfortable consultation atmosphere. Answers all questions without rush.', date: '2026-11-05', author: 'Bhavani K' },
      { id: 'r29', rating: 5, comment: 'Sound advice on iron supplements during pregnancy.', date: '2026-10-26', author: 'Padma Lakshmi' },
      { id: 'r30', rating: 4, comment: 'Friendly and very supportive.', date: '2026-10-07', author: 'Sujata M' },
    ],
  },

  // Orthopedics
  {
    id: 'doc-orth-1',
    name: 'Dr. Rajesh Bhardwaj',
    qualification: 'MBBS, MS (Orthopedics), M.Ch',
    specialtyId: 'orthopedics',
    specialtyName: 'Orthopedics',
    experienceYears: 24,
    consultationFee: 550,
    nextSlot: 'Today, 3:45 PM',
    rating: 4.8,
    reviewCount: 410,
    languages: ['English', 'Hindi'],
    reviews: [
      { id: 'r31', rating: 5, comment: 'Gave me physical therapy routines for lower back pain instead of just painkillers.', date: '2026-11-06', author: 'Manoj Kumar' },
      { id: 'r32', rating: 5, comment: 'Helped my elderly mother with knee osteo-arthritis management.', date: '2026-10-29', author: 'Amit Saxena' },
      { id: 'r33', rating: 4, comment: 'Good posture advice for desk workers.', date: '2026-10-13', author: 'Alok Tiwari' },
    ],
  },
  {
    id: 'doc-orth-2',
    name: 'Dr. Vivek Hegde',
    qualification: 'MBBS, DNB (Orthopedic Surgery)',
    specialtyId: 'orthopedics',
    specialtyName: 'Orthopedics',
    experienceYears: 10,
    consultationFee: 400,
    nextSlot: 'Tomorrow, 12:00 PM',
    rating: 4.7,
    reviewCount: 180,
    languages: ['English', 'Kannada', 'Hindi'],
    reviews: [
      { id: 'r34', rating: 5, comment: 'Quick assessment of ankle sprain. Advised RICE protocol.', date: '2026-11-02', author: 'Chethan Gowda' },
      { id: 'r35', rating: 4, comment: 'Practical ergonomic advice.', date: '2026-10-23', author: 'Sneha R' },
      { id: 'r36', rating: 5, comment: 'Accurate review of X-ray scan.', date: '2026-10-10', author: 'Vinay Rao' },
    ],
  },

  // Psychiatry
  {
    id: 'doc-psych-1',
    name: 'Dr. Neha Chhabra',
    qualification: 'MBBS, MD (Psychiatry)',
    specialtyId: 'psychiatry',
    specialtyName: 'Psychiatry',
    experienceYears: 17,
    consultationFee: 650,
    nextSlot: 'Today, 5:00 PM',
    rating: 4.9,
    reviewCount: 395,
    languages: ['English', 'Hindi'],
    reviews: [
      { id: 'r37', rating: 5, comment: 'Non-judgmental, calming demeanor. Really helped manage acute panic attacks.', date: '2026-11-07', author: 'Aakash Singhal' },
      { id: 'r38', rating: 5, comment: 'Explains neurological basis of stress and sleep hygiene very well.', date: '2026-10-31', author: 'Kritika Roy' },
      { id: 'r39', rating: 5, comment: 'Holistic approach combining therapy and minimal medicines.', date: '2026-10-17', author: 'Siddharth M' },
    ],
  },
  {
    id: 'doc-psych-2',
    name: 'Dr. Pradeep Banerjee',
    qualification: 'MBBS, DPM, MD (Psychiatry)',
    specialtyId: 'psychiatry',
    specialtyName: 'Psychiatry',
    experienceYears: 19,
    consultationFee: 600,
    nextSlot: 'Tomorrow, 3:30 PM',
    rating: 4.8,
    reviewCount: 310,
    languages: ['English', 'Bengali', 'Hindi'],
    reviews: [
      { id: 'r40', rating: 5, comment: 'Patient listener. Great guidance for elderly cognitive changes and mild depression.', date: '2026-11-04', author: 'Debasish Ghosh' },
      { id: 'r41', rating: 4.5, comment: 'Very reassuring guidance for exam anxiety.', date: '2026-10-27', author: 'Pallavi Sen' },
      { id: 'r42', rating: 5, comment: 'Ethical and empathetic clinician.', date: '2026-10-09', author: 'Anirudh Das' },
    ],
  },

  // Oncology
  {
    id: 'doc-onco-1',
    name: 'Dr. Siddharth Sengupta',
    qualification: 'MBBS, MD, DM (Medical Oncology)',
    specialtyId: 'oncology',
    specialtyName: 'Oncologist',
    experienceYears: 18,
    consultationFee: 750,
    nextSlot: 'Today, 4:30 PM',
    rating: 4.9,
    reviewCount: 380,
    languages: ['English', 'Hindi', 'Bengali'],
    reviews: [
      { id: 'r43', rating: 5, comment: 'Incredibly detailed explanation of tumor markers and treatment roadmaps.', date: '2026-11-05', author: 'R. K. Mukherjee' },
      { id: 'r44', rating: 5, comment: 'Compassionate and comforting guidance during a difficult diagnosis.', date: '2026-10-24', author: 'Suman Roy' },
    ],
  },

  // Allergy & Immunology
  {
    id: 'doc-immuno-1',
    name: 'Dr. Meenakshi Raman',
    qualification: 'MBBS, MD (Allergy & Clinical Immunology)',
    specialtyId: 'allergy-immunology',
    specialtyName: 'Allergist / Immunologist',
    experienceYears: 13,
    consultationFee: 500,
    nextSlot: 'Tomorrow, 11:30 AM',
    rating: 4.8,
    reviewCount: 225,
    languages: ['English', 'Hindi', 'Tamil'],
    reviews: [
      { id: 'r45', rating: 5, comment: 'Identified dust mite and histamine triggers accurately.', date: '2026-11-02', author: 'K. Balakrishnan' },
      { id: 'r46', rating: 5, comment: 'Great immunotherapy action plan for my seasonal wheezing.', date: '2026-10-19', author: 'Divya S' },
    ],
  },

  // Geriatrics
  {
    id: 'doc-geri-1',
    name: 'Dr. V. K. Chaturvedi',
    qualification: 'MBBS, MD (Geriatric Medicine)',
    specialtyId: 'geriatrics',
    specialtyName: 'Geriatrician',
    experienceYears: 26,
    consultationFee: 450,
    nextSlot: 'Today, 3:00 PM',
    rating: 4.9,
    reviewCount: 310,
    languages: ['English', 'Hindi', 'Sanskrit'],
    reviews: [
      { id: 'rg1', rating: 5, comment: 'Extremely gentle with elderly grandparents and simplifies polypharmacy.', date: '2026-11-05', author: 'Sonal Jain' },
    ],
  },

  // Infectious Disease
  {
    id: 'doc-inf-1',
    name: 'Dr. Ayesha Siddiqui',
    qualification: 'MBBS, MD, Fellowship in Infectious Diseases',
    specialtyId: 'infectious-disease',
    specialtyName: 'Infectious Disease Specialist',
    experienceYears: 14,
    consultationFee: 550,
    nextSlot: 'Tomorrow, 10:00 AM',
    rating: 4.8,
    reviewCount: 195,
    languages: ['English', 'Hindi', 'Urdu'],
    reviews: [
      { id: 'ri1', rating: 5, comment: 'Helped resolve post-viral fever syndrome with precise diagnostic tests.', date: '2026-11-03', author: 'Mohammad Farhan' },
    ],
  },

  // Sleep Medicine
  {
    id: 'doc-sleep-1',
    name: 'Dr. Rohit Mathur',
    qualification: 'MBBS, MD, D.Sleep Med',
    specialtyId: 'sleep-medicine',
    specialtyName: 'Sleep Medicine Specialist',
    experienceYears: 12,
    consultationFee: 500,
    nextSlot: 'Today, 6:15 PM',
    rating: 4.7,
    reviewCount: 142,
    languages: ['English', 'Hindi'],
    reviews: [
      { id: 'rs1', rating: 5, comment: 'Resolved severe insomnia with circadian reset protocol.', date: '2026-11-01', author: 'Pooja Agarwal' },
    ],
  },

  // Sports Medicine
  {
    id: 'doc-sports-1',
    name: 'Dr. Vikramaditya Rathore',
    qualification: 'MBBS, MS (Orthopedics), Dip. Sports Med',
    specialtyId: 'sports-medicine',
    specialtyName: 'Sports Medicine Physician',
    experienceYears: 15,
    consultationFee: 600,
    nextSlot: 'Tomorrow, 4:00 PM',
    rating: 4.9,
    reviewCount: 280,
    languages: ['English', 'Hindi', 'Mewari'],
    reviews: [
      { id: 'rsp1', rating: 5, comment: 'Repaired hamstring strain for marathon training. Outstanding recovery plan.', date: '2026-11-07', author: 'Digvijay Singh' },
    ],
  },

  // Physiatry
  {
    id: 'doc-pmr-1',
    name: 'Dr. Sunita Keshari',
    qualification: 'MBBS, MD (PMR - Physical Medicine & Rehab)',
    specialtyId: 'physiatry',
    specialtyName: 'Physiatrist',
    experienceYears: 17,
    consultationFee: 450,
    nextSlot: 'Today, 1:30 PM',
    rating: 4.8,
    reviewCount: 165,
    languages: ['English', 'Hindi', 'Bengali'],
    reviews: [
      { id: 'rpm1', rating: 5, comment: 'Excellent neuro-rehabilitation exercises for stroke recovery.', date: '2026-10-29', author: 'Tapas Mukherjee' },
    ],
  },

  // Neurology
  {
    id: 'doc-neuro-1',
    name: 'Dr. Anand Mohan',
    qualification: 'MBBS, MD, DM (Neurology)',
    specialtyId: 'neurology',
    specialtyName: 'Neurologist',
    experienceYears: 21,
    consultationFee: 750,
    nextSlot: 'Today, 5:45 PM',
    rating: 4.9,
    reviewCount: 420,
    languages: ['English', 'Hindi', 'Sanskrit'],
    reviews: [
      { id: 'rn1', rating: 5, comment: 'Accurate treatment for chronic migraine headaches.', date: '2026-11-08', author: 'Kavita Joshi' },
    ],
  },

  // Endocrinology
  {
    id: 'doc-endo-1',
    name: 'Dr. Reema Sen',
    qualification: 'MBBS, MD, DM (Endocrinology)',
    specialtyId: 'endocrinology',
    specialtyName: 'Endocrinologist',
    experienceYears: 16,
    consultationFee: 650,
    nextSlot: 'Tomorrow, 11:15 AM',
    rating: 4.8,
    reviewCount: 290,
    languages: ['English', 'Hindi', 'Bengali'],
    reviews: [
      { id: 're1', rating: 5, comment: 'Stabilized HbA1c levels without drastic insulin hikes.', date: '2026-11-04', author: 'Anupam Roy' },
    ],
  },

  // Gastroenterology
  {
    id: 'doc-gastro-1',
    name: 'Dr. Manoj Bhatnagar',
    qualification: 'MBBS, MD, DM (Gastroenterology)',
    specialtyId: 'gastroenterology',
    specialtyName: 'Gastroenterologist',
    experienceYears: 19,
    consultationFee: 650,
    nextSlot: 'Today, 4:15 PM',
    rating: 4.8,
    reviewCount: 345,
    languages: ['English', 'Hindi', 'Gujarati'],
    reviews: [
      { id: 'rgast1', rating: 5, comment: 'Cured severe acid reflux and dyspepsia permanently.', date: '2026-11-06', author: 'Jignesh Shah' },
    ],
  },

  // Nephrology
  {
    id: 'doc-nephro-1',
    name: 'Dr. Sanjeev Varma',
    qualification: 'MBBS, MD, DM (Nephrology)',
    specialtyId: 'nephrology',
    specialtyName: 'Nephrologist',
    experienceYears: 23,
    consultationFee: 700,
    nextSlot: 'Tomorrow, 2:30 PM',
    rating: 4.9,
    reviewCount: 380,
    languages: ['English', 'Hindi', 'Punjabi'],
    reviews: [
      { id: 'rneph1', rating: 5, comment: 'Careful monitoring of creatinine and glomerular filtration.', date: '2026-11-02', author: 'Harpreet Singh' },
    ],
  },

  // Pulmonology
  {
    id: 'doc-pulmo-1',
    name: 'Dr. Farooq Abdullah',
    qualification: 'MBBS, MD (Pulmonary Medicine), FCCP',
    specialtyId: 'pulmonology',
    specialtyName: 'Pulmonologist',
    experienceYears: 18,
    consultationFee: 550,
    nextSlot: 'Today, 2:00 PM',
    rating: 4.8,
    reviewCount: 275,
    languages: ['English', 'Hindi', 'Urdu'],
    reviews: [
      { id: 'rpul1', rating: 5, comment: 'Great inhaler technique instruction for seasonal asthma.', date: '2026-11-05', author: 'Imran Malik' },
    ],
  },

  // Ophthalmology
  {
    id: 'doc-opht-1',
    name: 'Dr. Shruti Goyal',
    qualification: 'MBBS, MS (Ophthalmology)',
    specialtyId: 'ophthalmology',
    specialtyName: 'Ophthalmologist',
    experienceYears: 14,
    consultationFee: 400,
    nextSlot: 'Today, 3:30 PM',
    rating: 4.9,
    reviewCount: 310,
    languages: ['English', 'Hindi', 'Marwari'],
    reviews: [
      { id: 'rop1', rating: 5, comment: 'Treated dry eye strain and screened for intraocular glaucoma.', date: '2026-11-06', author: 'Radha Maheshwari' },
    ],
  },

  // ENT
  {
    id: 'doc-ent-1',
    name: 'Dr. Deepak Chopra',
    qualification: 'MBBS, MS (ENT / Otolaryngology)',
    specialtyId: 'ent',
    specialtyName: 'ENT Specialist',
    experienceYears: 15,
    consultationFee: 450,
    nextSlot: 'Tomorrow, 12:30 PM',
    rating: 4.7,
    reviewCount: 260,
    languages: ['English', 'Hindi', 'Punjabi'],
    reviews: [
      { id: 'rent1', rating: 5, comment: 'Cured severe allergic sinusitis without surgery.', date: '2026-11-01', author: 'Gurmeet Kaur' },
    ],
  },

  // Urology
  {
    id: 'doc-uro-1',
    name: 'Dr. Pradeep Singhania',
    qualification: 'MBBS, MS, M.Ch (Urology)',
    specialtyId: 'urology',
    specialtyName: 'Urologist',
    experienceYears: 20,
    consultationFee: 650,
    nextSlot: 'Today, 6:30 PM',
    rating: 4.8,
    reviewCount: 315,
    languages: ['English', 'Hindi'],
    reviews: [
      { id: 'ruro1', rating: 5, comment: 'Effective management for kidney stone and urinary tract infection.', date: '2026-11-07', author: 'Kailash Meena' },
    ],
  },

  // Rheumatology
  {
    id: 'doc-rheum-1',
    name: 'Dr. Nalini Soni',
    qualification: 'MBBS, MD, DM (Clinical Immunology & Rheumatology)',
    specialtyId: 'rheumatology',
    specialtyName: 'Rheumatologist',
    experienceYears: 16,
    consultationFee: 650,
    nextSlot: 'Tomorrow, 3:15 PM',
    rating: 4.9,
    reviewCount: 270,
    languages: ['English', 'Hindi', 'Gujarati'],
    reviews: [
      { id: 'rrheum1', rating: 5, comment: 'Remarkable relief in rheumatoid joint stiffness and morning swelling.', date: '2026-11-04', author: 'Bhavna Parekh' },
    ],
  },

  // Ayurveda
  {
    id: 'doc-ayu-1',
    name: 'Vaidya Harish Chandra Sharma',
    qualification: 'BAMS, MD (Ayurveda - Kayachikitsa)',
    specialtyId: 'ayurveda',
    specialtyName: 'Ayurvedic Physician (Vaidya)',
    experienceYears: 25,
    consultationFee: 350,
    nextSlot: 'Today, 11:00 AM',
    rating: 4.9,
    reviewCount: 450,
    languages: ['English', 'Hindi', 'Sanskrit', 'Mewari'],
    reviews: [
      { id: 'rayu1', rating: 5, comment: 'Profound pulse diagnosis (Nadi Pariksha) and authentic herbal formulation.', date: '2026-11-08', author: 'Govind Sharma' },
    ],
  },

  // Additional Neurology Specialists
  {
    id: 'doc-neuro-2',
    name: 'Dr. Meenakshi Sundaram',
    qualification: 'MBBS, MD, DM (Neurology), DNB',
    specialtyId: 'neurology',
    specialtyName: 'Neurologist',
    experienceYears: 17,
    consultationFee: 700,
    nextSlot: 'Tomorrow, 3:00 PM',
    rating: 4.8,
    reviewCount: 310,
    languages: ['English', 'Hindi', 'Tamil'],
    reviews: [
      { id: 'rn2', rating: 5, comment: 'Exceptional diagnosis for peripheral neuropathy and nerve conduction test.', date: '2026-11-06', author: 'S. Raman' },
    ],
  },
  {
    id: 'doc-neuro-3',
    name: 'Dr. Rajeshwar Prasad',
    qualification: 'MBBS, MD (Medicine), DM (Neurology)',
    specialtyId: 'neurology',
    specialtyName: 'Neurologist',
    experienceYears: 24,
    consultationFee: 800,
    nextSlot: 'Today, 7:15 PM',
    rating: 4.9,
    reviewCount: 460,
    languages: ['English', 'Hindi', 'Sanskrit'],
    reviews: [
      { id: 'rn3', rating: 5, comment: 'Solved chronic tension headache with minimal medications and lifestyle guidance.', date: '2026-11-04', author: 'Mahesh Vyas' },
    ],
  },

  // Additional Gynecology Specialists
  {
    id: 'doc-gyn-3',
    name: 'Dr. Farhana Qureshi',
    qualification: 'MBBS, MS (Obstetrics & Gynecology), FICOG',
    specialtyId: 'gynecology',
    specialtyName: 'Obstetrics & Gynecology',
    experienceYears: 16,
    consultationFee: 450,
    nextSlot: 'Today, 5:15 PM',
    rating: 4.9,
    reviewCount: 380,
    languages: ['English', 'Hindi', 'Urdu'],
    reviews: [
      { id: 'rg3', rating: 5, comment: 'Compassionate prenatal care and clear guidance for gestational wellness.', date: '2026-11-07', author: 'Nasreen Bano' },
    ],
  },

  // Additional Oncology Specialists
  {
    id: 'doc-onco-2',
    name: 'Dr. Tanvi Kashyap',
    qualification: 'MBBS, MD, DNB (Medical Oncology)',
    specialtyId: 'oncology',
    specialtyName: 'Oncologist',
    experienceYears: 14,
    consultationFee: 700,
    nextSlot: 'Tomorrow, 11:45 AM',
    rating: 4.8,
    reviewCount: 240,
    languages: ['English', 'Hindi', 'Punjabi'],
    reviews: [
      { id: 'ro2', rating: 5, comment: 'Very reassuring consultation for screening markers and preventative care.', date: '2026-11-02', author: 'Kamaljeet Singh' },
    ],
  },

  // Additional Cardiology Specialists
  {
    id: 'doc-card-3',
    name: 'Dr. Harish Vyas',
    qualification: 'MBBS, MD, DM (Cardiology)',
    specialtyId: 'cardiology',
    specialtyName: 'Cardiology',
    experienceYears: 20,
    consultationFee: 650,
    nextSlot: 'Today, 4:45 PM',
    rating: 4.9,
    reviewCount: 390,
    languages: ['English', 'Hindi', 'Gujarati'],
    reviews: [
      { id: 'rc3', rating: 5, comment: 'Very methodical review of 2D Echo and lipid profile.', date: '2026-11-05', author: 'Chirag Shah' },
    ],
  },

  // Additional Pediatrics Specialists
  {
    id: 'doc-ped-3',
    name: 'Dr. Sabiha Khatoon',
    qualification: 'MBBS, MD (Pediatrics), Fellowship in Neonatology',
    specialtyId: 'pediatrics',
    specialtyName: 'Pediatrics',
    experienceYears: 11,
    consultationFee: 350,
    nextSlot: 'Tomorrow, 10:15 AM',
    rating: 4.8,
    reviewCount: 220,
    languages: ['English', 'Hindi', 'Urdu'],
    reviews: [
      { id: 'rp3', rating: 5, comment: 'Very gentle with my 8-month-old infant. Accurate syrup dosing instructions.', date: '2026-11-08', author: 'Zeenat Khan' },
    ],
  },

  // Additional Orthopedics Specialists
  {
    id: 'doc-orth-3',
    name: 'Dr. Jagdish Meena',
    qualification: 'MBBS, MS (Orthopedics), Joint Replacement Fellow',
    specialtyId: 'orthopedics',
    specialtyName: 'Orthopedics',
    experienceYears: 18,
    consultationFee: 500,
    nextSlot: 'Today, 2:45 PM',
    rating: 4.7,
    reviewCount: 310,
    languages: ['English', 'Hindi', 'Mewari'],
    reviews: [
      { id: 'rorth3', rating: 5, comment: 'Excellent diagnosis of meniscus knee injury and practical recovery regimen.', date: '2026-11-01', author: 'Bhanwar Lal' },
    ],
  },

  // Additional Endocrinology Specialists
  {
    id: 'doc-endo-2',
    name: 'Dr. Shweta Agnihotri',
    qualification: 'MBBS, MD, DM (Endocrinology)',
    specialtyId: 'endocrinology',
    specialtyName: 'Endocrinologist',
    experienceYears: 15,
    consultationFee: 600,
    nextSlot: 'Today, 6:00 PM',
    rating: 4.8,
    reviewCount: 260,
    languages: ['English', 'Hindi'],
    reviews: [
      { id: 're2', rating: 5, comment: 'Managed thyroid imbalance during post-partum smoothly.', date: '2026-11-03', author: 'Richa Tiwari' },
    ],
  },

  // Additional Ophthalmology Specialists
  {
    id: 'doc-opht-2',
    name: 'Dr. Alok Ranjan',
    qualification: 'MBBS, MS (Ophthalmology), Cornea Fellow',
    specialtyId: 'ophthalmology',
    specialtyName: 'Ophthalmologist',
    experienceYears: 19,
    consultationFee: 450,
    nextSlot: 'Tomorrow, 1:15 PM',
    rating: 4.9,
    reviewCount: 340,
    languages: ['English', 'Hindi', 'Bhojpuri'],
    reviews: [
      { id: 'rop2', rating: 5, comment: 'Accurate eye pressure check and screen-fatigue eye drops.', date: '2026-11-06', author: 'Abhishek Pandey' },
    ],
  },
];

// 1,600+ Indian doctors across all 32 specialties (at least 50 per specialty)
export const SAMPLE_DOCTORS: Doctor[] = generateDoctorsForSpecialties(BASE_DOCTORS, ALL_SPECIALTIES, 50);

// 12 Sample Medicines (Generic names only, fictional manufacturers, across Allopathic, Ayurvedic, Homeopathic)
export const SAMPLE_MEDICINES: Medicine[] = [
  // 1. Paracetamol (Allopathic) - Expiring soon (e.g. ~45 days from current date)
  {
    id: 'med-para-500',
    genericName: 'Paracetamol',
    brandName: 'Generic ParaCura',
    strength: '500 mg Tablet',
    manufacturer: 'Arogya Formulation Labs (Fictional)',
    type: 'Allopathic',
    usedFor: 'Relief of mild to moderate pain (headache, body ache, toothache) and reduction of fever.',
    precautions: 'Do not exceed 4000 mg in 24 hours. Avoid alcohol. Use caution in liver disease.',
    whenToSeeDoctor: 'If fever persists past 3 days or pain does not improve after 5 days, or rash/nausea develops.',
    barcode: '8901234567890',
    expiryDate: '2026-12-25', // Expiring in ~44 days (amber warning)
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: '10–15 mg/kg per dose every 4–6 hours as needed (maximum 4 doses in 24 hours). Check pediatric drops/syrup strength carefully.',
      source: 'Indian Academy of Pediatrics (IAP) Drug Formulary 2026',
      checkedDate: '2026-08-15',
      dosePerKg: '10-15 mg/kg',
    },
    elderlyCautions: 'Safe at standard doses, but avoid combining with multiple cold syrups containing hidden paracetamol. Monitor liver function if taken regularly.',
  },

  // 2. Amoxicillin (Allopathic) - Valid long term (>90 days)
  {
    id: 'med-amox-500',
    genericName: 'Amoxicillin',
    brandName: 'Generic AmoxiHeal',
    strength: '500 mg Capsule',
    manufacturer: 'Bharat BioPharma Ltd (Fictional)',
    type: 'Allopathic',
    usedFor: 'Bacterial infections of the respiratory tract, ear, nose, throat, and skin. Prescribed antibiotic.',
    precautions: 'Must complete the entire prescribed course even if symptoms resolve. Not for viral infections.',
    whenToSeeDoctor: 'Seek emergency care immediately if facial swelling, difficulty breathing, or severe watery diarrhea occurs.',
    barcode: '8909876543210',
    expiryDate: '2027-08-30', // Valid > 90 days (green)
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: '25–45 mg/kg/day divided in 2 or 3 doses. Prescription required from a qualified pediatrician.',
      source: 'National List of Essential Medicines (NLEM) Pediatric Reference',
      checkedDate: '2026-09-01',
      dosePerKg: '25-45 mg/kg/day',
    },
    elderlyCautions: 'Requires dose adjustment if renal clearance (kidney function) is impaired. Drink plenty of water.',
  },

  // 3. Ibuprofen (Allopathic) - Expired! (e.g. 2026-09-10)
  {
    id: 'med-ibu-400',
    genericName: 'Ibuprofen',
    brandName: 'Generic InflaRelief',
    strength: '400 mg Tablet',
    manufacturer: 'Janata Medico Corp (Fictional)',
    type: 'Allopathic',
    usedFor: 'Relief of inflammatory pain, joint stiffness, sprains, and fever.',
    precautions: 'Take strictly with or after meals. Can irritate stomach lining. Avoid if you have active gastric ulcers or kidney disease.',
    whenToSeeDoctor: 'Stop use and see doctor if stomach pain, black stools, vomiting, or swelling in legs occurs.',
    barcode: '8902468101214',
    expiryDate: '2026-09-10', // Expired! (red warning)
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'High risk caution: NSAIDs frequently cause gastric bleeding and fluid retention in older adults. Avoid combining with blood thinners or ACE inhibitors.',
  },

  // 4. Oral Rehydration Salts (ORS) (Allopathic) - Valid long term
  {
    id: 'med-ors-w',
    genericName: 'Oral Rehydration Salts (WHO Formula)',
    brandName: 'Generic JeevanJal ORS',
    strength: '21.8 g Sachet (Make in 1 Litre boiled & cooled water)',
    manufacturer: 'Swasthya Healthcare Pvt (Fictional)',
    type: 'Allopathic',
    usedFor: 'Prevention and treatment of dehydration caused by acute diarrhea, gastroenteritis, vomiting, or heat exhaustion.',
    precautions: 'Dissolve entire packet in exactly 1 litre of clean drinking water. Discard unused mixed solution after 24 hours. Do not boil prepared solution.',
    whenToSeeDoctor: 'If patient is unable to drink, becomes drowsy, has sunken eyes, or diarrhea continues over 24 hours.',
    barcode: '8903691215182',
    expiryDate: '2027-11-20', // Valid > 90 days (green)
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Give small frequent sips (50–100 ml after each loose stool for infants; 100–200 ml for older children).',
      source: 'WHO/UNICEF Diarrhea Clinical Guidelines',
      checkedDate: '2026-07-20',
    },
    elderlyCautions: 'Excellent for restoring electrolytes; monitor salt balance if diagnosed with congestive heart failure.',
  },

  // 5. Cetirizine (Allopathic) - Valid long term
  {
    id: 'med-cet-10',
    genericName: 'Cetirizine Hydrochloride',
    brandName: 'Generic AlerFree',
    strength: '10 mg Tablet',
    manufacturer: 'Himalayan Pharma Innovations (Fictional)',
    type: 'Allopathic',
    usedFor: 'Allergic rhinitis, hay fever, sneezing, runny nose, itchy watery eyes, and hives.',
    precautions: 'May cause drowsiness in some individuals. Avoid driving, operating machinery, or consuming alcohol.',
    whenToSeeDoctor: 'If allergic reaction involves tight chest, lip/throat swelling, or dizziness.',
    barcode: '8905551234567',
    expiryDate: '2027-05-15', // Valid > 90 days (green)
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Syrup form 2.5 mg once daily for children 2–5 years; 5–10 mg for children 6+ years. Consult doctor.',
      source: 'CDSCO Approved Pediatric Product Monograph',
      checkedDate: '2026-06-10',
    },
    elderlyCautions: 'Higher risk of sedation or dry mouth. Consider starting at 5 mg dose at bedtime.',
  },

  // 6. Metformin (Allopathic) - Expiring soon (e.g. ~60 days)
  {
    id: 'med-met-500',
    genericName: 'Metformin Hydrochloride',
    brandName: 'Generic GlycoCtrl',
    strength: '500 mg Extended Release',
    manufacturer: 'Vedic Pharma Labs (Fictional)',
    type: 'Allopathic',
    usedFor: 'Management of type 2 diabetes mellitus to improve glycemic control.',
    precautions: 'Take with evening meal to minimize stomach upset. Do not skip meals or drink heavy alcohol.',
    whenToSeeDoctor: 'Report severe fatigue, unexplained muscle pain, or difficulty breathing (rare lactic acidosis signs).',
    barcode: '8907779876543',
    expiryDate: '2027-01-10', // Expiring in ~60 days (amber warning)
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Requires regular serum creatinine and eGFR monitoring as kidney clearance decreases with age.',
  },

  // 7. Amlodipine (Allopathic) - Valid long term
  {
    id: 'med-aml-5',
    genericName: 'Amlodipine Besylate',
    brandName: 'Generic CardiaPress',
    strength: '5 mg Tablet',
    manufacturer: 'Arogya Formulation Labs (Fictional)',
    type: 'Allopathic',
    usedFor: 'Treatment of hypertension (high blood pressure) and prevention of angina pectoris.',
    precautions: 'Do not stop abruptly without doctor approval. May cause ankle swelling (edema) or mild dizziness.',
    whenToSeeDoctor: 'If severe dizziness, chest pain, or noticeable shortness of breath occurs.',
    barcode: '8908881112223',
    expiryDate: '2027-10-05',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Start at lower dose (2.5 mg) in elderly patients susceptible to postural hypotension (dizziness when standing).',
  },

  // 8. Ashwagandha Churna (Ayurvedic) - Valid
  {
    id: 'med-ayur-ashwa',
    genericName: 'Ashwagandha (Withania somnifera) Churna',
    brandName: 'AyurShanti Rasayana',
    strength: '100 g Pure Herb Powder',
    manufacturer: 'Charaka Ayurvedic Bhavan (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Traditional Ayurvedic support for stress adaptation (Rasayana), general vitality, and restful sleep.',
    precautions: 'Evidence for many uses is limited; this supportive preparation does not replace prescribed medicines. May lower blood sugar and blood pressure.',
    whenToSeeDoctor: 'If chronic fatigue, severe anxiety, or endocrine imbalances do not improve or worsen.',
    barcode: '8904443332221',
    expiryDate: '2027-04-12',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Caution: Can potentiate sedative medications and may interact with thyroid and antihypertensive medications.',
  },

  // 9. Triphala Churna (Ayurvedic) - Expired
  {
    id: 'med-ayur-tri',
    genericName: 'Triphala (Haritaki, Bibhitaki, Amalaki) Churna',
    brandName: 'AyurPachan Churna',
    strength: '100 g Powder',
    manufacturer: 'Sushruta Herbal Works (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Traditional digestive balance, mild bowel regularity, and gut cleansing.',
    precautions: 'Evidence for clinical treatment is limited and does not replace medical therapies. Avoid during active acute diarrhea.',
    whenToSeeDoctor: 'If constipation lasts more than 7 days, or severe abdominal cramping/vomiting occurs.',
    barcode: '8901112223334',
    expiryDate: '2026-10-01', // Expired (red)
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Can cause dehydration or loose stools in frail seniors if taken in excessive quantities.',
  },

  // 10. Sitopaladi Churna (Ayurvedic) - Valid
  {
    id: 'med-ayur-sito',
    genericName: 'Sitopaladi Churna',
    brandName: 'AyurKanth Soothe',
    strength: '60 g Powder with Mishri',
    manufacturer: 'Charaka Ayurvedic Bhavan (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Traditional Ayurvedic formulation used for soothing throat irritation, dry cough, and cold symptoms.',
    precautions: 'Contains sugar/mishri; diabetic patients must check sugar intake. Supportive herbal preparation only.',
    whenToSeeDoctor: 'If cough produces blood, lasts more than 2 weeks, or is accompanied by high fever or shortness of breath.',
    barcode: '8906667778889',
    expiryDate: '2027-06-30',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Supportive traditional use: 500 mg with warm water or honey for children above 1 year. Not for infants under 1 year.',
      source: 'Ayurvedic Pharmacopoeia of India (API) Reference Monograph',
      checkedDate: '2026-05-18',
    },
    elderlyCautions: 'Monitor blood sugar if taken with honey or if diabetic.',
  },

  // 11. Arnica Montana 30C (Homeopathic) - Valid
  {
    id: 'med-hom-arni',
    genericName: 'Arnica Montana 30C',
    brandName: 'Hahnemann Pure Globules',
    strength: '30C Dilution Globules',
    manufacturer: 'Similia Homeo Remedies (Fictional)',
    type: 'Homeopathic',
    usedFor: 'Homeopathic remedy traditionally cited for muscle soreness, bruising after mild blunt trauma, and post-exertion fatigue.',
    precautions: 'Homeopathic preparations have limited verified clinical trial evidence and do not replace conventional medical treatment or fracture care.',
    whenToSeeDoctor: 'If bone fracture, severe swelling, head injury, or internal bleeding is suspected, seek immediate emergency care.',
    barcode: '8909990001112',
    expiryDate: '2028-01-15',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Check with homeopath; dissolve globules under tongue. Does not replace emergency pediatric triage.',
      source: 'Homoeopathic Pharmacopoeia of India (HPI)',
      checkedDate: '2026-04-10',
    },
    elderlyCautions: 'Do not use as a substitute for stroke, fall trauma, or fracture management.',
  },

  // 12. Nux Vomica 30C (Homeopathic) - Expiring soon
  {
    id: 'med-hom-nux',
    genericName: 'Nux Vomica 30C',
    brandName: 'Similia Digest Globules',
    strength: '30C Liquid/Globules',
    manufacturer: 'Similia Homeo Remedies (Fictional)',
    type: 'Homeopathic',
    usedFor: 'Homeopathic symptom relief cited for indigestion, bloating, and headache following dietary overindulgence.',
    precautions: 'Homeopathic remedy with limited clinical evidence. Must not be relied on for treating ulcers, appendicitis, or chronic gastrointestinal disorders.',
    whenToSeeDoctor: 'If abdominal pain is severe, radiating to back, or accompanied by vomiting blood or high fever.',
    barcode: '8901239874560',
    expiryDate: '2026-12-18', // ~37 days left (amber)
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Elderly individuals with chronic digestive distress should be evaluated by a gastroenterologist.',
  },

  // 13–41: Expanded Essential Allopathic Catalog (32 Allopathic total)
  {
    id: 'med-azi-500',
    genericName: 'Azithromycin',
    brandName: 'Generic AzithroCure',
    strength: '500 mg Tablet',
    manufacturer: 'Bharat BioPharma Ltd (Fictional)',
    type: 'Allopathic',
    usedFor: 'Prescribed macrolide antibiotic for bacterial throat, sinus, ear, and community chest infections.',
    precautions: 'Complete the prescribed duration (commonly 3 or 5 days). Avoid taking together with aluminum/magnesium antacids.',
    whenToSeeDoctor: 'Seek urgent care if palpitations, severe diarrhea, or allergic skin hives appear.',
    barcode: '8901456000131',
    expiryDate: '2027-09-20',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: '10 mg/kg once daily oral suspension per pediatrician prescription.',
      source: 'IAP Pediatric Infectious Disease Formulary 2026',
      checkedDate: '2026-08-18',
      dosePerKg: '10 mg/kg',
    },
    elderlyCautions: 'Check cardiac QT-prolongation risk if taking rhythm medications.',
  },
  {
    id: 'med-pant-40',
    genericName: 'Pantoprazole Sodium',
    brandName: 'Generic AcidiGuard',
    strength: '40 mg Gastro-Resistant Tablet',
    manufacturer: 'Swasthya Healthcare Pvt (Fictional)',
    type: 'Allopathic',
    usedFor: 'Reduces excess stomach acid in GERD, heartburn, gastritis, and peptic ulcer healing.',
    precautions: 'Take on an empty stomach 30–45 minutes before morning breakfast. Long-term unsupervised use may lower magnesium or B12.',
    whenToSeeDoctor: 'If difficulty swallowing, unexplained weight loss, or persistent heartburn lasts > 14 days.',
    barcode: '8901456000148',
    expiryDate: '2028-02-10',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Avoid unnecessary prolonged therapy beyond 8 weeks without bone/B12 review.',
  },
  {
    id: 'med-omep-20',
    genericName: 'Omeprazole',
    brandName: 'Generic GastroCalm',
    strength: '20 mg Capsule',
    manufacturer: 'Arogya Formulation Labs (Fictional)',
    type: 'Allopathic',
    usedFor: 'Short-term management of acid reflux, indigestion, and ulcer prophylaxis.',
    precautions: 'Swallow capsule whole before meals. Can interact with clopidogrel.',
    whenToSeeDoctor: 'If vomiting blood, passing black tarry stools, or severe upper abdominal pain occurs.',
    barcode: '8901456000155',
    expiryDate: '2027-11-30',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Prefer pantoprazole if patient takes blood thinners like clopidogrel.',
  },
  {
    id: 'med-ondan-4',
    genericName: 'Ondansetron',
    brandName: 'Generic VomStop MD',
    strength: '4 mg Mouth Dissolving Tablet',
    manufacturer: 'Janata Medico Corp (Fictional)',
    type: 'Allopathic',
    usedFor: 'Control of acute nausea and vomiting related to gastroenteritis or motion sickness.',
    precautions: 'Do not exceed 3 doses in 24 hours without medical advice. May cause mild constipation or headache.',
    whenToSeeDoctor: 'If vomiting persists past 24 hours, signs of dehydration occur, or abdominal pain worsens.',
    barcode: '8901456000162',
    expiryDate: '2027-07-15',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: '0.15 mg/kg single oral dose when dehydration prevention is needed under physician guidance.',
      source: 'IAP Acute Gastroenteritis Guideline',
      checkedDate: '2026-07-11',
      dosePerKg: '0.15 mg/kg',
    },
    elderlyCautions: 'Use caution in congenital long-QT syndrome or electrolyte imbalance.',
  },
  {
    id: 'med-domp-10',
    genericName: 'Domperidone',
    brandName: 'Generic MotiEase',
    strength: '10 mg Tablet',
    manufacturer: 'Vedic Pharma Labs (Fictional)',
    type: 'Allopathic',
    usedFor: 'Relief of post-meal bloating, nausea, and sluggish upper gastric emptying.',
    precautions: 'Take 15–30 minutes before meals for the shortest effective duration.',
    whenToSeeDoctor: 'Seek immediate evaluation if irregular heartbeat or fainting occurs.',
    barcode: '8901456000179',
    expiryDate: '2027-03-22',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Avoid exceeding 30 mg/day in adults above 60 due to cardiac arrhythmia risk.',
  },
  {
    id: 'med-levocet-5',
    genericName: 'Levocetirizine',
    brandName: 'Generic DayClear',
    strength: '5 mg Tablet',
    manufacturer: 'Himalayan Pharma Innovations (Fictional)',
    type: 'Allopathic',
    usedFor: '24-hour non-sedating relief from allergic rhinitis, hives, and dust allergies.',
    precautions: 'Lower sedation than older antihistamines, though evening dosing is ideal if mild drowsiness occurs.',
    whenToSeeDoctor: 'If wheezing, throat tightness, or generalized rash fails to respond.',
    barcode: '8901456000186',
    expiryDate: '2028-04-12',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Syrup 1.25 mg once evening (2–5 yrs); 2.5–5 mg once daily (6+ yrs).',
      source: 'CDSCO Pediatric Allergy Reference',
      checkedDate: '2026-06-14',
    },
    elderlyCautions: 'Reduce dose in moderate-to-severe renal impairment.',
  },
  {
    id: 'med-mont-10',
    genericName: 'Montelukast Sodium',
    brandName: 'Generic AirEase',
    strength: '10 mg Film-Coated Tablet',
    manufacturer: 'Himalayan Pharma Innovations (Fictional)',
    type: 'Allopathic',
    usedFor: 'Preventive control of allergic rhinitis and mild persistent bronchial asthma.',
    precautions: 'Not a rescue inhaler for sudden asthma attacks. Take in the evening. Monitor mood or sleep changes.',
    whenToSeeDoctor: 'Seek emergency care during acute wheezing or shortness of breath.',
    barcode: '8901456000193',
    expiryDate: '2027-10-18',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: '4 mg chewable (2–5 yrs) or 5 mg chewable (6–14 yrs) once at bedtime per doctor.',
      source: 'NLEM Respiratory Formulary',
      checkedDate: '2026-08-05',
    },
    elderlyCautions: 'Report agitation, vivid dreams, or insomnia promptly.',
  },
  {
    id: 'med-salb-inh',
    genericName: 'Salbutamol (Albuterol) Inhaler',
    brandName: 'Generic BreathFast HFA',
    strength: '100 mcg/actuation MDI',
    manufacturer: 'Bharat BioPharma Ltd (Fictional)',
    type: 'Allopathic',
    usedFor: 'Fast-acting bronchodilator rescue inhaler for acute asthma wheezing and bronchospasm.',
    precautions: 'Shake well before inhaling; use with a spacer if possible. May cause temporary mild hand tremor or faster pulse.',
    whenToSeeDoctor: 'Call 112/108 immediately if rescue puffs fail to relieve breathlessness within 10 minutes.',
    barcode: '8901456000209',
    expiryDate: '2027-08-09',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Always administer via pediatric metered-dose spacer + mask per asthma action plan.',
      source: 'GINA / IAP Asthma Guidelines 2026',
      checkedDate: '2026-09-02',
    },
    elderlyCautions: 'Monitor heart rate in patients with ischemic heart disease or arrhythmias.',
  },
  {
    id: 'med-ator-10',
    genericName: 'Atorvastatin',
    brandName: 'Generic LipidNorm',
    strength: '10 mg Tablet',
    manufacturer: 'Arogya Formulation Labs (Fictional)',
    type: 'Allopathic',
    usedFor: 'Lowers LDL cholesterol and triglycerides to reduce heart attack and stroke risk.',
    precautions: 'Usually taken once daily at night. Avoid large quantities of grapefruit juice.',
    whenToSeeDoctor: 'Report unexplained muscle tenderness, weakness, or dark urine.',
    barcode: '8901456000216',
    expiryDate: '2028-01-25',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Beneficial for cardiovascular protection; periodic liver enzyme & CK checks advised.',
  },
  {
    id: 'med-telmi-40',
    genericName: 'Telmisartan',
    brandName: 'Generic BPShield',
    strength: '40 mg Tablet',
    manufacturer: 'CardioVeda Lifesciences (Fictional)',
    type: 'Allopathic',
    usedFor: 'Angiotensin II receptor blocker (ARB) for high blood pressure and cardiovascular risk reduction.',
    precautions: 'Strictly contraindicated in pregnancy. Do not combine with potassium supplements unless prescribed.',
    whenToSeeDoctor: 'If dizziness upon standing, ankle swelling, or persistently elevated BP > 160/100 occurs.',
    barcode: '8901456000223',
    expiryDate: '2027-12-01',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Monitor serum potassium and kidney creatinine periodically.',
  },
  {
    id: 'med-glim-1',
    genericName: 'Glimepiride',
    brandName: 'Generic SugarBalance',
    strength: '1 mg Tablet',
    manufacturer: 'Vedic Pharma Labs (Fictional)',
    type: 'Allopathic',
    usedFor: 'Sulfonylurea oral medication for type 2 diabetes mellitus.',
    precautions: 'Take immediately before breakfast or first main meal. Skipping meals can trigger low blood sugar (hypoglycemia).',
    whenToSeeDoctor: 'Carry glucose/sugar tablets; seek urgent help if shaking, cold sweats, or confusion occurs.',
    barcode: '8901456000230',
    expiryDate: '2027-06-14',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Higher risk of delayed hypoglycemia in seniors with irregular appetite.',
  },
  {
    id: 'med-levo-50',
    genericName: 'Levothyroxine Sodium',
    brandName: 'Generic ThyroPure',
    strength: '50 mcg Tablet',
    manufacturer: 'Swasthya Healthcare Pvt (Fictional)',
    type: 'Allopathic',
    usedFor: 'Thyroid hormone replacement for hypothyroidism (underactive thyroid).',
    precautions: 'Take strictly on an empty stomach with plain water 30–60 minutes before tea, coffee, calcium, or iron tablets.',
    whenToSeeDoctor: 'If racing heartbeat, anxiety, or chest discomfort suggests over-replacement.',
    barcode: '8901456000247',
    expiryDate: '2027-09-30',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Congenital/pediatric hypothyroidism requires specialist endocrinologist weight-titrated dosing.',
      source: 'Indian Society for Pediatric Endocrinology',
      checkedDate: '2026-07-04',
    },
    elderlyCautions: 'Initiate gently at 12.5–25 mcg in seniors or cardiac patients.',
  },
  {
    id: 'med-vitd3-60k',
    genericName: 'Cholecalciferol (Vitamin D3)',
    brandName: 'Generic SunDrop D3',
    strength: '60,000 IU Softgel / Granules',
    manufacturer: 'NutriBharat Pharma (Fictional)',
    type: 'Allopathic',
    usedFor: 'Correction of Vitamin D deficiency, bone mineralization, and calcium absorption.',
    precautions: 'Usually taken once weekly for 6–8 weeks with a fatty meal/milk—never take daily 60,000 IU doses to avoid toxicity.',
    whenToSeeDoctor: 'If persistent bone pain, excessive thirst, or kidney stone history is present.',
    barcode: '8901456000254',
    expiryDate: '2028-03-19',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Infants typically receive 400 IU/day drops; avoid high-dose sachets without lab confirmation.',
      source: 'IAP Micronutrient Guideline',
      checkedDate: '2026-06-19',
    },
    elderlyCautions: 'Supports fall and fracture prevention when paired with adequate dietary calcium.',
  },
  {
    id: 'med-cal-500',
    genericName: 'Calcium Carbonate + Vitamin D3',
    brandName: 'Generic OsteoStrong',
    strength: '500 mg Elemental Calcium + 250 IU',
    manufacturer: 'NutriBharat Pharma (Fictional)',
    type: 'Allopathic',
    usedFor: 'Bone density support in osteoporosis, pregnancy, lactation, and elderly nutrition.',
    precautions: 'Take after meals for best absorption. Separate by at least 2 hours from iron or thyroid tablets.',
    whenToSeeDoctor: 'If history of calcium kidney stones or elevated blood calcium.',
    barcode: '8901456000261',
    expiryDate: '2028-05-11',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Drink plenty of water to minimize mild constipation.',
  },
  {
    id: 'med-iron-fol',
    genericName: 'Ferrous Ascorbate + Folic Acid',
    brandName: 'Generic HemoRise',
    strength: '100 mg Elemental Iron + 1.5 mg Folic Acid',
    manufacturer: 'NutriBharat Pharma (Fictional)',
    type: 'Allopathic',
    usedFor: 'Treatment and prevention of iron-deficiency anemia and maternal nutritional support.',
    precautions: 'Avoid taking with tea, coffee, or milk (tannins/calcium block absorption). Dark-colored stools are normal and harmless.',
    whenToSeeDoctor: 'If severe fatigue, shortness of breath on exertion, or black tarry stools with stomach pain occur.',
    barcode: '8901456000278',
    expiryDate: '2027-11-12',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Prophylactic/therapeutic pediatric iron syrup dosed per weight under hemoglobin screening.',
      source: 'Anemia Mukt Bharat Clinical Manual',
      checkedDate: '2026-08-01',
    },
    elderlyCautions: 'Evaluate unexplained anemia in older adults for GI blood loss before chronic supplementation.',
  },
  {
    id: 'med-bcomp-zinc',
    genericName: 'B-Complex + Zinc + Vitamin C',
    brandName: 'Generic VitaShield',
    strength: 'Multivitamin Tablet',
    manufacturer: 'NutriBharat Pharma (Fictional)',
    type: 'Allopathic',
    usedFor: 'Recovery support after viral illness, mouth ulcers (stomatitis), and dietary insufficiency.',
    precautions: 'Take after breakfast or lunch; empty-stomach zinc may cause mild nausea. Bright yellow urine from riboflavin (B2) is harmless.',
    whenToSeeDoctor: 'If mouth ulcers fail to heal within 2 weeks.',
    barcode: '8901456000285',
    expiryDate: '2027-12-28',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Pediatric zinc 20 mg/day for 14 days recommended alongside ORS in childhood diarrhea (>6 months).',
      source: 'WHO / IAP Diarrhea Zinc Protocol',
      checkedDate: '2026-07-15',
    },
    elderlyCautions: 'Helpful during post-illness convalescence.',
  },
  {
    id: 'med-diclo-gel',
    genericName: 'Diclofenac Diethylamine Topical Gel',
    brandName: 'Generic JointRub Gel',
    strength: '1.16% w/w 30 g Tube',
    manufacturer: 'Janata Medico Corp (Fictional)',
    type: 'Allopathic',
    usedFor: 'Localized topical pain relief for knee arthritis, ankle sprains, neck stiffness, and muscle strain.',
    precautions: 'For external use only—never apply on broken skin, open wounds, or near eyes. Wash hands after applying.',
    whenToSeeDoctor: 'If joint looks hot, markedly swollen, deformed, or unable to bear weight.',
    barcode: '8901456000292',
    expiryDate: '2027-07-29',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Much safer on stomach & kidneys than oral NSAIDs when used on localized joints.',
  },
  {
    id: 'med-acet-para',
    genericName: 'Paracetamol Pediatric Oral Drops / Suspension',
    brandName: 'Generic ShishuPara',
    strength: '100 mg/mL Drops & 250 mg/5 mL Syrup',
    manufacturer: 'Swasthya Healthcare Pvt (Fictional)',
    type: 'Allopathic',
    usedFor: 'Infant and child fever control and post-vaccination discomfort.',
    precautions: 'Verify bottle concentration (100 mg/mL drops vs 120 mg/5mL vs 250 mg/5mL syrup) before measuring with calibrated syringe.',
    whenToSeeDoctor: 'Urgent evaluation for any fever in infants under 3 months or febrile seizures.',
    barcode: '8901456000308',
    expiryDate: '2027-08-19',
    isForChildren: true,
    isForElderly: false,
    pediatricDosing: {
      guideline: '10–15 mg/kg per dose every 4–6 hours using calibrated dropper/syringe.',
      source: 'IAP Immunization & Fever Care 2026',
      checkedDate: '2026-09-05',
      dosePerKg: '10-15 mg/kg',
    },
  },
  {
    id: 'med-amoxclav-625',
    genericName: 'Amoxicillin + Clavulanic Acid',
    brandName: 'Generic CoAmox Guard',
    strength: '625 mg (500 mg + 125 mg) Tablet',
    manufacturer: 'Bharat BioPharma Ltd (Fictional)',
    type: 'Allopathic',
    usedFor: 'Broad-spectrum prescription antibiotic for resistant sinus, dental, urinary, and chest bacterial infections.',
    precautions: 'Take at the start of a meal to reduce stomach upset and boost absorption.',
    whenToSeeDoctor: 'Stop and consult urgently if itching rash, yellowing eyes (jaundice), or severe diarrhea develops.',
    barcode: '8901456000315',
    expiryDate: '2027-05-09',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Pediatric dry syrup dosed by amoxicillin component (25–45 mg/kg/day) per prescription.',
      source: 'NLEM Antibiotic Stewardship Guide',
      checkedDate: '2026-08-10',
      dosePerKg: '25-45 mg/kg/day',
    },
    elderlyCautions: 'Check penicillin allergy history and kidney function.',
  },
  {
    id: 'med-doxy-100',
    genericName: 'Doxycycline',
    brandName: 'Generic DoxyShield',
    strength: '100 mg Capsule',
    manufacturer: 'Bharat BioPharma Ltd (Fictional)',
    type: 'Allopathic',
    usedFor: 'Prescription tetracycline antibiotic for atypical chest infections, scrub typhus, and acne.',
    precautions: 'Swallow upright with a full glass of water and stay upright for 30 minutes to prevent throat irritation. Avoid in pregnancy and children < 8 yrs.',
    whenToSeeDoctor: 'If severe sunburn reaction, difficulty swallowing, or persistent watery diarrhea occurs.',
    barcode: '8901456000322',
    expiryDate: '2027-09-14',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Must be taken with plenty of water while sitting or standing.',
  },
  {
    id: 'med-clotri-1',
    genericName: 'Clotrimazole Antifungal Cream',
    brandName: 'Generic DermaClear 1%',
    strength: '1% w/w 15 g Cream',
    manufacturer: 'Janata Medico Corp (Fictional)',
    type: 'Allopathic',
    usedFor: 'Topical treatment for fungal ringworm (tinea), athlete’s foot, and skin fold candidiasis.',
    precautions: 'Apply thin layer cleanly on dry skin twice daily for 2–4 weeks; avoid steroid-mixed creams for plain ringworm.',
    whenToSeeDoctor: 'If rash spreads rapidly, oozes pus, or does not start clearing in 10 days.',
    barcode: '8901456000339',
    expiryDate: '2028-02-22',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Thin external application on affected fold twice daily; keep area dry and ventilated.',
      source: 'IADVL Pediatric Dermatology Primer',
      checkedDate: '2026-06-28',
    },
    elderlyCautions: 'Keep diabetic skin folds dry to prevent recurrent fungal flare-ups.',
  },
  {
    id: 'med-mupir-2',
    genericName: 'Mupirocin Ointment',
    brandName: 'Generic BactHeal 2%',
    strength: '2% w/w 5 g Ointment',
    manufacturer: 'Swasthya Healthcare Pvt (Fictional)',
    type: 'Allopathic',
    usedFor: 'Topical antibiotic ointment for minor skin abrasions, impetigo, and localized boils.',
    precautions: 'External use only; avoid eyes and mucosal membranes.',
    whenToSeeDoctor: 'If spreading redness, warmth, red streaks, or fever develops.',
    barcode: '8901456000346',
    expiryDate: '2027-10-08',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Apply small amount externally 3 times daily for 5–7 days on superficial impetigo.',
      source: 'IAP Pediatric Skin Infection Reference',
      checkedDate: '2026-07-09',
    },
    elderlyCautions: 'Do not use on deep diabetic foot ulcers without specialist wound care.',
  },
  {
    id: 'med-povid-5',
    genericName: 'Povidone-Iodine Antiseptic Solution',
    brandName: 'Generic WoundSafe 5%',
    strength: '5% w/v 100 mL Solution',
    manufacturer: 'Janata Medico Corp (Fictional)',
    type: 'Allopathic',
    usedFor: 'First-aid antiseptic cleansing of minor cuts, scrapes, and superficial wounds.',
    precautions: 'Do not use on large deep burns or in patients with iodine allergy/thyroid disorders.',
    whenToSeeDoctor: 'Deep cuts needing stitches, animal bites, or rusty metal injuries needing tetanus shot.',
    barcode: '8901456000353',
    expiryDate: '2028-01-03',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'External first-aid cleansing on minor superficial cuts.',
      source: 'Indian Red Cross First-Aid Manual',
      checkedDate: '2026-05-12',
    },
  },
  {
    id: 'med-cmc-eye',
    genericName: 'Carboxymethylcellulose Lubricant Eye Drops',
    brandName: 'Generic TearComfort 0.5%',
    strength: '0.5% w/v 10 mL Sterile Drops',
    manufacturer: 'Himalayan Pharma Innovations (Fictional)',
    type: 'Allopathic',
    usedFor: 'Artificial tears for screen-related dry eyes, dust irritation, and eye fatigue.',
    precautions: 'Never touch dropper tip to eye or fingers. Discard open bottle 30 days after breaking seal.',
    whenToSeeDoctor: 'If eye pain, sudden blurred vision, thick pus discharge, or severe redness occurs.',
    barcode: '8901456000360',
    expiryDate: '2027-07-30',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: '1 gentle drop in affected eye when needed for dust/dryness comfort.',
      source: 'All India Ophthalmological Society (AIOS)',
      checkedDate: '2026-06-05',
    },
    elderlyCautions: 'Wait 5–10 minutes between lubricant drops and glaucoma eye drops.',
  },
  {
    id: 'med-saline-nasal',
    genericName: 'Isotonic Saline Nasal Drops / Spray',
    brandName: 'Generic NasaMist 0.9%',
    strength: '0.9% Sodium Chloride 20 mL',
    manufacturer: 'Swasthya Healthcare Pvt (Fictional)',
    type: 'Allopathic',
    usedFor: 'Gentle chemical-free relief of blocked nose in infants, children, pregnancy, and adults.',
    precautions: 'Safe non-medicated nasal wash; wipe nozzle cleanly after each use.',
    whenToSeeDoctor: 'If infant has fast breathing, chest retractions, or difficulty feeding.',
    barcode: '8901456000377',
    expiryDate: '2028-06-15',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: '1–2 gentle drops per nostril before feeds/sleep in congested infants & toddlers.',
      source: 'IAP Upper Respiratory Comfort Protocol',
      checkedDate: '2026-08-22',
    },
    elderlyCautions: 'Prefer saline sprays over medicated decongestant drops in high BP.',
  },
  {
    id: 'med-alben-400',
    genericName: 'Albendazole',
    brandName: 'Generic DewormSafe',
    strength: '400 mg Chewable Tablet',
    manufacturer: 'Bharat BioPharma Ltd (Fictional)',
    type: 'Allopathic',
    usedFor: 'Deworming treatment for intestinal roundworm, hookworm, and pinworm infections.',
    precautions: 'Avoid during pregnancy. Take under national deworming or physician guidance.',
    whenToSeeDoctor: 'If persistent abdominal pain, anemia, or allergic reaction develops.',
    barcode: '8901456000384',
    expiryDate: '2027-11-05',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: '200 mg single dose (children 1–2 yrs); 400 mg single dose (2+ yrs) per physician/NDD.',
      source: 'MoHFW National Deworming Day Guideline',
      checkedDate: '2026-08-12',
    },
  },
  {
    id: 'med-loper-2',
    genericName: 'Loperamide',
    brandName: 'Generic GutSlow',
    strength: '2 mg Capsule',
    manufacturer: 'Janata Medico Corp (Fictional)',
    type: 'Allopathic',
    usedFor: 'Short-term control of uncomplicated non-infectious watery diarrhea in adults.',
    precautions: 'NEVER give to children or in diarrhea accompanied by high fever or blood/mucus in stool. Prioritize ORS hydration.',
    whenToSeeDoctor: 'If fever, bloody stools, severe cramps, or symptoms last > 48 hours.',
    barcode: '8901456000391',
    expiryDate: '2027-04-28',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Do not substitute for ORS fluids; stop immediately once stool firms up.',
  },
  {
    id: 'med-isabgol-100',
    genericName: 'Psyllium Husk (Isabgol) Soluble Fiber',
    brandName: 'Generic FiberEase Pure',
    strength: '100 g Natural Husk',
    manufacturer: 'NutriBharat Pharma (Fictional)',
    type: 'Allopathic',
    usedFor: 'Bulk-forming dietary fiber for chronic constipation, cholesterol balance, and hemorrhoid comfort.',
    precautions: 'Must mix and drink immediately with a full 250 mL glass of water; drinking dry or without water risks choking/obstruction.',
    whenToSeeDoctor: 'If abdominal pain, nausea, vomiting, or rectal bleeding occurs.',
    barcode: '8901456000407',
    expiryDate: '2028-04-01',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Small half-teaspoon in generous water only for older children (6+ yrs) per pediatrician.',
      source: 'Pediatric GI Dietary Fiber Reference',
      checkedDate: '2026-06-15',
    },
    elderlyCautions: 'Always ensure adequate daily fluid intake.',
  },
  {
    id: 'med-aspirin-75',
    genericName: 'Low-Dose Aspirin',
    brandName: 'Generic CardioEco 75',
    strength: '75 mg Enteric Coated Tablet',
    manufacturer: 'CardioVeda Lifesciences (Fictional)',
    type: 'Allopathic',
    usedFor: 'Prescribed antiplatelet therapy for secondary prevention of heart attack and ischemic stroke.',
    precautions: 'Never start daily aspirin without physician evaluation. Avoid in children/teens with viral fever (Reye syndrome risk).',
    whenToSeeDoctor: 'Immediately report black stools, unusual bruising, nosebleeds, or chest pain.',
    barcode: '8901456000414',
    expiryDate: '2027-10-19',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Monitor for silent stomach irritation; often co-prescribed with gastro-protection.',
  },
  {
    id: 'med-metop-25',
    genericName: 'Metoprolol Succinate ER',
    brandName: 'Generic PulseSteady XL',
    strength: '25 mg Extended Release Tablet',
    manufacturer: 'CardioVeda Lifesciences (Fictional)',
    type: 'Allopathic',
    usedFor: 'Beta-blocker for hypertension, angina, fast heart rhythm, and heart failure protection.',
    precautions: 'Never stop abruptly (can cause rebound chest pain/BP spike). Use caution in asthma.',
    whenToSeeDoctor: 'If resting pulse drops below 50 bpm, dizziness, fainting, or wheezing develops.',
    barcode: '8901456000421',
    expiryDate: '2027-12-12',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Rise slowly from bed to avoid postural dizziness.',
  },
  {
    id: 'med-drot-80',
    genericName: 'Drotaverine Hydrochloride',
    brandName: 'Generic SpasmCalm',
    strength: '80 mg Tablet',
    manufacturer: 'Arogya Formulation Labs (Fictional)',
    type: 'Allopathic',
    usedFor: 'Antispasmodic relief of smooth-muscle cramping (abdominal colic, menstrual cramps, renal colic support).',
    precautions: 'Does not treat infection or surgical emergencies. Use caution in low blood pressure.',
    whenToSeeDoctor: 'Urgently if severe right-lower abdominal pain, rigid belly, fever, or pregnancy bleeding occurs.',
    barcode: '8901456000438',
    expiryDate: '2027-08-03',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Assess cause of new acute abdominal pain before masking with antispasmodics.',
  },
  {
    id: 'med-dextro-syrup',
    genericName: 'Dextromethorphan + Chlorpheniramine Dry Cough Syrup',
    brandName: 'Generic KuffQuiet',
    strength: '100 mL Sugar-Free Syrup',
    manufacturer: 'Himalayan Pharma Innovations (Fictional)',
    type: 'Allopathic',
    usedFor: 'Short-term suppression of non-productive irritating dry cough disturbing sleep.',
    precautions: 'Causes drowsiness; avoid driving. NEVER give cough suppressants to children under 4 years.',
    whenToSeeDoctor: 'If cough brings up green/yellow/bloody phlegm, wheezing, or fever > 3 days.',
    barcode: '8901456000445',
    expiryDate: '2027-03-15',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Antihistamine content can worsen prostate urinary retention or glaucoma.',
  },

  // 45–53: Expanded Traditional Ayurvedic Formulations (12 Ayurvedic total)
  {
    id: 'med-ayur-giloy',
    genericName: 'Giloy (Tinospora cordifolia) Ghanvati',
    brandName: 'AyurAmrita Tablets',
    strength: '500 mg Herbal Tablet',
    manufacturer: 'Charaka Ayurvedic Bhavan (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Traditional Ayurvedic immunomodulator (Guduchi) for seasonal resilience and post-viral vitality.',
    precautions: 'Supportive preparation; stop immediately if darkening of urine, itching, or nausea appears. Autoimmune patients consult doctor.',
    whenToSeeDoctor: 'If high fever persists > 48 hours or jaundice symptoms appear.',
    barcode: '8901456000452',
    expiryDate: '2027-10-25',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Use standardized quality-tested preparations; may mildly lower blood sugar.',
  },
  {
    id: 'med-ayur-tulsi',
    genericName: 'Panch-Tulsi Ark Drops',
    brandName: 'AyurVrinda Drops',
    strength: '30 mL Concentrate',
    manufacturer: 'Sushruta Herbal Works (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Traditional herbal throat, cough, and seasonal respiratory comfort drops in warm water or tea.',
    precautions: 'Always dilute 1–2 drops in a full cup of warm water; undiluted essential oil extracts irritate mucosa.',
    whenToSeeDoctor: 'If breathing difficulty, high fever, or wheezing develops.',
    barcode: '8901456000469',
    expiryDate: '2028-01-18',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: '1 diluted drop in warm water only for children > 5 years; avoid concentrated essential drops in toddlers.',
      source: 'API Traditional Monograph',
      checkedDate: '2026-06-21',
    },
    elderlyCautions: 'Check anticoagulant use as tulsi in high extracts may mildly thin blood.',
  },
  {
    id: 'med-ayur-chyawan',
    genericName: 'Chyawanprash Avaleha (Sugar-Free Option)',
    brandName: 'AyurPrana Rasayana',
    strength: '500 g Herbal Jam',
    manufacturer: 'Charaka Ayurvedic Bhavan (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Classical Amla-rich winter tonic for stamina, respiratory nourishment, and antioxidant support.',
    precautions: 'Standard Chyawanprash contains jaggery/sugar—diabetics should choose verified sugar-free variants or check glucose.',
    whenToSeeDoctor: 'Does not prevent or treat acute infections; seek clinical care for persistent illness.',
    barcode: '8901456000476',
    expiryDate: '2027-12-01',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Half teaspoon with warm milk/water for children 3+ years.',
      source: 'Ayurvedic Pharmacopoeia of India',
      checkedDate: '2026-07-08',
    },
    elderlyCautions: 'Monitor glycemic load in diabetic seniors.',
  },
  {
    id: 'med-ayur-trikatu',
    genericName: 'Trikatu (Ginger, Black Pepper, Pippali) Churna',
    brandName: 'AyurAgni Metabolism',
    strength: '60 g Spiced Powder',
    manufacturer: 'Sushruta Herbal Works (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Traditional digestive fire (Agni) stimulant used for sluggish digestion, Kapha congestion, and metabolic weight support.',
    precautions: 'Heating preparation; avoid in acid reflux, gastritis, mouth ulcers, or bleeding piles.',
    whenToSeeDoctor: 'If burning stomach pain or persistent reflux develops.',
    barcode: '8901456000483',
    expiryDate: '2027-09-09',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Pepper/ginger extracts can alter absorption of certain prescription medicines and blood thinners.',
  },
  {
    id: 'med-ayur-brahmi',
    genericName: 'Brahmi (Bacopa monnieri) Vati',
    brandName: 'AyurMedha Calm',
    strength: '300 mg Tablet',
    manufacturer: 'Charaka Ayurvedic Bhavan (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Traditional Medhya Rasayana supporting memory focus, study calm, and mild stress relief.',
    precautions: 'Take after meals to prevent mild stomach cramping. Supportive supplement only.',
    whenToSeeDoctor: 'If severe depression, memory decline, or neurological symptoms appear.',
    barcode: '8901456000490',
    expiryDate: '2028-02-14',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'May have additive sedative or thyroid-stimulating effects; inform your physician.',
  },
  {
    id: 'med-ayur-arjuna',
    genericName: 'Arjuna (Terminalia arjuna) Bark Extract',
    brandName: 'AyurHridaya Tonic',
    strength: '500 mg Capsule',
    manufacturer: 'Sushruta Herbal Works (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Traditional Ayurvedic cardiac-supportive bark extract for endurance and mild circulatory wellness.',
    precautions: 'NEVER replace prescribed blood pressure, heart failure, or blood thinner drugs with herbal extracts.',
    whenToSeeDoctor: 'Seek emergency care immediately for chest pain, palpitations, or ankle swelling.',
    barcode: '8901456000506',
    expiryDate: '2027-11-22',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Can interact with anticoagulants and anti-hypertensive medications.',
  },
  {
    id: 'med-ayur-guggul',
    genericName: 'Triphala Guggulu Vati',
    brandName: 'AyurSlim & Joint Balance',
    strength: '500 mg Tablet',
    manufacturer: 'Charaka Ayurvedic Bhavan (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Classical formulation traditionally cited for joint stiffness (Amavata), sluggish bowel, and lipid/weight support.',
    precautions: 'Not for use during pregnancy or active diarrhea. Pair with balanced diet and daily exercise.',
    whenToSeeDoctor: 'If painful red swollen joints or unexpected rash occurs.',
    barcode: '8901456000513',
    expiryDate: '2027-08-27',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Check potential interaction with thyroid or cholesterol medications.',
  },
  {
    id: 'med-ayur-liv',
    genericName: 'Bhumi Amla & Kutki Polyherbal Syrup',
    brandName: 'AyurYakrit Tone',
    strength: '200 mL Syrup',
    manufacturer: 'Sushruta Herbal Works (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Traditional hepatoprotective botanical blend supporting appetite and post-illness digestive recovery.',
    precautions: 'Not a standalone treatment for viral hepatitis, cirrhosis, or gallstones. Verify quality certification.',
    whenToSeeDoctor: 'If yellowing of eyes/skin (jaundice), pale stools, or severe right-upper belly pain occurs.',
    barcode: '8901456000520',
    expiryDate: '2027-07-04',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Confirm ingredients do not duplicate acetaminophen or alcohol content.',
  },
  {
    id: 'med-ayur-hing',
    genericName: 'Hingwashtak Churna',
    brandName: 'AyurVayu Digest',
    strength: '60 g Herbal Powder',
    manufacturer: 'Charaka Ayurvedic Bhavan (Fictional)',
    type: 'Ayurvedic',
    usedFor: 'Asafoetida & carminative spice blend for trapped abdominal gas, fullness, and mild colicky bloating.',
    precautions: 'Contains rock salt (Saindhava); hypertensive patients must limit total sodium intake. Avoid in hyperacidity.',
    whenToSeeDoctor: 'If severe localized abdominal pain, fever, or persistent vomiting occurs.',
    barcode: '8901456000537',
    expiryDate: '2027-10-12',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Monitor sodium load in heart failure or uncontrolled hypertension.',
  },

  // 54–61 (Wait: 10 Homeopathic total — adding 8 more Homeopathic remedies)
  {
    id: 'med-hom-bell',
    genericName: 'Belladonna 30C',
    brandName: 'Similia Throb Globules',
    strength: '30C Globules',
    manufacturer: 'Similia Homeo Remedies (Fictional)',
    type: 'Homeopathic',
    usedFor: 'Homeopathic remedy traditionally cited for sudden flushed warmth, throbbing mild headache, and mild sore throat.',
    precautions: 'Limited clinical evidence; never rely on homeopathy alone for high fever, meningitis signs, or strep throat.',
    whenToSeeDoctor: 'If fever exceeds 102°F (38.9°C), stiff neck, rash, or seizures occur.',
    barcode: '8901456000544',
    expiryDate: '2028-04-30',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Consult qualified practitioner; never delay Paracetamol or pediatrician triage for high infant fever.',
      source: 'Homoeopathic Pharmacopoeia of India (HPI)',
      checkedDate: '2026-05-20',
    },
  },
  {
    id: 'med-hom-ars',
    genericName: 'Arsenicum Album 30C',
    brandName: 'Similia Restless Relief',
    strength: '30C Dilution Drops',
    manufacturer: 'Similia Homeo Remedies (Fictional)',
    type: 'Homeopathic',
    usedFor: 'Homeopathic dilution traditionally cited for mild food-upset restlessness and watery nasal drip.',
    precautions: 'Limited clinical evidence. Must not replace WHO ORS rehydration in diarrhea or inhalers in asthma.',
    whenToSeeDoctor: 'If dehydration, severe diarrhea, or breathlessness develops.',
    barcode: '8901456000551',
    expiryDate: '2028-03-11',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Use WHO ORS promptly alongside any supportive remedy during stomach upset.',
  },
  {
    id: 'med-hom-rhus',
    genericName: 'Rhus Toxicodendron 30C',
    brandName: 'Similia JointEase Globules',
    strength: '30C Globules',
    manufacturer: 'Similia Homeo Remedies (Fictional)',
    type: 'Homeopathic',
    usedFor: 'Homeopathic preparation traditionally cited for morning joint stiffness that eases with gentle movement.',
    precautions: 'Limited clinical trial evidence; does not treat rheumatoid arthritis damage or gout.',
    whenToSeeDoctor: 'If joints are hot, visibly swollen, or accompanied by fever.',
    barcode: '8901456000568',
    expiryDate: '2028-05-25',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Pair gentle stretching/physiotherapy with proper orthopedic diagnosis.',
  },
  {
    id: 'med-hom-bryo',
    genericName: 'Bryonia Alba 30C',
    brandName: 'Similia DryCough Drops',
    strength: '30C Oral Drops',
    manufacturer: 'Similia Homeo Remedies (Fictional)',
    type: 'Homeopathic',
    usedFor: 'Homeopathic dilution traditionally cited for dry cough worsening with motion and mild thirst.',
    precautions: 'Limited clinical evidence. Seek chest X-ray / physician assessment for pneumonia or persistent cough.',
    whenToSeeDoctor: 'If chest pain on breathing, high fever, or shortness of breath occurs.',
    barcode: '8901456000575',
    expiryDate: '2027-12-30',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Do not delay evaluation of lower respiratory infections in seniors.',
  },
  {
    id: 'med-hom-allium',
    genericName: 'Allium Cepa 30C',
    brandName: 'Similia HayClear Globules',
    strength: '30C Globules',
    manufacturer: 'Similia Homeo Remedies (Fictional)',
    type: 'Homeopathic',
    usedFor: 'Homeopathic preparation traditionally cited for watery eyes and clear runny nasal discharge.',
    precautions: 'Limited clinical evidence; does not treat severe asthma or anaphylaxis.',
    whenToSeeDoctor: 'If sinus facial swelling, earache, or asthma wheezing starts.',
    barcode: '8901456000582',
    expiryDate: '2028-06-05',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Dissolve small globules cleanly; not a substitute for prescribed allergy inhalers.',
      source: 'Homoeopathic Pharmacopoeia of India (HPI)',
      checkedDate: '2026-06-01',
    },
  },
  {
    id: 'med-hom-puls',
    genericName: 'Pulsatilla Nigricans 30C',
    brandName: 'Similia SinusCalm Globules',
    strength: '30C Globules',
    manufacturer: 'Similia Homeo Remedies (Fictional)',
    type: 'Homeopathic',
    usedFor: 'Homeopathic remedy traditionally cited for mild changeable nasal congestion better in fresh open air.',
    precautions: 'Limited clinical evidence. Does not replace antibiotics for acute bacterial ear or sinus infection.',
    whenToSeeDoctor: 'If ear pain, high fever, or sinus tenderness lasts > 5 days.',
    barcode: '8901456000599',
    expiryDate: '2028-02-28',
    isForChildren: true,
    isForElderly: true,
    pediatricDosing: {
      guideline: 'Use under homeopathic/pediatric supervision only for mild symptoms.',
      source: 'HPI Reference Monograph',
      checkedDate: '2026-05-15',
    },
  },
  {
    id: 'med-hom-phytolacca',
    genericName: 'Phytolacca Berry Mother Tincture (Q)',
    brandName: 'Similia MetaFit Drops',
    strength: '30 mL Mother Tincture',
    manufacturer: 'Similia Homeo Remedies (Fictional)',
    type: 'Homeopathic',
    usedFor: 'Homeopathic botanical dilution traditionally marketed as an adjunct to calorie-controlled diet and weight management.',
    precautions: 'Limited clinical evidence for weight loss. Contains alcohol base in mother tincture—avoid in pregnancy, liver disease, or children. Sustainable fat loss requires balanced nutrition and physical activity.',
    whenToSeeDoctor: 'Consult an endocrinologist or physician if rapid weight gain accompanies fatigue or swelling.',
    barcode: '8901456000605',
    expiryDate: '2027-09-18',
    isForChildren: false,
    isForElderly: false,
  },
  {
    id: 'med-hom-kali',
    genericName: 'Kali Phosphoricum 6X',
    brandName: 'Similia NerveRest Biochemic',
    strength: '6X Biochemic Tablets',
    manufacturer: 'Similia Homeo Remedies (Fictional)',
    type: 'Homeopathic',
    usedFor: 'Biochemic tissue salt traditionally cited for mental study fatigue, mild nervous exhaustion, and sleep calm.',
    precautions: 'Limited clinical evidence. Contains lactose tablet base (check if severely lactose intolerant). Not a substitute for depression/anxiety therapy.',
    whenToSeeDoctor: 'If persistent low mood, hopelessness, or insomnia lasts > 2 weeks (call Tele-MANAS 14416 for free support).',
    barcode: '8901456000612',
    expiryDate: '2028-07-01',
    isForChildren: false,
    isForElderly: true,
    elderlyCautions: 'Address underlying thyroid, B12, or sleep apnea causes of fatigue.',
  },
  ...EXTRA_ALLOPATHIC_MEDICINES,
  ...EXTRA_AYURVEDIC_MEDICINES,
  ...EXTRA_HOMEOPATHIC_MEDICINES,
];

// 3 Sample Orders with complete stage tracking & demo controls
export const SAMPLE_ORDERS: MedicineOrder[] = [
  {
    id: 'order-sw-101',
    orderNumber: 'IND-PHARM-89421',
    placedAt: '2026-11-10 09:30 AM',
    items: [
      { medicineName: 'Paracetamol 500mg Tablet', quantity: 2, strength: '10 strips' },
      { medicineName: 'Oral Rehydration Salts (WHO Formula)', quantity: 5, strength: '21.8g sachets' },
    ],
    currentStage: 'dispatched',
    isDelayed: false,
    pharmacyName: 'Apollo MedPlus Express, Indiranagar',
    deliveryAddress: 'Flat 402, Green Glen Layout, Bellandur, Bengaluru 560103',
    totalAmount: 185,
  },
  {
    id: 'order-sw-102',
    orderNumber: 'IND-PHARM-89438',
    placedAt: '2026-11-10 02:15 PM',
    items: [
      { medicineName: 'Amoxicillin 500mg Capsule', quantity: 1, strength: '1 strip' },
      { medicineName: 'Sitopaladi Churna', quantity: 1, strength: '60g bottle' },
    ],
    currentStage: 'packed',
    isDelayed: true,
    delayReason: 'Heavy monsoon road waterlogging near local distribution hub.',
    newEstimatedDelivery: 'Tomorrow by 11:30 AM',
    pharmacyName: 'Jan Aushadhi Kendra, Sector 14, Gurugram',
    deliveryAddress: 'House 88, Heritage City, MG Road, Gurugram 122002',
    totalAmount: 240,
  },
  {
    id: 'order-sw-103',
    orderNumber: 'IND-PHARM-89390',
    placedAt: '2026-11-09 11:00 AM',
    items: [
      { medicineName: 'Amlodipine Besylate 5mg Tablet', quantity: 3, strength: '30 tablets' },
      { medicineName: 'Metformin Hydrochloride 500mg ER', quantity: 2, strength: '30 tablets' },
    ],
    currentStage: 'delivered',
    isDelayed: false,
    deliveredAt: '2026-11-10 04:45 PM',
    pharmacyName: 'Wellness Forever Chemists, Dadar West',
    deliveryAddress: '12 B, Shivaji Park Heights, Mumbai 400028',
    totalAmount: 310,
  },
];

// Ordered list of stages
export const ORDER_STAGES: { stage: OrderStage; label: string; stepNumber: number }[] = [
  { stage: 'order_placed', label: 'Order placed', stepNumber: 1 },
  { stage: 'confirmed', label: 'Confirmed by pharmacy', stepNumber: 2 },
  { stage: 'packed', label: 'Packed', stepNumber: 3 },
  { stage: 'dispatched', label: 'Dispatched', stepNumber: 4 },
  { stage: 'out_for_delivery', label: 'Out for delivery', stepNumber: 5 },
  { stage: 'delivered', label: 'Delivered', stepNumber: 6 },
];

// Sample Home Care / Ayurvedic Remedies for mild conditions while waiting for delivery
export const SAMPLE_HOME_REMEDIES: HomeRemedy[] = [
  {
    id: 'rem-cold',
    mildCondition: 'Mild cold, no fever',
    supportiveSuggestion: 'Ginger tea with honey, warm steam inhalation (5–10 mins)',
    checkBeforeUse: 'Not for children under 1 year (risk of infant botulism from honey). Ginger in high amounts may interact with blood thinners. Stop if any allergy appears.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 1,
      allergyKeywords: ['honey', 'ginger', 'bee'],
      medicationInteractions: ['blood thinners', 'aspirin', 'warfarin', 'heparin', 'clopidogrel'],
    },
  },
  {
    id: 'rem-throat',
    mildCondition: 'Mild sore throat',
    supportiveSuggestion: 'Warm salt-water gargle (1/2 tsp salt in 1 cup warm water, 3 times daily)',
    checkBeforeUse: 'Only for people who can gargle safely without swallowing. Avoid if severe swallowing difficulty or breathing distress is present.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 5,
      allergyKeywords: ['salt'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-headache',
    mildCondition: 'Mild headache',
    supportiveSuggestion: 'Rest in a quiet, dark room, hydration with water or tender coconut water, cold compress on forehead',
    checkBeforeUse: 'Not if the headache is sudden or severe (thunderclap), or comes with fever, stiff neck, confusion, weakness, or vision changes. Show the emergency message instead.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 0,
      allergyKeywords: [],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-indigestion',
    mildCondition: 'Mild indigestion or bloating',
    supportiveSuggestion: 'Sip warm cumin (jeera) and fennel (saunf) seed steeped water after meal',
    checkBeforeUse: 'Supportive only. Avoid if experiencing sharp localized abdominal pain, vomiting blood, or if diagnosed with gallstones.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 2,
      allergyKeywords: ['cumin', 'fennel'],
      medicationInteractions: [],
    },
  },

  // 5–30: Expanded Traditional & Clinical Supportive Home Remedies (30 total)
  {
    id: 'rem-weight-lemon',
    mildCondition: 'Weight & metabolism support (warm hydration)',
    supportiveSuggestion: 'Morning glass of lukewarm water with fresh lemon juice & a tiny pinch of Ceylon cinnamon before breakfast, paired with 30-min brisk walk',
    checkBeforeUse: 'No drink melts fat on its own—works only alongside calorie balance & daily exercise. Rinse mouth with plain water afterwards to protect tooth enamel; avoid if active gastric ulcer.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 6,
      allergyKeywords: ['lemon', 'citrus', 'cinnamon'],
      medicationInteractions: ['blood thinners', 'warfarin'],
    },
  },
  {
    id: 'rem-weight-jeera-ajwain',
    mildCondition: 'Post-meal sluggishness & weight management',
    supportiveSuggestion: 'Boil 1/2 tsp roasted cumin (jeera) + 1/4 tsp carom seeds (ajwain) in 1 cup water, strain and sip warm after meals',
    checkBeforeUse: 'Supports hydration and eases post-meal heaviness. Avoid excess ajwain during pregnancy or active heartburn.',
    contraindications: {
      pregnancySafe: false,
      minAgeYears: 5,
      allergyKeywords: ['cumin', 'ajwain', 'carom'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-weight-methi',
    mildCondition: 'Mild appetite & glycemic fiber support',
    supportiveSuggestion: 'Soak 1 tsp fenugreek (methi) seeds overnight in water; drink strained water + chew softened seeds with high-fiber breakfast',
    checkBeforeUse: 'Fenugreek can lower blood sugar—monitor closely if taking diabetes medicines (Metformin, Glimepiride, Insulin). Avoid medicinal doses in pregnancy.',
    contraindications: {
      pregnancySafe: false,
      minAgeYears: 12,
      allergyKeywords: ['fenugreek', 'methi', 'peanut', 'legume'],
      medicationInteractions: ['insulin', 'metformin', 'blood thinners', 'warfarin'],
    },
  },
  {
    id: 'rem-weight-greentea',
    mildCondition: 'Mild metabolic energy & afternoon craving',
    supportiveSuggestion: 'Warm unsweetened green tea brewed with 2 slices fresh ginger and mint leaves instead of sugary chai/sodas',
    checkBeforeUse: 'Contains modest caffeine—limit to 1–2 cups/day, avoid close to bedtime, and keep separate from iron supplements.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 12,
      allergyKeywords: ['tea', 'caffeine', 'ginger', 'mint'],
      medicationInteractions: ['blood thinners', 'warfarin'],
    },
  },
  {
    id: 'rem-cough-haldi-milk',
    mildCondition: 'Mild night-time dry cough & throat scratch',
    supportiveSuggestion: 'Warm turmeric milk (Haldi Doodh): 1/4 tsp pure turmeric + a tiny pinch of black pepper in 1 cup warm milk or almond milk',
    checkBeforeUse: 'Avoid in dairy allergy; high culinary turmeric/pepper may mildly interact with blood thinners or trigger reflux at bedtime.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 2,
      allergyKeywords: ['milk', 'dairy', 'turmeric', 'pepper'],
      medicationInteractions: ['blood thinners', 'warfarin', 'aspirin'],
    },
  },
  {
    id: 'rem-cough-tulsi-kadha',
    mildCondition: 'Seasonal mild cough & nasal stuffiness',
    supportiveSuggestion: 'Simmer 5–6 washed Tulsi leaves, 2 crushed black peppercorns, and crushed ginger in 1.5 cups water until reduced to 1 cup; sip warm',
    checkBeforeUse: 'Keep mild—over-concentrated spice decoctions can irritate stomach lining. Seek doctor if cough lasts > 7 days or brings colored phlegm.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 5,
      allergyKeywords: ['tulsi', 'basil', 'ginger', 'pepper'],
      medicationInteractions: ['blood thinners', 'warfarin'],
    },
  },
  {
    id: 'rem-sinus-steam',
    mildCondition: 'Mild sinus pressure & blocked nose',
    supportiveSuggestion: 'Inhale plain warm steam gently for 5–8 minutes under a towel, followed by isotonic saline nasal rinse (jal neti / mist)',
    checkBeforeUse: 'Keep face safely 30 cm above bowl to prevent scald burns—never let young children lean over open boiling pots.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 8,
      allergyKeywords: [],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-throat-mulethi',
    mildCondition: 'Hoarse voice & mild throat dryness',
    supportiveSuggestion: 'Sip warm licorice root (Mulethi) herbal infusion or suck a small piece of clean mulethi stick for 2–3 minutes',
    checkBeforeUse: 'AVOID licorice/mulethi in high blood pressure, kidney disease, heart failure, or pregnancy—it can raise BP and lower potassium.',
    contraindications: {
      pregnancySafe: false,
      minAgeYears: 8,
      allergyKeywords: ['licorice', 'mulethi'],
      medicationInteractions: ['amlodipine', 'bp meds', 'diuretics', 'digoxin'],
    },
  },
  {
    id: 'rem-acidity-coldmilk',
    mildCondition: 'Mild evening acidity or heartburn',
    supportiveSuggestion: 'Sip half a glass of cool plain buttermilk (chaas) with roasted cumin OR lukewarm water with soaked fennel (saunf); stay upright 45 mins after eating',
    checkBeforeUse: 'Not a replacement for emergency cardiac evaluation if chest tightness, sweating, or left-arm pain is present (call 112).',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 2,
      allergyKeywords: ['milk', 'dairy', 'cumin', 'fennel'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-constipation-prunes',
    mildCondition: 'Mild occasional constipation',
    supportiveSuggestion: 'Soak 4–5 black raisins (munakka) or 2 dried figs (anjeer) overnight; eat in the morning with 2 glasses of warm water and a leafy diet',
    checkBeforeUse: 'Avoid if experiencing sudden inability to pass gas, vomiting, or severe abdominal pain. Diabetics must factor fruit sugars.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 2,
      allergyKeywords: ['raisin', 'fig'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-diarrhea-kanjee',
    mildCondition: 'Mild loose stools (supportive gut rest)',
    supportiveSuggestion: 'Small frequent sips of WHO ORS alternating with lightly salted thin rice water (kanjee) or soft moong dal khichdi with fresh curd',
    checkBeforeUse: 'Primary goal is preventing dehydration. Seek medical help urgently for bloody stools, high fever, lethargy, or sunken eyes.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 1,
      allergyKeywords: ['dairy', 'curd'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-nausea-ginger',
    mildCondition: 'Mild motion sickness or mild nausea',
    supportiveSuggestion: 'Sip room-temperature water infused with thin fresh ginger slices & crushed cardamom (elaichi) slowly in small sips',
    checkBeforeUse: 'If unable to keep fluids down for 12+ hours or accompanied by severe abdominal pain/fever, see a doctor.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 4,
      allergyKeywords: ['ginger', 'cardamom'],
      medicationInteractions: ['blood thinners', 'warfarin', 'aspirin'],
    },
  },
  {
    id: 'rem-joint-sesame',
    mildCondition: 'Mild knee or lower-back stiffness',
    supportiveSuggestion: 'Gentle 10-minute Abhyanga warm sesame (til) oil rub followed by a warm water compress (not scalding hot)',
    checkBeforeUse: 'Do NOT massage acutely swollen, hot, red joints, recent fractures, or deep-vein calf swelling.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 2,
      allergyKeywords: ['sesame', 'til'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-foot-epsom',
    mildCondition: 'Tired aching feet & calf soreness',
    supportiveSuggestion: 'Soak feet in lukewarm water dissolved with 2 tbsp Epsom salt (magnesium sulfate) for 15 minutes, then elevate calves on a pillow',
    checkBeforeUse: 'Diabetic neuropathy patients MUST test water temperature with elbow first and never soak open foot ulcers.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 5,
      allergyKeywords: [],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-cramp-banana',
    mildCondition: 'Mild exercise-related leg cramps',
    supportiveSuggestion: 'Hydrate with tender coconut water or salted lemon water (nimbu pani) alongside gentle calf-wall stretching',
    checkBeforeUse: 'Patients with advanced kidney disease on potassium restriction must avoid high-potassium coconut water without doctor clearance.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 2,
      allergyKeywords: ['coconut', 'lemon'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-sleep-chamomile',
    mildCondition: 'Mild bedtime restlessness or light insomnia',
    supportiveSuggestion: 'Dim lights 45 minutes before sleep, practice 5 minutes of slow nasal belly breathing, and sip caffeine-free warm chamomile tea',
    checkBeforeUse: 'Avoid chamomile if allergic to ragweed/daisy/marigold family flowers.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 6,
      allergyKeywords: ['chamomile', 'ragweed', 'daisy'],
      medicationInteractions: ['blood thinners', 'warfarin'],
    },
  },
  {
    id: 'rem-sleep-nutmeg',
    mildCondition: 'Occasional stress-related light sleep',
    supportiveSuggestion: 'Warm cup of milk (or oat milk) flavored with crushed green cardamom & a tiny pinch (1/8 tsp) nutmeg (jaiphal)',
    checkBeforeUse: 'Use only a culinary pinch—large doses of nutmeg are toxic. Avoid dairy milk if lactose intolerant.',
    contraindications: {
      pregnancySafe: false,
      minAgeYears: 6,
      allergyKeywords: ['milk', 'dairy', 'nutmeg', 'cardamom'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-fever-sponging',
    mildCondition: 'Mild fever discomfort (comfort measure)',
    supportiveSuggestion: 'Lukewarm water tap-sponging (room-temp cloth on forehead, neck, and armpits), light cotton clothing, and generous sips of water/ORS',
    checkBeforeUse: 'NEVER use ice-cold water or rubbing alcohol baths (causes shivering & fever spikes). Infants < 3 months with fever need immediate hospital evaluation.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 0,
      allergyKeywords: [],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-eye-strain',
    mildCondition: 'Digital screen eye strain & mild puffiness',
    supportiveSuggestion: 'Follow the 20-20-20 rule (look 20 feet away every 20 mins for 20 sec) and rest chilled rose-water soaked cotton pads over closed eyelids for 8 mins',
    checkBeforeUse: 'Never put non-sterile rose water directly inside the eye eyeball—keep strictly on closed eyelids.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 5,
      allergyKeywords: ['rose'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-sunburn-aloe',
    mildCondition: 'Mild sunburn or minor heat rash',
    supportiveSuggestion: 'Cool clean running water compress followed by fresh pure inner Aloe Vera gel applied gently to unbroken skin',
    checkBeforeUse: 'Seek urgent care for blistering burns, large burn areas, or signs of skin infection.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 2,
      allergyKeywords: ['aloe'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-heat-kokum',
    mildCondition: 'Summer heat fatigue & mild dehydration',
    supportiveSuggestion: 'Chilled traditional Kokum-jeera sherbet or homemade Aam Panna with roasted cumin and black salt (less sugar)',
    checkBeforeUse: 'If dizzy, confused, hot dry skin, or no sweating in extreme heat (heatstroke), cool immediately and call 108/112.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 3,
      allergyKeywords: ['kokum', 'mango', 'cumin'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-toothache-clove',
    mildCondition: 'Temporary mild toothache comfort (until dentist visit)',
    supportiveSuggestion: 'Warm salt-water mouth rinse plus dabbing a tiny cotton bud moistened with 1 drop diluted clove oil (mixed in 1 tsp coconut oil) onto painful tooth only',
    checkBeforeUse: 'Pure clove oil burns gums if undiluted. Never use clove oil inside mouth in young children; book dental checkup promptly.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 10,
      allergyKeywords: ['clove', 'eugenol'],
      medicationInteractions: ['blood thinners', 'warfarin'],
    },
  },
  {
    id: 'rem-mouth-ulcer',
    mildCondition: 'Mild mouth canker sore irritation',
    supportiveSuggestion: 'Gentle cool baking-soda rinse (1/2 tsp in 1 cup lukewarm water, spit out) or dabbing a drop of clean coconut oil/ghee on ulcer; avoid spicy/acidic foods',
    checkBeforeUse: 'Spit out rinse—do not swallow high-salt or baking soda water if hypertensive. Any ulcer lasting > 2 weeks needs dental/medical exam.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 6,
      allergyKeywords: ['coconut'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-skin-oatmeal',
    mildCondition: 'Mild dry winter itching or insect-bite itch',
    supportiveSuggestion: 'Cool wet cloth compress followed by colloidal oatmeal paste (finely ground oats in cool water) left 10 minutes and rinsed gently',
    checkBeforeUse: 'Seek urgent care if hives appear with lip/eyelid swelling or trouble breathing (anaphylaxis).',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 1,
      allergyKeywords: ['oat', 'oats'],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-ear-steam',
    mildCondition: 'Mild altitude/cold ear fullness (outer comfort)',
    supportiveSuggestion: 'Yawn/swallow sips of water gently + place a warm dry cloth compress over the OUTER ear; NEVER pour hot oil or unprescribed drops inside ear canal',
    checkBeforeUse: 'Never insert cotton buds or liquid drops if eardrum perforation, fluid discharge, or severe pain is suspected.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 2,
      allergyKeywords: [],
      medicationInteractions: [],
    },
  },
  {
    id: 'rem-stress-anlom',
    mildCondition: 'Mild daytime stress & neck shoulder tension',
    supportiveSuggestion: '5 minutes of Anulom-Vilom (alternate nostril breathing) seated comfortably + gentle chin-to-chest & shoulder-roll stretches away from screens',
    checkBeforeUse: 'Breathe comfortably without forcing breath holds (Kumbhaka) if pregnant, hypertensive, or dizzy.',
    contraindications: {
      pregnancySafe: true,
      minAgeYears: 6,
      allergyKeywords: [],
      medicationInteractions: [],
    },
  },
];

// Fixed Sample Keyword Replies for AI Health Assistant (Per Spec)
export interface AssistantReplyPattern {
  keywords: string[];
  title: string;
  response: string;
  isDosingQuestion?: boolean;
}

export const SAMPLE_ASSISTANT_PATTERNS: AssistantReplyPattern[] = [
  {
    keywords: ['fever', 'temperature', 'pyrexia', 'crocin', 'paracetamol', 'calpol'],
    title: 'Fever & Paracetamol Information',
    response: 'Fever is a natural immune response to infection. Rest, hydration, and light cotton clothing are advised. Paracetamol is commonly used to reduce fever in adults and children according to weight-based dosing on the label. Never exceed maximum daily limits.',
    isDosingQuestion: false,
  },
  {
    keywords: ['cough', 'cold', 'sneezing', 'runny nose', 'congestion'],
    title: 'Common Cold & Respiratory Hygiene',
    response: 'Most colds are viral and resolve within 7 to 10 days with supportive fluids, rest, and warm saline rinses. Antibiotics do not treat viral colds. If you develop chest congestion or breathlessness, an in-person medical evaluation is necessary.',
    isDosingQuestion: false,
  },
  {
    keywords: ['headache', 'migraine', 'head ache', 'throbbing'],
    title: 'Mild Headache Guidance',
    response: 'Tension headaches often respond to hydration, restful sleep away from bright screens, and gentle neck stretching. If your headache is accompanied by fever, neck stiffness, numbness, or visual disturbances, consult a doctor immediately.',
    isDosingQuestion: false,
  },
  {
    keywords: ['diarrhea', 'loose motion', 'loose motions', 'stomach upset', 'vomiting', 'ors', 'dehydration'],
    title: 'Hydration & Gut Recovery',
    response: 'The primary goal in acute diarrhea is preventing dehydration using Oral Rehydration Salts (WHO formula) sipped slowly. Continue normal feeding with bland foods like khichdi and curd. Avoid sugary soft drinks.',
    isDosingQuestion: false,
  },
  {
    keywords: ['antibiotic', 'amoxicillin', 'azithromycin', 'infection'],
    title: 'Safe Antibiotic Usage',
    response: 'Antibiotics are powerful prescription medicines effective only against specific bacterial infections. They should always be taken under a doctor’s guidance and completed for the full prescribed duration to prevent antimicrobial resistance.',
    isDosingQuestion: false,
  },
  {
    keywords: ['dose', 'dosage', 'how many mg', 'how much', 'drops', 'syrup dose', 'calculate dose'],
    title: 'Dosing Guidance Protocol',
    response: 'Dosing must always follow the verified official product label or your doctor/pharmacist’s prescription based on age and body weight.',
    isDosingQuestion: true,
  },
];
