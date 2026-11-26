import React, { useState, useEffect, useRef } from 'react';
import type { ActiveTab } from './Header';
import {
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Film,
  BookOpen,
  Volume2,
  VolumeX,
  Stethoscope,
  Clock,
  Pill,
  ReceiptText,
  Truck,
  Globe,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Download,
  CheckCircle2,
} from 'lucide-react';

interface TourChapter {
  id: string;
  tab?: ActiveTab;
  subTab?: 'scanner' | 'compare' | 'wishlist' | 'combos';
  badge: string;
  title: string;
  tagline: string;
  highlights: string[];
  accentHex: string;
  secondaryHex: string;
  statLabel: string;
  statValue: string;
  sceneType:
    | 'doctors'
    | 'expiry'
    | 'compare'
    | 'billing'
    | 'delivery'
    | 'privacy'
    | 'languages'
    | 'arcade';
}

const TOUR_CHAPTERS: TourChapter[] = [
  {
    id: 'tour-doctors',
    tab: 'doctors',
    badge: '01 · Verified Doctors & 108/102 Ambulances',
    title: '1,600+ Doctors Across 32 Specialties',
    tagline: 'Instant consultation booking, live doctor consulting alerts, and external 108 / 102 Pregnancy Ambulance buttons.',
    highlights: [
      'Filter verified specialists across Cardiology, Pediatrics, OB/GYN, Dermatology, Ayurveda, and 27+ more.',
      'External Ambulance 108, Pregnancy Ambulance 102, 112 & Tele-MANAS 14416 sit permanently at the top.',
      'Whenever a patient signs in, on-duty doctors receive instant consulting notifications in the Doctor Portal.',
    ],
    accentHex: '#26336b',
    secondaryHex: '#4f64c2',
    statLabel: 'Medical Specialties',
    statValue: '32 Departments · 1,600+ Doctors',
    sceneType: 'doctors',
  },
  {
    id: 'tour-expiry',
    tab: 'expiryReminder',
    badge: '02 · Red Expiry Date Reminder Line',
    title: 'Expiry Date Reminder (Record or Upload Video)',
    tagline: 'Located on the red bar right under the Ambulance bar — separate from Medicines, Bag, and Tour.',
    highlights: [
      'Click the red "Expiry Date Reminder" bar anytime to open this standalone medicine safety screen.',
      'Make / record a live video using your camera OR upload an MP4/WebM/MOV video of your strip or bottle.',
      'Capture a snapshot frame, save batch & expiry date, and see Expired / Expiring Soon countdown alerts.',
    ],
    accentHex: '#b91c1c',
    secondaryHex: '#e11d48',
    statLabel: 'Video Safety Tool',
    statValue: 'Live Record + Upload Video',
    sceneType: 'expiry',
  },
  {
    id: 'tour-medicines',
    tab: 'medicines',
    subTab: 'compare',
    badge: '03 · Medicine Comparison & Composition',
    title: 'Side-by-Side Comparison + What It Is Made Up Of',
    tagline: 'Compare 2–4 Allopathic, Ayurvedic & Homeopathic medicines together with accurate dosage visuals.',
    highlights: [
      'Compare Allopathic vs Ayurvedic vs Homeopathic options side-by-side for Fever, Cough, Pain, or Acidity.',
      'Every medicine shows "What it is used for", exact "What it is made up of" salts/herbs, and lowest price.',
      'Barcode scanner & verified Tablet, Capsule, Syrup, Drops, Inhaler & Ointment visuals prevent mix-ups.',
    ],
    accentHex: '#1f5e7a',
    secondaryHex: '#0284c7',
    statLabel: 'Verified Formulary',
    statValue: '330+ Medicines · Side-by-Side',
    sceneType: 'compare',
  },
  {
    id: 'tour-billing',
    tab: 'medicines',
    subTab: 'compare',
    badge: '04 · Coupons, Bank Offers & GST Bill',
    title: 'Promo Coupons, Bank Card Offers & Instant GST Bill',
    tagline: 'Apply FREEDEL, health coupons, and HDFC/SBI/ICICI/Axis/RuPay bank card discounts with printable invoices.',
    highlights: [
      'Apply promo codes like FREEDEL (Free Delivery), AAROGYA15 (15% OFF), or HEALTH50 (₹50 OFF).',
      'Stack eligible Bank Card offers (HDFC, SBI, ICICI, Axis, RuPay) directly inside checkout.',
      'Generates a full itemized GST Pharmacy Bill (CGST + SGST breakup, Print Bill, and Download Bill).',
    ],
    accentHex: '#26336b',
    secondaryHex: '#8a4626',
    statLabel: 'Checkout & Billing',
    statValue: 'Coupons + Bank Cards + GST Bill',
    sceneType: 'billing',
  },
  {
    id: 'tour-delivery',
    tab: 'orders',
    badge: '05 · Logistics & Home Remedies',
    title: 'Live 6-Stage Delivery Tracker & Remedies',
    tagline: 'Track pharmacy packing to doorstep arrival alongside safety-checked Indian home remedies.',
    highlights: [
      'Interactive 6-stage pipeline: Order Placed, Confirmed, Packed, Dispatched, Out for Delivery, Delivered.',
      'Open any order invoice to review discounts, batch details, and live delivery status.',
      'Contraindication-checked Indian home remedies automatically block unsafe ingredients for infants or meds.',
    ],
    accentHex: '#0f766e',
    secondaryHex: '#14b8a6',
    statLabel: 'Order Transparency',
    statValue: '6-Stage Live Pharmacy Pipeline',
    sceneType: 'delivery',
  },
  {
    id: 'tour-privacy',
    tab: 'doctors',
    badge: '06 · Medical Privacy & Pregnancy Reminders',
    title: 'Privacy Shield & Missed Appointment Recovery',
    tagline: 'Keep diagnoses private on screen and never miss a pregnancy or doctor follow-up appointment.',
    highlights: [
      'Enable Medical Privacy Shield to hide sensitive conditions & profile details from onlookers.',
      'Pregnancy Mode creates prenatal checkup reminders and warns you immediately if a visit is missed.',
      'One-tap "Book Recovery Visit" reschedules missed appointments as Online Video, Clinic, or Home Visits.',
    ],
    accentHex: '#7c2d12',
    secondaryHex: '#ea580c',
    statLabel: 'Privacy & Care Sync',
    statValue: 'Privacy Shield + ANC Alerts',
    sceneType: 'privacy',
  },
  {
    id: 'tour-languages',
    tab: 'child',
    badge: '07 · 22+ Languages, Child & Senior Care',
    title: 'Multilingual Bharat Access & Age-Safe Dosing',
    tagline: 'Instant switching across 22+ Indian languages with Child weight-dosing & +20% Large Text for Seniors.',
    highlights: [
      'Switch between English, Hindi, Sanskrit, Urdu (RTL), Mewari, Punjabi, Marathi, Tamil, Bengali & more.',
      'Child Care enforces age & weight checks before calculating safe pediatric syrup/tablet doses.',
      'Elderly Care portal pairs +20% Large Text scaling with Light & Dark high-contrast themes.',
    ],
    accentHex: '#4338ca',
    secondaryHex: '#6366f1',
    statLabel: 'Inclusive Access',
    statValue: '22+ Languages · Child & Senior',
    sceneType: 'languages',
  },
  {
    id: 'tour-arcade',
    tab: 'stressGame',
    badge: '08 · Separate Portals & Wellness Arcade',
    title: 'Role-Isolated Portals & Wellness Arcade',
    tagline: 'Separate Patient & Doctor logins plus Wellness Arcade featuring self-tests, games, and guided yoga.',
    highlights: [
      'Doctor Login isolates clinical tele-command & backend tools strictly for verified doctors.',
      'Bag & Wishlist sit cleanly under the language bar for instant medicine ordering from any screen.',
      'Wellness Arcade blends an interactive Snellen Eye Test, 15 mindful focus games, and guided yoga.',
    ],
    accentHex: '#8a4626',
    secondaryHex: '#26336b',
    statLabel: 'Holistic Wellness',
    statValue: 'Eye Test · 15 Games · Guided Yoga',
    sceneType: 'arcade',
  },
];

interface PlatformTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (tab: ActiveTab, subTab?: 'scanner' | 'compare' | 'wishlist' | 'combos') => void;
  canNavigate?: boolean;
}

function drawChapterVisualMockup(
  ctx: CanvasRenderingContext2D,
  ch: TourChapter,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number
) {
  // Mockup device frame on the right half
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();

  // Top browser dots bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 8, w - 16, 22, 8);
  ctx.fill();
  ['#f87171', '#fbbf24', '#34d399'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x + 20 + i * 12, y + 19, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.fillText('AAROGYABHARAT LIVE PREVIEW', x + 64, y + 23);

  const cx = x + 14;
  const cy = y + 40;
  const cw = w - 28;

  if (ch.sceneType === 'doctors') {
    // Red 108/102 bar + 2 animated Doctor Cards
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('AMBULANCE: 108  |  PREGNANCY AMBULANCE: 102  |  112', cx + 8, cy + 16);

    [0, 1].forEach(i => {
      const cardY = cy + 34 + i * 54;
      const pulse = Math.sin(t * 2.5 + i) * 2;
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.roundRect(cx, cardY + pulse, cw, 46, 10);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(cx + 22, cardY + 23 + pulse, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(i === 0 ? 'Dr. Meera Kulkarni · OB/GYN' : 'Dr. Rajeshwar Sharma · GP', cx + 42, cardY + 20 + pulse);
      ctx.fillStyle = '#93c5fd';
      ctx.font = '10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Live SSE Consulting Alert Active · Book Slot', cx + 42, cardY + 35 + pulse);
    });
  } else if (ch.sceneType === 'expiry') {
    // Red Expiry Date Reminder line + Video Record Camera Viewfinder
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, 26, 7);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('EXPIRY DATE REMINDER · Make / Upload Video', cx + 10, cy + 17);

    // Camera viewfinder box
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx, cy + 34, cw, 78, 10);
    ctx.fill();
    ctx.stroke();

    // Blinking REC dot
    if (Math.sin(t * 5) > 0) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(cx + 16, cy + 50, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.fillText('REC 00:04 · RECORD OR UPLOAD VIDEO', cx + 26, cy + 53);

    // Animated medicine blister strip inside viewfinder
    const shift = Math.sin(t * 2) * 8;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(cx + 68 + shift, cy + 64, 130, 36, 6);
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.fillText('EXP: 2027-11-30', cx + 82 + shift, cy + 85);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✓ Batch BAT-8842 · Countdown Alert Armed', cx + 6, cy + 132);
  } else if (ch.sceneType === 'compare') {
    // Side-by-Side 3-column comparison table
    const cols = ['Allopathic', 'Ayurvedic', 'Homeopathic'];
    const meds = ['Paracetamol', 'Giloy Tab', 'Belladonna'];
    const prices = ['₹42', '₹120', '₹95'];
    const colW = (cw - 12) / 3;
    cols.forEach((sys, i) => {
      const bx = cx + i * (colW + 6);
      ctx.fillStyle = i === 0 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255,255,255,0.09)';
      ctx.beginPath();
      ctx.roundRect(bx, cy + 6, colW, 126, 10);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sys.toUpperCase(), bx + 8, cy + 24);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(meds[i], bx + 8, cy + 44, colW - 14);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '9.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Used for +', bx + 8, cy + 68);
      ctx.fillText('Made up of', bx + 8, cy + 82);
      ctx.fillStyle = i === 0 ? '#34d399' : '#e2e8f0';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillText(prices[i], bx + 8, cy + 114);
    });
  } else if (ch.sceneType === 'billing') {
    // Coupon badge + GST Invoice preview
    ctx.fillStyle = '#065f46';
    ctx.beginPath();
    ctx.roundRect(cx, cy + 4, cw, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#a7f3d0';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillText('COUPON: FREEDEL + HDFC10 BANK CARD', cx + 10, cy + 23);

    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.roundRect(cx, cy + 42, cw, 92, 10);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillText('AAROGYABHARAT TAX INVOICE', cx + 12, cy + 62);
    ctx.font = '10.5px "JetBrains Mono", monospace';
    ctx.fillText('Subtotal: ₹240  |  Savings: -₹61', cx + 12, cy + 82);
    ctx.fillText('CGST (6%) + SGST (6%) Included', cx + 12, cy + 100);
    ctx.fillStyle = '#991b1b';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText('TOTAL PAID: ₹179  [DOWNLOAD BILL]', cx + 12, cy + 122);
  } else if (ch.sceneType === 'delivery') {
    // 6-stage animated pipeline
    const stages = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out', 'Delivered'];
    const activeIdx = Math.floor((t * 1.5) % stages.length);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(cx + 12, cy + 48, cw - 24, 4);
    stages.forEach((label, i) => {
      const px = cx + 16 + (i * (cw - 32)) / (stages.length - 1);
      ctx.fillStyle = i <= activeIdx ? '#fbbf24' : '#475569';
      ctx.beginPath();
      ctx.arc(px, cy + 50, i === activeIdx ? 8 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i <= activeIdx ? '#ffffff' : '#94a3b8';
      ctx.font = '9px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(label, px - 14, cy + 72);
    });
    ctx.fillStyle = 'rgba(20, 184, 166, 0.25)';
    ctx.beginPath();
    ctx.roundRect(cx, cy + 90, cw, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#99f6e4';
    ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Home Remedies Safety Gate: Age & Allergy Checked ✓', cx + 10, cy + 116);
  } else if (ch.sceneType === 'privacy') {
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.roundRect(cx, cy + 6, cw, 52, 10);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('🔒 MEDICAL PRIVACY SHIELD: ACTIVE', cx + 12, cy + 28);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Sensitive diagnosis hidden on screen · Doctor-only sync', cx + 12, cy + 46);

    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.roundRect(cx, cy + 68, cw, 64, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PREGNANCY ANC REMINDER: 1 MISSED VISIT', cx + 12, cy + 90);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('[Book Recovery Clinic / Home / Video Visit →]', cx + 12, cy + 112);
  } else if (ch.sceneType === 'languages') {
    const langs = ['English', 'हिन्दी', 'संस्कृतम्', 'اردو', 'मेवाड़ी', 'ਪੰਜਾਬੀ', 'मराठी', 'தமிழ்'];
    langs.forEach((l, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const bx = cx + col * ((cw - 18) / 4 + 6);
      const by = cy + 8 + row * 42;
      ctx.fillStyle = (Math.floor(t * 2) % langs.length) === i ? '#fbbf24' : 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.roundRect(bx, by, (cw - 18) / 4, 34, 8);
      ctx.fill();
      ctx.fillStyle = (Math.floor(t * 2) % langs.length) === i ? '#1e1b4b' : '#ffffff';
      ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(l, bx + 8, by + 21);
    });
    ctx.fillStyle = '#a5b4fc';
    ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('22+ Languages · Child mg/kg Safety · +20% Large Text', cx + 4, cy + 116);
  } else {
    // Wellness Arcade + Separate Portals
    ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
    ctx.beginPath();
    ctx.roundRect(cx, cy + 6, cw, 56, 10);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('WELLNESS ARCADE', cx + 12, cy + 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = '10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Snellen Eye Check  ·  15 Focus Games  ·  Guided Yoga', cx + 12, cy + 48);

    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.roundRect(cx, cy + 72, cw, 56, 10);
    ctx.fill();
    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Separate Patient & Doctor Login Portals', cx + 12, cy + 95);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Live Patient-to-Doctor Notification + Bag & Wishlist', cx + 12, cy + 113);
  }

  ctx.restore();
}

export const PlatformTourModal: React.FC<PlatformTourModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  canNavigate = false,
}) => {
  const [mode, setMode] = useState<'video' | 'text'>('video');
  const [chapterIdx, setChapterIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);
  const [isExportingVideo, setIsExportingVideo] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chapterDurationMs = 6000;

  const activeChapter = TOUR_CHAPTERS[chapterIdx] || TOUR_CHAPTERS[0];

  // Auto-advance video tour timeline while playing
  useEffect(() => {
    if (!isOpen || mode !== 'video' || !isPlaying) return;
    const intervalMs = 80;
    const timer = window.setInterval(() => {
      setProgress(prev => {
        const next = prev + (intervalMs / chapterDurationMs) * 100;
        if (next >= 100) {
          setChapterIdx(c => (c + 1) % TOUR_CHAPTERS.length);
          return 0;
        }
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isOpen, mode, isPlaying]);

  // Optional Web Speech narration when toggled ON
  useEffect(() => {
    if (!isOpen || mode !== 'video' || !voiceEnabled) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const ch = TOUR_CHAPTERS[chapterIdx];
      const utter = new SpeechSynthesisUtterance(
        `${ch.title}. ${ch.tagline} ${ch.highlights[0]}`
      );
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isOpen, mode, voiceEnabled, chapterIdx]);

  // Animated HTML5 Canvas Video Renderer with Live UI Mockups
  useEffect(() => {
    if (!isOpen || mode !== 'video') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const drawFrame = (now: number) => {
      const t = (now - startTs) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      const ch = TOUR_CHAPTERS[chapterIdx];

      // Rich layered gradient backdrop
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.55, ch.accentHex);
      grad.addColorStop(1, '#1c1917');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Animated geometric ambient rings
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const radius = 85 + i * 50 + Math.sin(t * 1.4 + i) * 6;
        ctx.beginPath();
        ctx.arc(w - 135, 95, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 248, 243, ${0.08 - i * 0.02})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();

      // Top Brand + Chapter Pill
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.roundRect(28, 22, 330, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`AAROGYABHARAT VIDEO TOUR · ${ch.badge.toUpperCase()}`, 38, 39);

      // Live Playing Tag
      ctx.fillStyle = isPlaying ? '#34d399' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(w - 115, 35, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillText(isPlaying ? 'VIDEO PLAYING' : 'PAUSED', w - 103, 39);

      // Left Half: Chapter Title, Tagline, and Key Qualities
      const leftMaxW = 440;
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 23px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(ch.title, 28, 82, leftMaxW);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 12.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(ch.tagline, 28, 108, leftMaxW);

      ch.highlights.forEach((line, idx) => {
        const y = 148 + idx * 46;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.54)';
        ctx.beginPath();
        ctx.roundRect(28, y - 19, leftMaxW, 38, 10);
        ctx.fill();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(42, y - 1, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '500 11.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(line, 54, y + 3, leftMaxW - 34);
      });

      // Right Half: Animated Interactive UI Scene Mockup
      drawChapterVisualMockup(ctx, ch, 488, 66, 326, 204, t);

      // Footer Stat & Timeline Caption
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(
        `Chapter ${chapterIdx + 1} of ${TOUR_CHAPTERS.length} · ${ch.statValue}`,
        28,
        h - 18
      );

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, mode, chapterIdx, isPlaying]);

  const handleDownloadVideoTour = () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setExportStatus('Video export is unavailable in this browser. Watch the live video walkthrough right above.');
      return;
    }

    setExportStatus('Recording 16-second Video Tour clip across chapters...');
    setIsExportingVideo(true);
    setIsPlaying(true);
    setChapterIdx(0);
    setProgress(0);

    try {
      const stream = canvas.captureStream(24);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
        ? 'video/webm;codecs=vp8'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];

      recorder.ondataavailable = ev => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'AarogyaBharat-Video-Tour.webm';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        setIsExportingVideo(false);
        setExportStatus('Downloaded AarogyaBharat-Video-Tour.webm!');
      };

      recorder.start(300);

      // Step briskly through chapters for a complete 16s summary video
      const stepTimers: number[] = [];
      for (let i = 1; i < TOUR_CHAPTERS.length; i++) {
        stepTimers.push(
          window.setTimeout(() => {
            setChapterIdx(i);
            setProgress(0);
          }, i * 2000)
        );
      }
      window.setTimeout(() => {
        stepTimers.forEach(id => window.clearTimeout(id));
        if (recorder.state !== 'inactive') recorder.stop();
      }, TOUR_CHAPTERS.length * 2000);
    } catch {
      setIsExportingVideo(false);
      setExportStatus('Unable to export .webm file here. Play chapters directly in the Video Tour player.');
    }
  };

  if (!isOpen) return null;

  const getChapterIcon = (idx: number) => {
    switch (idx) {
      case 0:
        return <Stethoscope className="w-4 h-4" />;
      case 1:
        return <Clock className="w-4 h-4" />;
      case 2:
        return <Pill className="w-4 h-4" />;
      case 3:
        return <ReceiptText className="w-4 h-4" />;
      case 4:
        return <Truck className="w-4 h-4" />;
      case 5:
        return <ShieldCheck className="w-4 h-4" />;
      case 6:
        return <Globe className="w-4 h-4" />;
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="platform-tour-heading"
      data-testid="platform-tour-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-4xl rounded-3xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
        {/* Top Modal Header */}
        <div className="bg-[#f4ebd9] dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#26336b] text-white flex items-center justify-center shrink-0">
              {mode === 'video' ? <Film className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
            </div>
            <div>
              <h2
                id="platform-tour-heading"
                className="font-extrabold text-base sm:text-lg text-[#251b14] dark:text-white"
              >
                AarogyaBharat Video &amp; Feature Tour
              </h2>
              <p className="text-xs text-[#6b5344] dark:text-slate-400">
                Watch the animated visual Video Tour (with optional voice narration &amp; download) or browse the full Text Tour.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl p-1 bg-[#fbf8f3] dark:bg-[#0e1222] border border-[#dcccb3] dark:border-[#2c385f] text-xs font-bold">
              <button
                type="button"
                data-testid="tour-mode-video"
                onClick={() => setMode('video')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                  mode === 'video'
                    ? 'bg-[#26336b] text-white shadow-xs'
                    : 'text-[#5a4638] dark:text-slate-300'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>Video Tour</span>
              </button>
              <button
                type="button"
                data-testid="tour-mode-text"
                onClick={() => setMode('text')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                  mode === 'text'
                    ? 'bg-[#8a4626] text-white shadow-xs'
                    : 'text-[#5a4638] dark:text-slate-300'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Text Tour</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close platform tour"
              className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-xl hover:bg-[#e5d8c2] dark:hover:bg-[#232c4d]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {mode === 'video' ? (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-[#2c385f] shadow-lg bg-slate-950">
              <canvas
                ref={canvasRef}
                width={840}
                height={315}
                className="w-full h-auto block"
              />

              {/* Progress Bar */}
              <div className="h-1.5 w-full bg-slate-800">
                <div
                  className="h-full bg-amber-400 transition-all duration-100"
                  style={{ width: `${Math.min(100, progress)}%` }}
                />
              </div>

              {/* Player Controls Bar */}
              <div className="px-4 py-3 bg-[#0e1222] text-white flex flex-wrap items-center justify-between gap-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setChapterIdx(c => (c - 1 + TOUR_CHAPTERS.length) % TOUR_CHAPTERS.length);
                      setProgress(0);
                    }}
                    aria-label="Previous tour chapter"
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    data-testid="tour-play-pause-btn"
                    onClick={() => setIsPlaying(p => !p)}
                    className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#221912] font-bold flex items-center gap-1.5 transition"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isPlaying ? 'Pause' : 'Play Video Tour'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChapterIdx(c => (c + 1) % TOUR_CHAPTERS.length);
                      setProgress(0);
                    }}
                    aria-label="Next tour chapter"
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVoiceEnabled(v => !v)}
                    className={`px-3 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition ${
                      voiceEnabled
                        ? 'bg-sky-600/30 border-sky-400 text-sky-200'
                        : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    <span>{voiceEnabled ? 'Voice ON' : 'Voice Narration'}</span>
                  </button>

                  <button
                    type="button"
                    data-testid="download-video-tour-btn"
                    disabled={isExportingVideo}
                    onClick={handleDownloadVideoTour}
                    className="px-3 py-1.5 rounded-lg border border-emerald-400/50 bg-emerald-700/40 hover:bg-emerald-700/70 disabled:opacity-60 text-emerald-100 font-semibold flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isExportingVideo ? 'Saving Video...' : 'Save Tour Video (.webm)'}</span>
                  </button>

                  {canNavigate && activeChapter.tab && onNavigate && (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(activeChapter.tab!, activeChapter.subTab);
                        onClose();
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[#26336b] hover:bg-[#34458f] text-white font-bold flex items-center gap-1.5 transition"
                    >
                      <span>Open This Feature</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {exportStatus && (
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{exportStatus}</span>
              </div>
            )}

            {/* Chapter Selector Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TOUR_CHAPTERS.map((ch, idx) => {
                const isSelected = idx === chapterIdx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setChapterIdx(idx);
                      setProgress(0);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      isSelected
                        ? 'bg-[#edf0fb] dark:bg-[#1e2647] border-[#26336b] dark:border-indigo-400 shadow-xs'
                        : 'bg-[#fffdf9] dark:bg-[#181f36]/60 border-[#e2d5c0] dark:border-[#273154] hover:border-[#8a4626]'
                    }`}
                  >
                    <div className="text-[10px] font-bold text-[#8a4626] dark:text-amber-300 flex items-center gap-1">
                      {getChapterIcon(idx)}
                      <span className="truncate">{ch.badge}</span>
                    </div>
                    <div className="text-xs font-bold text-[#251b14] dark:text-white mt-0.5 truncate">
                      {ch.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Complete Text Tour */
          <div className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto" data-testid="text-tour-content">
            <div className="p-4 rounded-2xl bg-[#edf0fb] dark:bg-[#18203c] border border-[#bcc6ef] dark:border-[#323f6b] text-xs text-[#26336b] dark:text-indigo-200 leading-relaxed">
              <strong>Welcome to AarogyaBharat (Udaipur):</strong> Explore every core quality of the platform below — from verified specialist doctors, 108/102 ambulances, and the red video-enabled Expiry Date Reminder bar to medicine side-by-side comparison, coupons &amp; GST bills, medical privacy, and the Wellness Arcade.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TOUR_CHAPTERS.map((ch, idx) => (
                <div
                  key={ch.id}
                  className="p-4 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36]/70 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8a4626] dark:text-amber-300">
                        {getChapterIcon(idx)}
                        <span>{ch.badge}</span>
                      </span>
                      <span className="text-[10px] font-mono font-semibold text-[#26336b] dark:text-indigo-300">
                        {ch.statValue}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-sm text-[#251b14] dark:text-white">
                      {ch.title}
                    </h3>
                    <p className="text-xs text-[#5a4638] dark:text-slate-300">{ch.tagline}</p>
                    <ul className="space-y-1 text-xs text-[#6b5344] dark:text-slate-400 list-disc pl-4">
                      {ch.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>

                  {canNavigate && ch.tab && onNavigate && (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(ch.tab!, ch.subTab);
                        onClose();
                      }}
                      className="mt-2 self-start inline-flex items-center gap-1.5 text-xs font-bold text-[#26336b] dark:text-indigo-300 hover:underline"
                    >
                      <span>Jump to section</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
