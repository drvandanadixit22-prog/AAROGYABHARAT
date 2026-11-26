import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  Play,
  Trophy,
  Brain,
  Smile,
  Sparkles,
  Clock,
  Activity,
  Heart,
  Zap,
  Eye,
  Wind,
  ShieldCheck,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Volume2,
  VolumeX,
  Droplets,
  Moon,
  Utensils,
  Plus,
  Trash2,
  Search,
  X,
} from 'lucide-react';
import { Translations } from '../utils/translations';
import { getSectionText } from '../utils/uiSectionTranslations';

const YogaStudioPortal = lazy(() =>
  import('./YogaStudioPortal').then(m => ({ default: m.YogaStudioPortal }))
);

interface StressReliefGamePortalProps {
  t?: Translations;
  currentLanguage?: string;
}

interface GameItem {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: React.ReactNode;
  duration: string;
}

const ALL_GAMES: GameItem[] = [
  {
    id: 'game-1',
    title: '1. Focus Lotus Tapper',
    category: 'Concentration & Focus',
    description: 'Tap glowing lotus blossoms as they appear to test reaction time and clear mental fatigue.',
    icon: <Sparkles className="w-5 h-5 text-[#26336b] dark:text-indigo-300" />,
    duration: '60 sec',
  },
  {
    id: 'game-2',
    title: '2. Breathing Harmony 4-2-6',
    category: 'Stress Relief',
    description: 'Synchronize your breath with the expanding and contracting indigo-gold breathing ring.',
    icon: <Wind className="w-5 h-5 text-sky-600 dark:text-sky-300" />,
    duration: '2 min',
  },
  {
    id: 'game-3',
    title: '3. Memory Herb Match',
    category: 'Cognitive Test',
    description: 'Match pairs of traditional Ayurvedic medicinal herbs and plants to test short-term recall.',
    icon: <Brain className="w-5 h-5 text-[#8a4626] dark:text-amber-300" />,
    duration: '90 sec',
  },
  {
    id: 'game-4',
    title: '4. Reaction Speed Test',
    category: 'Reflex & Focus',
    description: 'Measure how quickly your brain responds when the indigo screen flashes burnished gold.',
    icon: <Zap className="w-5 h-5 text-amber-600 dark:text-amber-300" />,
    duration: '5 rounds',
  },
  {
    id: 'game-5',
    title: '5. Interactive Snellen & Visual Acuity Test',
    category: 'Side Self-Test',
    description: 'Fully interactive eye test! Identify tumbling E orientations or letter sharpness across 5 distance levels.',
    icon: <Eye className="w-5 h-5 text-[#26336b] dark:text-indigo-300" />,
    duration: '2 min',
  },
  {
    id: 'game-6',
    title: '6. Heart Rhythm Pulse Tap',
    category: 'Cardio Mindfulness',
    description: 'Tap along with a soothing 60 BPM resting pulse pacer to calm your nervous system.',
    icon: <Heart className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
    duration: '45 sec',
  },
  {
    id: 'game-7',
    title: '7. WHO-5 Emotional Balance Screener',
    category: 'Mental Wellness',
    description: 'Interactive 5-question self-assessment evaluating daily mood, vigor, and emotional clarity.',
    icon: <Smile className="w-5 h-5 text-sky-600 dark:text-sky-300" />,
    duration: '2 min',
  },
  {
    id: 'game-8',
    title: '8. Calming Water Ripple',
    category: 'Sensory Relaxation',
    description: 'Touch or click the serene pond canvas to create expanding indigo & gold water ripples.',
    icon: <Activity className="w-5 h-5 text-sky-700 dark:text-sky-300" />,
    duration: 'Unbounded',
  },
  {
    id: 'game-9',
    title: '9. Posture & Ergonomics Quiz',
    category: 'Physical Wellness',
    description: 'Evaluate your desk posture, spinal alignment, and ergonomic screen habits.',
    icon: <ShieldCheck className="w-5 h-5 text-[#26336b] dark:text-indigo-300" />,
    duration: '5 Qs',
  },
  {
    id: 'game-10',
    title: '10. Color-Word Stroop Test',
    category: 'Cognitive Control',
    description: 'Challenge your prefrontal cortex by identifying ink colors rather than written color words.',
    icon: <Brain className="w-5 h-5 text-indigo-600 dark:text-indigo-300" />,
    duration: '45 sec',
  },
  {
    id: 'game-11',
    title: '11. Sleep Quality & Circadian Check',
    category: 'Rest & Recovery',
    description: 'Assess sleep duration, late caffeine, evening screens, and bedroom darkness for REM recovery.',
    icon: <Moon className="w-5 h-5 text-indigo-700 dark:text-indigo-300" />,
    duration: '2 min',
  },
  {
    id: 'game-12',
    title: '12. 5-4-3-2-1 Grounding & Anxiety Relief',
    category: 'Anxiety Management',
    description: 'Interactive grounding checklist and calm meter to anchor your thoughts to the present.',
    icon: <Wind className="w-5 h-5 text-[#8a4626] dark:text-amber-300" />,
    duration: '1 min',
  },
  {
    id: 'game-13',
    title: '13. Hydration & Electrolyte Planner',
    category: 'Metabolic Health',
    description: 'Calculate optimal daily water intake based on climate heat, weight, and exercise minutes.',
    icon: <Droplets className="w-5 h-5 text-sky-600 dark:text-sky-300" />,
    duration: '1 min',
  },
  {
    id: 'game-14',
    title: '14. Symptom Urgency Matcher',
    category: 'Clinical Triage Quiz',
    description: 'Test your ability to distinguish routine home-care symptoms from 112/108 red flags.',
    icon: <ShieldCheck className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
    duration: '5 cases',
  },
  {
    id: 'game-15',
    title: '15. Indian Thali & Meal Macro Estimator',
    category: 'Dietary Guidance',
    description: 'Build your meal from 38+ Indian & global dishes (Paneer Sabzi, Pasta, Dal, Roti) or add your own custom foods.',
    icon: <Utensils className="w-5 h-5 text-[#8a4626] dark:text-amber-300" />,
    duration: 'Interactive',
  },
  {
    id: 'game-16',
    title: '16. Zen Soundscape Generator',
    category: 'Auditory Calm',
    description: 'Mix real WebAudio monsoon rain, soft breeze, and 432Hz singing bowl frequencies.',
    icon: <Volume2 className="w-5 h-5 text-[#26336b] dark:text-indigo-300" />,
    duration: 'Unbounded',
  },
];

const E_DIRECTIONS = ['UP', 'DOWN', 'LEFT', 'RIGHT'] as const;
type EDirection = typeof E_DIRECTIONS[number];

// Herb memory cards
const HERB_CARDS = [
  { key: 'ashwa', label: 'Ashwagandha', benefit: 'Stress adaptogen' },
  { key: 'tulsi', label: 'Tulsi Leaf', benefit: 'Respiratory support' },
  { key: 'brahmi', label: 'Brahmi', benefit: 'Memory & calm' },
  { key: 'haldi', label: 'Curcumin', benefit: 'Anti-inflammatory' },
  { key: 'amla', label: 'Amla Berry', benefit: 'Vitamin C tonic' },
  { key: 'giloy', label: 'Giloy Stem', benefit: 'Immune vitality' },
];

// Stroop colors (strictly zero green)
const STROOP_PALETTE = [
  { name: 'INDIGO', hex: '#26336b', darkHex: '#818cf8' },
  { name: 'CRIMSON', hex: '#be123c', darkHex: '#fb7185' },
  { name: 'GOLD', hex: '#b45309', darkHex: '#fbbf24' },
  { name: 'SKY', hex: '#0369a1', darkHex: '#38bdf8' },
  { name: 'VIOLET', hex: '#6d28d9', darkHex: '#a78bfa' },
] as const;

const POSTURE_QUIZ = [
  {
    q: 'Where should the top edge of your computer monitor sit?',
    opts: ['At or slightly below eye level', '45° below chin level', 'Well above head height'],
    correct: 0,
    why: 'Keeping the top third of your screen at eye level prevents forward-head cervical strain.',
  },
  {
    q: 'How often should you take a 20-second micro-break to look 20 feet away (20-20-20 rule)?',
    opts: ['Every 20 minutes', 'Once every 3 hours', 'Only at bedtime'],
    correct: 0,
    why: 'The 20-20-20 rule relaxes ciliary eye muscles and reduces digital asthenopia.',
  },
  {
    q: 'What is the ideal knee angle when seated upright in a desk chair?',
    opts: ['~90°–100° with feet flat on floor', 'Tightly tucked under the chair', 'Locked completely straight'],
    correct: 0,
    why: 'Feet flat on the floor with ~90° knees evenly distributes pelvic and lumbar load.',
  },
  {
    q: 'When holding a smartphone to read, how should you position it?',
    opts: ['Raise phone near chest/eye height', 'Drop chin down into chest', 'Hold overhead lying sideways'],
    correct: 0,
    why: 'Looking steeply downward adds up to 27 kg of leveraged force on cervical vertebrae.',
  },
];

const TRIAGE_CASES = [
  {
    caseText: 'Crushing center-chest pressure radiating to the left arm with cold sweats.',
    opts: ['Home rest & herbal tea', 'Routine clinic tomorrow', 'Emergency 112 / 108 Immediately'],
    correct: 2,
    note: 'Acute cardiac red-flag symptoms require immediate 112/108 ambulance dispatch.',
  },
  {
    caseText: 'Mild scratchy throat and clear runny nose for 1 day, breathing easily, normal fever 99.1°F.',
    opts: ['Emergency 112 / 108', 'Supportive hydration, warm saline gargles & monitor', 'Start leftover antibiotics'],
    correct: 1,
    note: 'Mild viral URTI without red flags benefits from rest, fluids, and avoiding unnecessary antibiotics.',
  },
  {
    caseText: 'Sudden one-sided facial droop, slurred speech, or arm weakness.',
    opts: ['Emergency 112 / 108 Immediately', 'Wait 24 hours to see', 'Take painkiller and nap'],
    correct: 0,
    note: 'FAST signs indicate possible stroke — every minute matters for emergency hospital care.',
  },
  {
    caseText: 'Child has 3 days of persistent high fever (>102°F), lethargy, and poor fluid intake.',
    opts: ['Prompt Pediatrician Consultation', 'Ignore until day 7', 'Adult aspirin tablet'],
    correct: 0,
    note: 'Persistent pediatric high fever or poor hydration requires timely medical evaluation (never give aspirin to children).',
  },
];

type ThaliCategory =
  | 'Sabzi & Curries'
  | 'Roti, Rice & Breakfast'
  | 'Pasta & Global'
  | 'Dairy, Protein & Drinks'
  | 'My Custom Foods';

interface ThaliFoodItem {
  id: string;
  name: string;
  category: ThaliCategory;
  kcal: number;
  protein: number;
  carbs: number;
  fiber: number;
  isCustom?: boolean;
}

const CUSTOM_THALI_STORAGE_KEY = 'aarogya_custom_thali_foods_v1';

const THALI_ITEMS: ThaliFoodItem[] = [
  // Sabzi & Curries
  { id: 'paneer-sabji', name: 'Paneer Ki Sabji / Matar Paneer (1 bowl)', category: 'Sabzi & Curries', kcal: 265, protein: 14, carbs: 12, fiber: 3 },
  { id: 'palak-paneer', name: 'Palak Paneer (1 bowl)', category: 'Sabzi & Curries', kcal: 240, protein: 14, carbs: 10, fiber: 4 },
  { id: 'kadai-paneer', name: 'Kadai / Shahi Paneer (1 bowl)', category: 'Sabzi & Curries', kcal: 310, protein: 13, carbs: 14, fiber: 2 },
  { id: 'dal', name: 'Toor / Moong Dal Bowl', category: 'Sabzi & Curries', kcal: 165, protein: 9, carbs: 26, fiber: 5 },
  { id: 'dal-makhani', name: 'Dal Makhani (1 bowl)', category: 'Sabzi & Curries', kcal: 270, protein: 10, carbs: 28, fiber: 6 },
  { id: 'rajma', name: 'Rajma Masala (1 bowl)', category: 'Sabzi & Curries', kcal: 210, protein: 11, carbs: 34, fiber: 7 },
  { id: 'chole', name: 'Chole / Chana Masala (1 bowl)', category: 'Sabzi & Curries', kcal: 225, protein: 10, carbs: 35, fiber: 7 },
  { id: 'sabzi', name: 'Seasonal Mixed Sabzi (1 bowl)', category: 'Sabzi & Curries', kcal: 110, protein: 3, carbs: 14, fiber: 4 },
  { id: 'aloo-gobi', name: 'Aloo Gobi Sabzi (1 bowl)', category: 'Sabzi & Curries', kcal: 145, protein: 3, carbs: 22, fiber: 4 },
  { id: 'bhindi', name: 'Bhindi Masala (1 bowl)', category: 'Sabzi & Curries', kcal: 125, protein: 3, carbs: 13, fiber: 5 },
  { id: 'baingan-bharta', name: 'Baingan Bharta (1 bowl)', category: 'Sabzi & Curries', kcal: 130, protein: 3, carbs: 15, fiber: 5 },
  { id: 'kadhi', name: 'Kadhi Pakora (1 bowl)', category: 'Sabzi & Curries', kcal: 190, protein: 6, carbs: 18, fiber: 2 },
  { id: 'egg-bhurji', name: 'Egg Bhurji / Curry (2 eggs)', category: 'Sabzi & Curries', kcal: 215, protein: 14, carbs: 6, fiber: 1 },
  { id: 'chicken-curry', name: 'Home-Style Chicken Curry (1 bowl)', category: 'Sabzi & Curries', kcal: 250, protein: 24, carbs: 8, fiber: 2 },

  // Roti, Rice & Breakfast
  { id: 'roti', name: '2 Whole Wheat Rotis', category: 'Roti, Rice & Breakfast', kcal: 210, protein: 7, carbs: 42, fiber: 6 },
  { id: 'paratha-plain', name: 'Plain Tawa Paratha (1 pc)', category: 'Roti, Rice & Breakfast', kcal: 190, protein: 4, carbs: 26, fiber: 3 },
  { id: 'aloo-paratha', name: 'Aloo Paratha (1 pc)', category: 'Roti, Rice & Breakfast', kcal: 275, protein: 6, carbs: 38, fiber: 4 },
  { id: 'rice', name: 'Steamed Jeera Rice (1 cup)', category: 'Roti, Rice & Breakfast', kcal: 185, protein: 4, carbs: 39, fiber: 1 },
  { id: 'khichdi', name: 'Moong Dal Khichdi (1 bowl)', category: 'Roti, Rice & Breakfast', kcal: 220, protein: 9, carbs: 36, fiber: 5 },
  { id: 'pulao', name: 'Vegetable Pulao (1 bowl)', category: 'Roti, Rice & Breakfast', kcal: 260, protein: 6, carbs: 44, fiber: 3 },
  { id: 'idli-sambar', name: 'Idli (2 pcs) + Sambar', category: 'Roti, Rice & Breakfast', kcal: 210, protein: 7, carbs: 38, fiber: 4 },
  { id: 'masala-dosa', name: 'Masala Dosa (1 pc) + Chutney', category: 'Roti, Rice & Breakfast', kcal: 290, protein: 7, carbs: 45, fiber: 4 },
  { id: 'poha', name: 'Kanda / Veg Poha (1 bowl)', category: 'Roti, Rice & Breakfast', kcal: 180, protein: 4, carbs: 34, fiber: 3 },
  { id: 'upma', name: 'Vegetable Suji Upma (1 bowl)', category: 'Roti, Rice & Breakfast', kcal: 195, protein: 5, carbs: 32, fiber: 4 },

  // Pasta & Global
  { id: 'pasta-red', name: 'Red Sauce / Masala Pasta (1 bowl)', category: 'Pasta & Global', kcal: 285, protein: 9, carbs: 48, fiber: 4 },
  { id: 'pasta-white', name: 'Creamy White Sauce Veg Pasta (1 bowl)', category: 'Pasta & Global', kcal: 370, protein: 11, carbs: 46, fiber: 3 },
  { id: 'pasta-wheat', name: 'Whole Wheat Veg Pasta (1 bowl)', category: 'Pasta & Global', kcal: 250, protein: 10, carbs: 42, fiber: 6 },
  { id: 'noodles', name: 'Veg Hakka Noodles (1 bowl)', category: 'Pasta & Global', kcal: 295, protein: 7, carbs: 48, fiber: 3 },
  { id: 'sandwich', name: 'Grilled Veg Sandwich (2 slices)', category: 'Pasta & Global', kcal: 240, protein: 8, carbs: 34, fiber: 4 },
  { id: 'sprouts-chaat', name: 'Sprouts & Chana Chaat (1 bowl)', category: 'Pasta & Global', kcal: 145, protein: 9, carbs: 22, fiber: 6 },
  { id: 'oats', name: 'Oats Porridge with Seeds (1 bowl)', category: 'Pasta & Global', kcal: 190, protein: 7, carbs: 29, fiber: 5 },

  // Dairy, Protein & Drinks
  { id: 'paneer', name: 'Grilled Paneer / Tofu (80g)', category: 'Dairy, Protein & Drinks', kcal: 195, protein: 14, carbs: 4, fiber: 0 },
  { id: 'curd', name: 'Fresh Dahi / Curd Bowl', category: 'Dairy, Protein & Drinks', kcal: 95, protein: 5, carbs: 7, fiber: 0 },
  { id: 'raita', name: 'Cucumber / Boondi Raita (1 bowl)', category: 'Dairy, Protein & Drinks', kcal: 105, protein: 5, carbs: 8, fiber: 1 },
  { id: 'salad', name: 'Kachumber Salad (Cucumber/Tomato)', category: 'Dairy, Protein & Drinks', kcal: 35, protein: 1, carbs: 7, fiber: 3 },
  { id: 'boiled-eggs', name: 'Boiled Eggs (2 pcs)', category: 'Dairy, Protein & Drinks', kcal: 155, protein: 13, carbs: 1, fiber: 0 },
  { id: 'chaas', name: 'Spiced Buttermilk (Chaas)', category: 'Dairy, Protein & Drinks', kcal: 55, protein: 3, carbs: 5, fiber: 0 },
  { id: 'chai', name: 'Masala Chai / Milk Coffee (1 cup)', category: 'Dairy, Protein & Drinks', kcal: 85, protein: 3, carbs: 10, fiber: 0 },
  { id: 'fruit-bowl', name: 'Fresh Mixed Fruit Bowl', category: 'Dairy, Protein & Drinks', kcal: 90, protein: 1, carbs: 22, fiber: 3 },
];

export const StressReliefGamePortal: React.FC<StressReliefGamePortalProps> = ({
  t,
  currentLanguage = 'en',
}) => {
  const st = getSectionText(currentLanguage);
  const [activeGameId, setActiveGameId] = useState<string>('game-5');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Game 5: Snellen Eye Test
  const [eyeLevel, setEyeLevel] = useState<number>(1);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [currentDirection, setCurrentDirection] = useState<EDirection>('UP');
  const [eyeResult, setEyeResult] = useState<string | null>(null);

  // Game 1: Lotus Tapper & shared timer
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [targetPosition, setTargetPosition] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [gameResult, setGameResult] = useState<{ score: number; focusScore: string } | null>(null);

  // Game 2: Breathing 4-2-6
  const [breathElapsedMs, setBreathElapsedMs] = useState<number>(0);
  const [breathCycles, setBreathCycles] = useState<number>(0);

  // Game 3: Memory Herb Match
  const [deck, setDeck] = useState<{ uid: number; key: string; label: string; benefit: string }[]>([]);
  const [flippedIdx, setFlippedIdx] = useState<number[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [memoryMoves, setMemoryMoves] = useState<number>(0);

  // Game 4: Reaction Speed Test
  const [reactionPhase, setReactionPhase] = useState<'idle' | 'waiting' | 'ready' | 'early' | 'done'>('idle');
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const reactionStartRef = useRef<number>(0);
  const reactionTimerRef = useRef<number | null>(null);

  // Game 6: Heart Rhythm Pulse Tap
  const [pulseBeatTick, setPulseBeatTick] = useState<number>(0);
  const [pulseTaps, setPulseTaps] = useState<number>(0);
  const [pulseOnBeatCount, setPulseOnBeatCount] = useState<number>(0);

  // Game 7: WHO-5 Emotional Balance
  const [whoAnswers, setWhoAnswers] = useState<number[]>([3, 3, 3, 3, 3]);

  // Game 8: Water Ripple Canvas
  const rippleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<{ x: number; y: number; r: number; alpha: number; color: string }[]>([]);
  const [rippleCount, setRippleCount] = useState<number>(0);

  // Game 9 & 14: Quiz index & score
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  // Game 10: Stroop Test
  const [stroopWordIdx, setStroopWordIdx] = useState<number>(0);
  const [stroopColorIdx, setStroopColorIdx] = useState<number>(1);
  const [stroopRounds, setStroopRounds] = useState<number>(0);

  // Game 11: Sleep Quality Check
  const [sleepHours, setSleepHours] = useState<number>(7.5);
  const [screensOffBeforeBed, setScreensOffBeforeBed] = useState<boolean>(true);
  const [lateCaffeine, setLateCaffeine] = useState<boolean>(false);
  const [coolDarkRoom, setCoolDarkRoom] = useState<boolean>(true);

  // Game 12: Anxiety Relief & 5-4-3-2-1 Grounding
  const [stressBefore, setStressBefore] = useState<number>(7);
  const [stressAfter, setStressAfter] = useState<number>(3);
  const [groundingChecks, setGroundingChecks] = useState<boolean[]>([false, false, false, false, false]);

  // Game 13: Hydration Planner
  const [hydroWeight, setHydroWeight] = useState<number>(65);
  const [hydroTempC, setHydroTempC] = useState<number>(34);
  const [hydroExerciseMin, setHydroExerciseMin] = useState<number>(30);
  const [glassesLogged, setGlassesLogged] = useState<number>(4);

  // Game 15: Indian Thali & Custom Meal Macro Estimator
  const [thaliQuantities, setThaliQuantities] = useState<Record<string, number>>({
    roti: 1,
    dal: 1,
    sabzi: 1,
    curd: 1,
  });
  const [customThaliItems, setCustomThaliItems] = useState<ThaliFoodItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(CUSTOM_THALI_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ThaliFoodItem[]) : [];
    } catch {
      return [];
    }
  });
  const [thaliSearch, setThaliSearch] = useState<string>('');
  const [thaliCategoryFilter, setThaliCategoryFilter] = useState<'All' | ThaliCategory>('All');
  const [showCustomFoodForm, setShowCustomFoodForm] = useState<boolean>(false);
  const [customFoodName, setCustomFoodName] = useState<string>('');
  const [customFoodServing, setCustomFoodServing] = useState<string>('1 bowl');
  const [customFoodKcal, setCustomFoodKcal] = useState<string>('220');
  const [customFoodProtein, setCustomFoodProtein] = useState<string>('8');
  const [customFoodCarbs, setCustomFoodCarbs] = useState<string>('26');
  const [customFoodFiber, setCustomFoodFiber] = useState<string>('3');
  const [customFoodError, setCustomFoodError] = useState<string | null>(null);

  // Game 16: Zen Soundscape WebAudio
  const [soundPlaying, setSoundPlaying] = useState<boolean>(false);
  const [rainLevel, setRainLevel] = useState<number>(0.45);
  const [breezeLevel, setBreezeLevel] = useState<number>(0.3);
  const [bowlLevel, setBowlLevel] = useState<number>(0.4);
  const zenCtxRef = useRef<AudioContext | null>(null);
  const zenNodesRef = useRef<{
    rainGain: GainNode;
    breezeGain: GainNode;
    bowlGain: GainNode;
    stops: (() => void)[];
  } | null>(null);

  const [arcadeSection, setArcadeSection] = useState<'games' | 'yoga'>('games');
  const selectedGame = ALL_GAMES.find(g => g.id === activeGameId) || ALL_GAMES[0];

  const stopZenAudio = () => {
    if (zenNodesRef.current) {
      zenNodesRef.current.stops.forEach(fn => {
        try {
          fn();
        } catch {
          // ignore
        }
      });
      zenNodesRef.current = null;
    }
    setSoundPlaying(false);
  };

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      stopZenAudio();
      if (zenCtxRef.current) {
        void zenCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Update Zen gains live
  useEffect(() => {
    if (!zenNodesRef.current || !zenCtxRef.current) return;
    const now = zenCtxRef.current.currentTime;
    zenNodesRef.current.rainGain.gain.setTargetAtTime(rainLevel * 0.25, now, 0.08);
    zenNodesRef.current.breezeGain.gain.setTargetAtTime(breezeLevel * 0.18, now, 0.08);
    zenNodesRef.current.bowlGain.gain.setTargetAtTime(bowlLevel * 0.16, now, 0.08);
  }, [rainLevel, breezeLevel, bowlLevel]);

  const toggleZenAudio = () => {
    if (soundPlaying) {
      stopZenAudio();
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = zenCtxRef.current || new AudioCtx();
      zenCtxRef.current = ctx;
      if (ctx.state === 'suspended') void ctx.resume();

      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        output[i] = (b0 + b1 + b2 + white * 0.05) * 0.4;
      }

      // 1. Rain (bandpass noise)
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = noiseBuffer;
      rainSrc.loop = true;
      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1100;
      const rainGain = ctx.createGain();
      rainGain.gain.value = rainLevel * 0.25;
      rainSrc.connect(rainFilter).connect(rainGain).connect(ctx.destination);
      rainSrc.start();

      // 2. Breeze (lowpass warm noise)
      const breezeSrc = ctx.createBufferSource();
      breezeSrc.buffer = noiseBuffer;
      breezeSrc.loop = true;
      const breezeFilter = ctx.createBiquadFilter();
      breezeFilter.type = 'lowpass';
      breezeFilter.frequency.value = 340;
      const breezeGain = ctx.createGain();
      breezeGain.gain.value = breezeLevel * 0.18;
      breezeSrc.connect(breezeFilter).connect(breezeGain).connect(ctx.destination);
      breezeSrc.start();

      // 3. 432Hz + 216Hz Singing Bowl drone
      const bowlOsc1 = ctx.createOscillator();
      const bowlOsc2 = ctx.createOscillator();
      bowlOsc1.type = 'sine';
      bowlOsc2.type = 'triangle';
      bowlOsc1.frequency.value = 216;
      bowlOsc2.frequency.value = 432;
      const bowlGain = ctx.createGain();
      bowlGain.gain.value = bowlLevel * 0.16;
      bowlOsc1.connect(bowlGain);
      bowlOsc2.connect(bowlGain);
      bowlGain.connect(ctx.destination);
      bowlOsc1.start();
      bowlOsc2.start();

      zenNodesRef.current = {
        rainGain,
        breezeGain,
        bowlGain,
        stops: [
          () => rainSrc.stop(),
          () => breezeSrc.stop(),
          () => bowlOsc1.stop(),
          () => bowlOsc2.stop(),
        ],
      };
      setSoundPlaying(true);
    } catch {
      // Ignore WebAudio error in restricted context
    }
  };

  // Shared countdown timer for timed games (Lotus game-1, Stroop game-10, Pulse game-6)
  useEffect(() => {
    if (!isPlaying) return;
    if (activeGameId !== 'game-1' && activeGameId !== 'game-10' && activeGameId !== 'game-6') return;

    const id = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsPlaying(false);
          setGameResult({
            score,
            focusScore: score >= 120 ? 'Sharp & Centered (94%)' : score >= 60 ? 'Steady Focus (82%)' : 'Calm Warm-up (70%)',
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, activeGameId, score]);

  // Breathing 4-2-6 loop
  useEffect(() => {
    if (activeGameId !== 'game-2' || !isPlaying) return;
    const start = Date.now();
    const id = window.setInterval(() => {
      const elapsed = Date.now() - start;
      setBreathElapsedMs(elapsed % 12000);
      setBreathCycles(Math.floor(elapsed / 12000));
    }, 80);
    return () => window.clearInterval(id);
  }, [activeGameId, isPlaying]);

  // Heart Pulse 60 BPM pacer loop
  useEffect(() => {
    if (activeGameId !== 'game-6' || !isPlaying) return;
    const id = window.setInterval(() => {
      setPulseBeatTick(Date.now() % 1000);
    }, 50);
    return () => window.clearInterval(id);
  }, [activeGameId, isPlaying]);

  // Water Ripple Canvas Animation (game-8)
  useEffect(() => {
    if (activeGameId !== 'game-8') return;
    const canvas = rippleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#13182b');
      grad.addColorStop(1, '#26336b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const next: typeof ripplesRef.current = [];
      for (const rip of ripplesRef.current) {
        rip.r += 1.6;
        rip.alpha *= 0.975;
        if (rip.alpha > 0.03) {
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
          ctx.strokeStyle = `${rip.color}${rip.alpha.toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          next.push(rip);
        }
      }
      ripplesRef.current = next;
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [activeGameId]);

  const spawnRipple = (clientX: number, clientY: number) => {
    const canvas = rippleCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const colors = ['rgba(56, 189, 248, ', 'rgba(251, 191, 36, ', 'rgba(165, 180, 252, '];
    ripplesRef.current.push({
      x,
      y,
      r: 6,
      alpha: 0.9,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
    setRippleCount(c => c + 1);
  };

  // Snellen E functions
  const spawnNewE = () => {
    const dirs: EDirection[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
    setCurrentDirection(dirs[Math.floor(Math.random() * dirs.length)]);
  };

  const startEyeTest = () => {
    setEyeLevel(1);
    setCorrectCount(0);
    setEyeResult(null);
    setIsPlaying(true);
    spawnNewE();
  };

  const handleEyeAnswer = (dir: EDirection) => {
    const newCorrect = dir === currentDirection ? correctCount + 1 : correctCount;
    setCorrectCount(newCorrect);
    if (eyeLevel < 5) {
      setEyeLevel(prev => prev + 1);
      spawnNewE();
    } else {
      setIsPlaying(false);
      if (newCorrect === 5) setEyeResult('20/20 Optimal Visual Acuity (Excellent Vision)');
      else if (newCorrect === 4) setEyeResult('20/25 Near-Normal Visual Acuity (Very Good)');
      else if (newCorrect === 3) setEyeResult('20/30 Mild Acuity Variation (Normal Variance)');
      else if (newCorrect === 2) setEyeResult('20/40 Moderate Acuity Variation');
      else setEyeResult('20/50 Clarity Variation (Optometrist Consultation Recommended)');
    }
  };

  // Memory Herb Deck Builder
  const startMemoryGame = () => {
    const doubled = [...HERB_CARDS, ...HERB_CARDS].map((c, idx) => ({ ...c, uid: idx }));
    for (let i = doubled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
    }
    setDeck(doubled);
    setFlippedIdx([]);
    setMatchedKeys([]);
    setMemoryMoves(0);
    setIsPlaying(true);
  };

  const handleFlipHerbCard = (idx: number) => {
    if (flippedIdx.length >= 2 || flippedIdx.includes(idx)) return;
    if (matchedKeys.includes(deck[idx].key)) return;
    const nextFlipped = [...flippedIdx, idx];
    setFlippedIdx(nextFlipped);

    if (nextFlipped.length === 2) {
      setMemoryMoves(m => m + 1);
      const [a, b] = nextFlipped;
      if (deck[a].key === deck[b].key) {
        const nextMatched = [...matchedKeys, deck[a].key];
        setMatchedKeys(nextMatched);
        setFlippedIdx([]);
      } else {
        window.setTimeout(() => setFlippedIdx([]), 700);
      }
    }
  };

  // Reaction Speed round
  const triggerReactionWait = () => {
    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    setReactionPhase('waiting');
    const delay = 1400 + Math.random() * 2400;
    reactionTimerRef.current = window.setTimeout(() => {
      reactionStartRef.current = performance.now();
      setReactionPhase('ready');
    }, delay);
  };

  const handleReactionTap = () => {
    if (reactionPhase === 'waiting') {
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      setReactionPhase('early');
    } else if (reactionPhase === 'ready') {
      const ms = Math.round(performance.now() - reactionStartRef.current);
      const next = [...reactionTimes, ms];
      setReactionTimes(next);
      if (next.length >= 5) {
        setReactionPhase('done');
      } else {
        triggerReactionWait();
      }
    }
  };

  // Stroop next prompt
  const nextStroopRound = () => {
    const w = Math.floor(Math.random() * STROOP_PALETTE.length);
    let c = Math.floor(Math.random() * STROOP_PALETTE.length);
    if (c === w) c = (w + 1) % STROOP_PALETTE.length;
    setStroopWordIdx(w);
    setStroopColorIdx(c);
  };

  const startActiveGame = () => {
    setGameResult(null);
    setEyeResult(null);
    if (activeGameId === 'game-5') {
      startEyeTest();
    } else if (activeGameId === 'game-1') {
      setScore(0);
      setStreak(0);
      setTimeLeft(60);
      setTargetPosition({ x: 50, y: 50 });
      setIsPlaying(true);
    } else if (activeGameId === 'game-2') {
      setBreathElapsedMs(0);
      setBreathCycles(0);
      setIsPlaying(true);
    } else if (activeGameId === 'game-3') {
      startMemoryGame();
    } else if (activeGameId === 'game-4') {
      setReactionTimes([]);
      triggerReactionWait();
    } else if (activeGameId === 'game-6') {
      setPulseTaps(0);
      setPulseOnBeatCount(0);
      setScore(0);
      setTimeLeft(45);
      setIsPlaying(true);
    } else if (activeGameId === 'game-9' || activeGameId === 'game-14') {
      setQuizIdx(0);
      setQuizScore(0);
      setQuizFeedback(null);
      setIsPlaying(true);
    } else if (activeGameId === 'game-10') {
      setScore(0);
      setStroopRounds(0);
      setTimeLeft(45);
      nextStroopRound();
      setIsPlaying(true);
    }
  };

  // Interactive panels that don't require pressing "Start" button first
  const isSelfContainedInteractive = [
    'game-7',
    'game-8',
    'game-11',
    'game-12',
    'game-13',
    'game-15',
    'game-16',
  ].includes(activeGameId);

  // Derived values
  const breathPhase =
    breathElapsedMs < 4000
      ? 'Slowly Inhale (4s)'
      : breathElapsedMs < 6000
      ? 'Gentle Hold (2s)'
      : 'Long Exhale (6s)';
  const breathScale =
    breathElapsedMs < 4000
      ? 1 + (breathElapsedMs / 4000) * 0.45
      : breathElapsedMs < 6000
      ? 1.45
      : 1.45 - ((breathElapsedMs - 6000) / 6000) * 0.45;

  const whoTotal = whoAnswers.reduce((a, b) => a + b, 0) * 4;
  const sleepScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        (sleepHours >= 7 && sleepHours <= 9 ? 45 : sleepHours >= 6 ? 30 : 15) +
          (screensOffBeforeBed ? 25 : 0) +
          (!lateCaffeine ? 15 : 0) +
          (coolDarkRoom ? 15 : 0)
      )
    )
  );
  const dailyWaterLiters = Math.max(
    1.8,
    Number((hydroWeight * 0.033 + (hydroTempC > 30 ? (hydroTempC - 30) * 0.04 : 0) + (hydroExerciseMin / 30) * 0.35).toFixed(1))
  );
  const recommendedGlasses = Math.round((dailyWaterLiters * 1000) / 250);

  const allThaliFoods: ThaliFoodItem[] = [...customThaliItems, ...THALI_ITEMS];

  const persistCustomFoods = (items: ThaliFoodItem[]) => {
    setCustomThaliItems(items);
    try {
      localStorage.setItem(CUSTOM_THALI_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  };

  const toggleThaliItem = (id: string) => {
    setThaliQuantities(prev => {
      if (prev[id]) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: 1 };
    });
  };

  const updateThaliQty = (id: string, delta: number) => {
    setThaliQuantities(prev => {
      const current = prev[id] || 0;
      const nextQty = current + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: Math.min(10, nextQty) };
    });
  };

  const handleAddCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customFoodName.trim();
    if (!trimmedName) {
      setCustomFoodError('Please enter a food name (e.g. Homemade Paneer Sabji or Pasta).');
      return;
    }
    const kcal = Math.max(0, Math.round(Number(customFoodKcal) || 0));
    const protein = Math.max(0, Math.round(Number(customFoodProtein) || 0));
    const carbs = Math.max(0, Math.round(Number(customFoodCarbs) || 0));
    const fiber = Math.max(0, Math.round(Number(customFoodFiber) || 0));

    const servingLabel = customFoodServing.trim();
    const displayName = servingLabel ? `${trimmedName} (${servingLabel})` : trimmedName;
    const newItem: ThaliFoodItem = {
      id: `custom-${Date.now()}`,
      name: displayName,
      category: 'My Custom Foods',
      kcal,
      protein,
      carbs,
      fiber,
      isCustom: true,
    };

    const nextCustom = [newItem, ...customThaliItems];
    persistCustomFoods(nextCustom);
    setThaliQuantities(prev => ({ ...prev, [newItem.id]: 1 }));
    setCustomFoodName('');
    setCustomFoodServing('1 bowl');
    setCustomFoodError(null);
    setShowCustomFoodForm(false);
  };

  const handleRemoveCustomFood = (id: string) => {
    persistCustomFoods(customThaliItems.filter(item => item.id !== id));
    setThaliQuantities(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const filteredThaliFoods = allThaliFoods.filter(item => {
    if (thaliCategoryFilter !== 'All' && item.category !== thaliCategoryFilter) return false;
    const q = thaliSearch.trim().toLowerCase();
    if (!q) return true;
    return item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
  });

  const selectedThaliEntries = allThaliFoods
    .filter(item => (thaliQuantities[item.id] ?? 0) > 0)
    .map(item => ({ item, qty: thaliQuantities[item.id] }));

  const thaliTotals = selectedThaliEntries.reduce(
    (acc, { item, qty }) => ({
      kcal: acc.kcal + item.kcal * qty,
      protein: acc.protein + item.protein * qty,
      carbs: acc.carbs + item.carbs * qty,
      fiber: acc.fiber + item.fiber * qty,
    }),
    { kcal: 0, protein: 0, carbs: 0, fiber: 0 }
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto" data-testid="stress-relief-portal">
      {/* Hero Header */}
      <div className="bg-linear-to-br from-[#26336b] via-[#1b2452] to-[#3d2316] text-[#fbf8f3] rounded-3xl p-6 sm:p-8 shadow-lg border border-[#323f6b] relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-indigo-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-amber-200 text-xs font-bold uppercase tracking-wider border border-white/25">
            <Eye className="w-3.5 h-3.5" />
            <span>{st.stressPortalBadge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {st.stressPortalTitle}
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100 font-light leading-relaxed">
            {st.stressPortalSub}
          </p>

          {/* Wellness Arcade Mode Switcher: Games & Self-Tests vs Guided Yoga */}
          <div className="pt-1 inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-black/25 border border-white/15 text-xs font-bold">
            <button
              type="button"
              data-testid="arcade-tab-games"
              onClick={() => setArcadeSection('games')}
              className={`px-4 py-2 rounded-lg transition flex items-center gap-1.5 ${
                arcadeSection === 'games'
                  ? 'bg-[#fbf8f3] text-[#26336b] shadow-xs'
                  : 'text-indigo-100 hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Mindful Games &amp; Self-Tests (16)</span>
            </button>
            <button
              type="button"
              data-testid="arcade-tab-yoga"
              onClick={() => setArcadeSection('yoga')}
              className={`px-4 py-2 rounded-lg transition flex items-center gap-1.5 ${
                arcadeSection === 'yoga'
                  ? 'bg-amber-400 text-[#221912] shadow-xs'
                  : 'text-indigo-100 hover:bg-white/10'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Guided Yoga &amp; Breathwork</span>
            </button>
          </div>
        </div>
      </div>

      {arcadeSection === 'yoga' ? (
        <Suspense
          fallback={
            <div className="p-8 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] text-xs text-[#6b5344]">
              Loading Guided Yoga section...
            </div>
          }
        >
          <YogaStudioPortal currentLanguage={currentLanguage} t={t} />
        </Suspense>
      ) : (
        <>
          {/* 16 Games Grid Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ALL_GAMES.map(game => {
          const isSelected = activeGameId === game.id;
          return (
            <button
              key={game.id}
              type="button"
              data-testid={`game-card-${game.id}`}
              onClick={() => {
                setActiveGameId(game.id);
                setIsPlaying(false);
                setGameResult(null);
                setEyeResult(null);
                setReactionPhase('idle');
                setQuizIdx(0);
                setQuizFeedback(null);
                if (game.id !== 'game-16' && soundPlaying) {
                  stopZenAudio();
                }
              }}
              className={`p-4 rounded-2xl border text-left transition space-y-2.5 flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#edf0fb] dark:bg-[#1e2647] border-[#26336b] dark:border-indigo-400 shadow-md ring-2 ring-[#26336b]/25'
                  : 'bg-[#fffdf9] dark:bg-[#13182b] border-[#e2d5c0] dark:border-[#273154] text-[#221912] dark:text-[#f5efe2] hover:border-[#26336b]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#0e1222] shadow-xs flex items-center justify-center shrink-0 border border-[#e2d5c0] dark:border-[#273154]">
                  {game.icon}
                </div>
                <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#f4ebd9] dark:bg-[#181f36] text-[#8a4626] dark:text-amber-200 border border-[#e2d5c0] dark:border-[#273154]">
                  {game.duration}
                </span>
              </div>

              <div>
                <div className="text-[10px] uppercase font-bold tracking-wider text-[#8a4626] dark:text-amber-300">
                  {game.category}
                </div>
                <h3 className="font-bold text-sm text-[#26336b] dark:text-white mt-0.5">
                  {game.title}
                </h3>
                <p className="text-xs text-[#5d473a] dark:text-stone-300 font-light mt-1 line-clamp-2">
                  {game.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Game Arena */}
      <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e2d5c0] dark:border-[#273154] pb-4">
          <div>
            <div className="text-xs font-bold text-[#8a4626] dark:text-amber-300 uppercase tracking-wider">
              {selectedGame.category}
            </div>
            <h2 className="text-xl font-bold text-[#26336b] dark:text-white">
              {selectedGame.title}
            </h2>
            <p className="text-xs text-[#5d473a] dark:text-stone-300 mt-0.5">
              {selectedGame.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isPlaying && (activeGameId === 'game-1' || activeGameId === 'game-6' || activeGameId === 'game-10') && (
              <div className="flex items-center gap-2 text-xs font-mono font-bold">
                <span className="px-3 py-1.5 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] text-[#8a4626] dark:text-amber-200 border border-[#e2d5c0] dark:border-[#273154]">
                  {timeLeft}s
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-200 border border-[#b7c2ef] dark:border-[#3c4a7d]">
                  Score: {score}
                </span>
              </div>
            )}

            {!isSelfContainedInteractive && !isPlaying && (
              <button
                type="button"
                onClick={startActiveGame}
                className="px-6 py-2.5 bg-[#26336b] hover:bg-[#1d2754] text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition active:scale-95"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>{gameResult || eyeResult || reactionPhase === 'done' ? st.playAgainBtn : st.startTestBtn}</span>
              </button>
            )}

            {isPlaying && activeGameId === 'game-2' && (
              <button
                type="button"
                onClick={() => setIsPlaying(false)}
                className="px-4 py-2 bg-[#8a4626] hover:bg-[#70371c] text-white font-bold text-xs rounded-xl"
              >
                Pause
              </button>
            )}
          </div>
        </div>

        {/* Playfield Container */}
        <div className="relative w-full min-h-[340px] rounded-2xl bg-[#fbf8f3] dark:bg-[#0e1222] border-2 border-dashed border-[#c7d2f0] dark:border-[#323f6b] overflow-hidden flex flex-col items-center justify-center p-4 sm:p-6">
          {/* GAME 5: SNELLEN EYE TEST */}
          {activeGameId === 'game-5' && !isPlaying && !eyeResult && (
            <div className="text-center space-y-3 p-6 max-w-sm">
              <div className="w-14 h-14 rounded-2xl bg-[#edf0fb] dark:bg-[#1e2647] text-[#26336b] dark:text-indigo-300 mx-auto flex items-center justify-center border border-[#b7c2ef] dark:border-[#3c4a7d]">
                <Eye className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-base text-[#26336b] dark:text-white">{st.eyeTestName}</h3>
              <p className="text-xs text-[#5d473a] dark:text-stone-300">{st.eyeTestDesc}</p>
            </div>
          )}

          {activeGameId === 'game-5' && isPlaying && (
            <div className="text-center space-y-6">
              <div className="text-xs font-bold font-mono text-[#26336b] dark:text-indigo-300">
                Round {eyeLevel} / 5 · Correct: {correctCount}
              </div>
              <div
                className="font-extrabold text-[#26336b] dark:text-white font-mono select-none"
                style={{
                  fontSize: `${Math.max(28, 80 - eyeLevel * 12)}px`,
                  transform:
                    currentDirection === 'UP'
                      ? 'rotate(0deg)'
                      : currentDirection === 'RIGHT'
                      ? 'rotate(90deg)'
                      : currentDirection === 'DOWN'
                      ? 'rotate(180deg)'
                      : 'rotate(270deg)',
                }}
              >
                E
              </div>
              <div className="text-xs font-semibold text-[#5d473a] dark:text-slate-300">{st.eyeTestPrompt}</div>
              <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                <button type="button" onClick={() => handleEyeAnswer('UP')} className="p-3 bg-[#26336b] text-white rounded-xl font-bold flex items-center justify-center gap-1 hover:bg-[#1d2754]">
                  <ArrowUp className="w-4 h-4" /> UP
                </button>
                <button type="button" onClick={() => handleEyeAnswer('DOWN')} className="p-3 bg-[#26336b] text-white rounded-xl font-bold flex items-center justify-center gap-1 hover:bg-[#1d2754]">
                  <ArrowDown className="w-4 h-4" /> DOWN
                </button>
                <button type="button" onClick={() => handleEyeAnswer('LEFT')} className="p-3 bg-[#26336b] text-white rounded-xl font-bold flex items-center justify-center gap-1 hover:bg-[#1d2754]">
                  <ArrowLeft className="w-4 h-4" /> LEFT
                </button>
                <button type="button" onClick={() => handleEyeAnswer('RIGHT')} className="p-3 bg-[#26336b] text-white rounded-xl font-bold flex items-center justify-center gap-1 hover:bg-[#1d2754]">
                  <ArrowRight className="w-4 h-4" /> RIGHT
                </button>
              </div>
            </div>
          )}

          {activeGameId === 'game-5' && eyeResult && !isPlaying && (
            <div className="text-center space-y-4 p-6 max-w-lg bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl shadow-xl border border-[#e2d5c0] dark:border-[#273154] mx-auto">
              <div className="w-16 h-16 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 mx-auto flex items-center justify-center border border-sky-200 dark:border-sky-800">
                <Eye className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#26336b] dark:text-white">{st.eyeTestResultsTitle}</h3>
              <div className="p-3 rounded-xl bg-[#edf0fb] dark:bg-[#1e2647] border border-[#b7c2ef] dark:border-[#3c4a7d] text-sm font-bold text-[#26336b] dark:text-indigo-200">
                {eyeResult}
              </div>
              <div className="text-left bg-[#f4ebd9]/50 dark:bg-[#181f36] p-4 rounded-xl border border-[#e2d5c0] dark:border-[#273154] space-y-2 text-xs text-[#5d473a] dark:text-stone-300">
                <p className="font-bold text-[#26336b] dark:text-indigo-200">{st.snellenExplainTitle}</p>
                <p>{st.snellenExplainBody1}</p>
                <p>{st.snellenExplainBody2}</p>
              </div>
              <button type="button" onClick={startEyeTest} className="px-6 py-2.5 bg-[#26336b] text-white text-xs font-semibold rounded-xl shadow-xs hover:bg-[#1d2754]">
                {st.retestVisionBtn}
              </button>
            </div>
          )}

          {/* GAME 1: FOCUS LOTUS TAPPER */}
          {activeGameId === 'game-1' && !isPlaying && !gameResult && (
            <div className="text-center space-y-2 max-w-sm">
              <Sparkles className="w-10 h-10 text-[#26336b] dark:text-indigo-300 mx-auto" />
              <div className="font-bold text-base text-[#26336b] dark:text-white">Focus Lotus Tapper</div>
              <p className="text-xs text-[#5d473a] dark:text-slate-300">Tap glowing lotuses as quickly as you can for 60 seconds.</p>
            </div>
          )}
          {activeGameId === 'game-1' && isPlaying && (
            <div className="relative w-full h-72">
              <button
                type="button"
                onClick={() => {
                  setScore(s => s + 10);
                  setStreak(stCount => stCount + 1);
                  setTargetPosition({
                    x: Math.floor(Math.random() * 76) + 12,
                    y: Math.floor(Math.random() * 72) + 14,
                  });
                }}
                style={{ top: `${targetPosition.y}%`, left: `${targetPosition.x}%` }}
                className="absolute w-16 h-16 rounded-full bg-linear-to-tr from-[#26336b] to-[#8a4626] text-white shadow-xl flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2 hover:scale-110 active:scale-95 transition-transform cursor-pointer border-2 border-amber-300/60"
              >
                <Sparkles className="w-7 h-7 text-amber-200" />
              </button>
              <div className="absolute bottom-2 left-2 text-[11px] font-mono font-bold text-[#8a4626] dark:text-amber-300">
                Streak: {streak}x
              </div>
            </div>
          )}

          {/* GAME 2: BREATHING HARMONY 4-2-6 */}
          {activeGameId === 'game-2' && (
            <div className="text-center space-y-5">
              <div className="relative flex items-center justify-center h-44">
                <div
                  style={{ transform: `scale(${isPlaying ? breathScale : 1})` }}
                  className="w-28 h-28 rounded-full bg-linear-to-tr from-[#26336b] to-sky-600 text-white flex flex-col items-center justify-center shadow-lg border-4 border-amber-300/60 transition-transform duration-150"
                >
                  <Wind className="w-7 h-7" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-base font-extrabold text-[#26336b] dark:text-indigo-200">
                  {isPlaying ? breathPhase : 'Press Start Test to begin 4-2-6 Rhythm'}
                </div>
                <div className="text-xs font-mono text-[#6d5948] dark:text-slate-400">
                  Completed Cycles: {breathCycles}
                </div>
              </div>
            </div>
          )}

          {/* GAME 3: 12-CARD HERB MEMORY MATCH */}
          {activeGameId === 'game-3' && !isPlaying && (
            <div className="text-center space-y-2 max-w-sm">
              <Brain className="w-10 h-10 text-[#8a4626] dark:text-amber-300 mx-auto" />
              <div className="font-bold text-base text-[#26336b] dark:text-white">Ayurvedic Herb Memory Match</div>
              <p className="text-xs text-[#5d473a] dark:text-slate-300">Flip two cards at a time to match all 6 medicinal herb pairs.</p>
            </div>
          )}
          {activeGameId === 'game-3' && isPlaying && (
            <div className="w-full max-w-lg space-y-4">
              <div className="flex justify-between text-xs font-mono font-bold text-[#26336b] dark:text-indigo-300">
                <span>Matched: {matchedKeys.length} / {HERB_CARDS.length}</span>
                <span>Moves: {memoryMoves}</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {deck.map((card, idx) => {
                  const isOpen = flippedIdx.includes(idx) || matchedKeys.includes(card.key);
                  const isMatched = matchedKeys.includes(card.key);
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      onClick={() => handleFlipHerbCard(idx)}
                      className={`h-20 rounded-xl border p-2 text-center transition flex flex-col items-center justify-center ${
                        isMatched
                          ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 text-sky-900 dark:text-sky-200 font-bold'
                          : isOpen
                          ? 'bg-[#edf0fb] dark:bg-[#1e2647] border-[#26336b] text-[#26336b] dark:text-white font-bold'
                          : 'bg-[#26336b] hover:bg-[#1d2754] border-[#323f6b] text-amber-200 font-semibold'
                      }`}
                    >
                      {isOpen ? (
                        <>
                          <span className="text-xs leading-tight">{card.label}</span>
                          <span className="text-[9px] opacity-75">{card.benefit}</span>
                        </>
                      ) : (
                        <Sparkles className="w-5 h-5 opacity-75" />
                      )}
                    </button>
                  );
                })}
              </div>
              {matchedKeys.length === HERB_CARDS.length && (
                <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-xs font-bold text-sky-900 dark:text-sky-200 flex items-center justify-between">
                  <span>All 6 herb pairs matched in {memoryMoves} moves!</span>
                  <button type="button" onClick={startMemoryGame} className="px-3 py-1 bg-[#26336b] text-white rounded-lg">
                    Play Again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* GAME 4: REACTION SPEED TEST */}
          {activeGameId === 'game-4' && (
            <div className="w-full max-w-md text-center space-y-4">
              {reactionPhase === 'idle' && (
                <p className="text-xs text-[#5d473a] dark:text-slate-300">
                  Press Start Test above. Wait until the box turns <strong>Burnished Gold</strong>, then tap immediately!
                </p>
              )}
              {(reactionPhase === 'waiting' || reactionPhase === 'ready' || reactionPhase === 'early') && (
                <button
                  type="button"
                  onClick={handleReactionTap}
                  className={`w-full h-52 rounded-2xl font-extrabold text-lg shadow-lg transition flex flex-col items-center justify-center gap-2 ${
                    reactionPhase === 'ready'
                      ? 'bg-amber-400 text-[#221912]'
                      : reactionPhase === 'early'
                      ? 'bg-rose-700 text-white'
                      : 'bg-[#26336b] text-white'
                  }`}
                >
                  {reactionPhase === 'waiting' && <span>Wait for Burnished Gold...</span>}
                  {reactionPhase === 'ready' && <span>TAP NOW!</span>}
                  {reactionPhase === 'early' && <span>Too soon! Wait for gold.</span>}
                  <span className="text-xs font-mono opacity-80">Round {reactionTimes.length + 1} of 5</span>
                </button>
              )}
              {reactionPhase === 'early' && (
                <button type="button" onClick={triggerReactionWait} className="px-4 py-2 bg-[#26336b] text-white text-xs font-bold rounded-xl">
                  Retry Round
                </button>
              )}
              {reactionPhase === 'done' && (
                <div className="p-5 rounded-2xl bg-[#edf0fb] dark:bg-[#1e2647] border border-[#b7c2ef] dark:border-[#3c4a7d] space-y-2">
                  <div className="text-xs font-bold uppercase text-[#8a4626] dark:text-amber-300">Average Reaction Time</div>
                  <div className="text-3xl font-extrabold font-mono text-[#26336b] dark:text-white">
                    {Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)} ms
                  </div>
                  <div className="text-[11px] font-mono text-[#5d473a] dark:text-slate-300">
                    Trials: {reactionTimes.map(r => `${r}ms`).join(' · ')}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* GAME 6: HEART RHYTHM PULSE TAP */}
          {activeGameId === 'game-6' && (
            <div className="text-center space-y-4">
              {!isPlaying && !gameResult ? (
                <p className="text-xs text-[#5d473a] dark:text-slate-300 max-w-sm">
                  Press Start Test and tap the heart every time it expands at a calm 60 BPM resting rhythm.
                </p>
              ) : isPlaying ? (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => {
                      const onBeat = pulseBeatTick < 260 || pulseBeatTick > 740;
                      setPulseTaps(p => p + 1);
                      if (onBeat) {
                        setPulseOnBeatCount(c => c + 1);
                        setScore(s => s + 15);
                      } else {
                        setScore(s => s + 5);
                      }
                    }}
                    style={{ transform: `scale(${pulseBeatTick < 220 ? 1.18 : 1})` }}
                    className="w-28 h-28 rounded-full bg-linear-to-tr from-rose-700 to-[#8a4626] text-white shadow-xl flex items-center justify-center mx-auto transition-transform duration-100 border-4 border-amber-200/60"
                  >
                    <Heart className="w-10 h-10 fill-white" />
                  </button>
                  <div className="text-xs font-mono text-[#26336b] dark:text-indigo-200">
                    Taps: {pulseTaps} · On-Beat Sync: {pulseOnBeatCount}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* GAME 7: WHO-5 EMOTIONAL BALANCE SCREENER */}
          {activeGameId === 'game-7' && (
            <div className="w-full max-w-2xl space-y-3 text-xs">
              {[
                'I have felt cheerful and in good spirits',
                'I have felt calm and relaxed',
                'I have felt active and vigorous',
                'I woke up feeling fresh and rested',
                'My daily life has been filled with things that interest me',
              ].map((prompt, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="font-semibold text-[#221912] dark:text-slate-200">{idx + 1}. {prompt}</span>
                  <select
                    value={whoAnswers[idx]}
                    onChange={e => {
                      const next = [...whoAnswers];
                      next[idx] = Number(e.target.value);
                      setWhoAnswers(next);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#181f36] font-semibold"
                  >
                    <option value={5}>All of the time (5)</option>
                    <option value={4}>Most of the time (4)</option>
                    <option value={3}>More than half (3)</option>
                    <option value={2}>Less than half (2)</option>
                    <option value={1}>Some of the time (1)</option>
                    <option value={0}>At no time (0)</option>
                  </select>
                </div>
              ))}
              <div className="p-4 rounded-xl bg-[#edf0fb] dark:bg-[#1e2647] border border-[#b7c2ef] dark:border-[#3c4a7d] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#26336b] dark:text-indigo-200 text-sm">WHO-5 Well-Being Index: <span className="font-mono">{whoTotal}/100</span></div>
                  <div className="text-[11px] text-[#5d473a] dark:text-slate-300">
                    {whoTotal >= 52
                      ? 'Healthy emotional vitality. Maintain sleep and daily mindfulness.'
                      : 'Low emotional score (< 52). Consider speaking with a doctor or calling Tele-MANAS 14416.'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* GAME 8: INTERACTIVE CALMING WATER RIPPLE CANVAS */}
          {activeGameId === 'game-8' && (
            <div className="w-full max-w-2xl space-y-2 text-center">
              <canvas
                ref={rippleCanvasRef}
                width={640}
                height={240}
                onClick={e => spawnRipple(e.clientX, e.clientY)}
                onMouseMove={e => {
                  if (e.buttons === 1) spawnRipple(e.clientX, e.clientY);
                }}
                className="w-full h-56 rounded-2xl cursor-crosshair border border-[#323f6b] shadow-inner"
              />
              <div className="text-xs font-mono text-[#6d5948] dark:text-slate-400">
                Click or drag across the midnight indigo water to emit ripples · Ripples created: {rippleCount}
              </div>
            </div>
          )}

          {/* GAME 9: POSTURE QUIZ & GAME 14: TRIAGE MATCHER */}
          {(activeGameId === 'game-9' || activeGameId === 'game-14') && (
            <div className="w-full max-w-lg space-y-4 text-xs">
              {!isPlaying ? (
                <div className="text-center space-y-2">
                  <ShieldCheck className="w-10 h-10 text-[#26336b] dark:text-indigo-300 mx-auto" />
                  <p className="text-[#5d473a] dark:text-slate-300">Press Start Test above to begin interactive scenarios.</p>
                </div>
              ) : (() => {
                const bank = activeGameId === 'game-9' ? POSTURE_QUIZ : TRIAGE_CASES;
                const item = bank[quizIdx];
                if (!item) {
                  return (
                    <div className="p-5 rounded-2xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] text-center space-y-3">
                      <CheckCircle2 className="w-10 h-10 text-sky-600 mx-auto" />
                      <div className="text-base font-bold text-[#26336b] dark:text-white">
                        Score: {quizScore} / {bank.length}
                      </div>
                      <button type="button" onClick={startActiveGame} className="px-4 py-2 bg-[#26336b] text-white rounded-xl font-bold">
                        Try Again
                      </button>
                    </div>
                  );
                }
                const promptText = 'q' in item ? item.q : item.caseText;
                const expText = 'why' in item ? item.why : item.note;
                return (
                  <div className="p-5 rounded-2xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] space-y-3">
                    <div className="font-mono text-[11px] font-bold text-[#8a4626] dark:text-amber-300">
                      Case {quizIdx + 1} of {bank.length}
                    </div>
                    <h4 className="font-bold text-sm text-[#221912] dark:text-white">{promptText}</h4>
                    <div className="space-y-2">
                      {item.opts.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={quizFeedback !== null}
                          onClick={() => {
                            if (oIdx === item.correct) setQuizScore(s => s + 1);
                            setQuizFeedback(expText);
                          }}
                          className="w-full text-left p-2.5 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fbf8f3] dark:bg-[#181f36] hover:border-[#26336b] font-semibold"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {quizFeedback && (
                      <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 space-y-2">
                        <p className="text-sky-900 dark:text-sky-200">{quizFeedback}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setQuizFeedback(null);
                            setQuizIdx(i => i + 1);
                          }}
                          className="px-3 py-1 bg-[#26336b] text-white rounded-lg font-bold"
                        >
                          Next Case →
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* GAME 10: STROOP COLOR-WORD TEST */}
          {activeGameId === 'game-10' && (
            <div className="text-center space-y-5 max-w-md w-full">
              {!isPlaying && !gameResult ? (
                <p className="text-xs text-[#5d473a] dark:text-slate-300">
                  Press Start Test and click the button matching the <strong>INK COLOR</strong>, ignoring what the word spells!
                </p>
              ) : isPlaying ? (
                <>
                  <div className="text-xs font-mono text-[#6d5948] dark:text-slate-400">
                    Tap the INK COLOR of the word below (Completed: {stroopRounds})
                  </div>
                  <div
                    className="text-4xl font-extrabold tracking-widest py-4 select-none"
                    style={{ color: STROOP_PALETTE[stroopColorIdx].hex }}
                  >
                    {STROOP_PALETTE[stroopWordIdx].name}
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {STROOP_PALETTE.map((col, idx) => (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => {
                          setScore(s => (idx === stroopColorIdx ? s + 20 : Math.max(0, s - 5)));
                          setStroopRounds(r => r + 1);
                          nextStroopRound();
                        }}
                        className="px-4 py-2 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36] text-xs font-bold hover:border-[#26336b]"
                      >
                        {col.name}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* GAME 11: SLEEP QUALITY CHECK */}
          {activeGameId === 'game-11' && (
            <div className="w-full max-w-lg space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] space-y-3">
                <div>
                  <label className="font-bold flex justify-between">
                    <span>Nightly Sleep Duration</span>
                    <span className="font-mono text-[#26336b] dark:text-indigo-300">{sleepHours} hrs</span>
                  </label>
                  <input type="range" min={4} max={10} step={0.5} value={sleepHours} onChange={e => setSleepHours(Number(e.target.value))} className="w-full mt-1 accent-[#26336b]" />
                </div>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Screens off 45+ mins before bed</span>
                  <input type="checkbox" checked={screensOffBeforeBed} onChange={e => setScreensOffBeforeBed(e.target.checked)} />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Caffeine / tea after 4:00 PM</span>
                  <input type="checkbox" checked={lateCaffeine} onChange={e => setLateCaffeine(e.target.checked)} />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Cool, dark quiet bedroom</span>
                  <input type="checkbox" checked={coolDarkRoom} onChange={e => setCoolDarkRoom(e.target.checked)} />
                </label>
              </div>
              <div className="p-4 rounded-xl bg-[#edf0fb] dark:bg-[#1e2647] border border-[#b7c2ef] dark:border-[#3c4a7d] flex justify-between items-center">
                <span className="font-bold text-[#26336b] dark:text-indigo-200">Circadian Sleep Hygiene Score</span>
                <span className="text-xl font-extrabold font-mono text-[#26336b] dark:text-white">{sleepScore} / 100</span>
              </div>
            </div>
          )}

          {/* GAME 12: 5-4-3-2-1 GROUNDING & ANXIETY SLIDER */}
          {activeGameId === 'game-12' && (
            <div className="w-full max-w-lg space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold block">Tension Before ({stressBefore}/10)</label>
                    <input type="range" min={1} max={10} value={stressBefore} onChange={e => setStressBefore(Number(e.target.value))} className="w-full accent-[#8a4626]" />
                  </div>
                  <div>
                    <label className="font-bold block">Tension After ({stressAfter}/10)</label>
                    <input type="range" min={1} max={10} value={stressAfter} onChange={e => setStressAfter(Number(e.target.value))} className="w-full accent-[#26336b]" />
                  </div>
                </div>
                <div className="space-y-1.5 pt-1">
                  {[
                    '5 things you can SEE around you right now',
                    '4 things you can physically FEEL (chair, feet on floor)',
                    '3 calm sounds you can HEAR in the room',
                    '2 gentle scents you can SMELL',
                    '1 slow grounding breath & positive affirmation',
                  ].map((step, i) => (
                    <label key={i} className="flex items-center gap-2 p-2 rounded-lg bg-[#fbf8f3] dark:bg-[#181f36] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={groundingChecks[i]}
                        onChange={() => {
                          const next = [...groundingChecks];
                          next[i] = !next[i];
                          setGroundingChecks(next);
                        }}
                      />
                      <span className={groundingChecks[i] ? 'line-through opacity-60' : ''}>{step}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="text-center font-mono font-bold text-[#26336b] dark:text-indigo-300">
                Completed {groundingChecks.filter(Boolean).length}/5 Grounding Steps · Calm Shift: {stressBefore - stressAfter > 0 ? `-${stressBefore - stressAfter} stress points` : 'Track calmly'}
              </div>
            </div>
          )}

          {/* GAME 13: HYDRATION & ELECTROLYTE PLANNER */}
          {activeGameId === 'game-13' && (
            <div className="w-full max-w-lg space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2 p-4 rounded-xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154]">
                <div>
                  <label className="font-bold block mb-1">Weight (kg)</label>
                  <input type="number" min={20} max={200} value={hydroWeight} onChange={e => setHydroWeight(Number(e.target.value) || 60)} className="w-full px-2.5 py-1.5 rounded-lg border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] font-mono" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Temp (°C)</label>
                  <input type="number" min={5} max={50} value={hydroTempC} onChange={e => setHydroTempC(Number(e.target.value) || 28)} className="w-full px-2.5 py-1.5 rounded-lg border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] font-mono" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Exercise (min)</label>
                  <input type="number" min={0} max={240} value={hydroExerciseMin} onChange={e => setHydroExerciseMin(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 rounded-lg border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] font-mono" />
                </div>
              </div>
              <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sky-900 dark:text-sky-200 text-sm font-mono">Target: {dailyWaterLiters} L ({recommendedGlasses} glasses)</div>
                  <div className="text-[11px] text-sky-800 dark:text-sky-300">Logged Today: {glassesLogged} / {recommendedGlasses} glasses (250 ml each)</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => setGlassesLogged(g => Math.max(0, g - 1))} className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#13182b] border border-sky-300 font-bold">-</button>
                  <button type="button" onClick={() => setGlassesLogged(g => g + 1)} className="px-3 py-1 rounded-lg bg-sky-700 text-white font-bold">+1 Glass</button>
                </div>
              </div>
            </div>
          )}

          {/* GAME 15: INDIAN THALI & CUSTOM MEAL NUTRITION ESTIMATOR */}
          {activeGameId === 'game-15' && (
            <div className="w-full max-w-4xl space-y-4 text-xs" data-testid="thali-macro-estimator">
              {/* Top Controls: Search + Add Your Own Food */}
              <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8a4626] dark:text-amber-300 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    data-testid="thali-search-input"
                    value={thaliSearch}
                    onChange={e => setThaliSearch(e.target.value)}
                    placeholder="Search foods (e.g. paneer sabji, pasta, dal, roti, dosa)..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#13182b] text-xs text-[#221912] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                  />
                  {thaliSearch && (
                    <button
                      type="button"
                      onClick={() => setThaliSearch('')}
                      aria-label="Clear food search"
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  data-testid="toggle-custom-food-btn"
                  onClick={() => {
                    setShowCustomFoodForm(s => !s);
                    setCustomFoodError(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#8a4626] hover:bg-[#70371c] text-white font-bold flex items-center justify-center gap-1.5 shadow-xs transition whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>{showCustomFoodForm ? 'Close Custom Food' : 'Add Your Own Food'}</span>
                </button>
              </div>

              {/* Add Your Own Food Form */}
              {showCustomFoodForm && (
                <form
                  onSubmit={handleAddCustomFood}
                  data-testid="custom-food-form"
                  className="p-4 rounded-2xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#d6c5ab] dark:border-[#323f6b] space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-sm text-[#26336b] dark:text-white">
                      Add Your Own Food Item
                    </h4>
                    <span className="text-[11px] text-[#6d5948] dark:text-slate-400">
                      Saved automatically to your device
                    </span>
                  </div>

                  {/* Quick Macro Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-[#5d473a] dark:text-slate-300">
                      Quick macro preset:
                    </span>
                    {[
                      { label: 'Light Veg / Salad', kcal: '110', p: '3', c: '15', f: '4' },
                      { label: 'Dal / Sabzi Bowl', kcal: '185', p: '8', c: '24', f: '5' },
                      { label: 'Paneer / Rich Sabji', kcal: '265', p: '14', c: '12', f: '3' },
                      { label: 'Pasta / Rice / Noodles', kcal: '310', p: '10', c: '48', f: '4' },
                    ].map(preset => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setCustomFoodKcal(preset.kcal);
                          setCustomFoodProtein(preset.p);
                          setCustomFoodCarbs(preset.c);
                          setCustomFoodFiber(preset.f);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#f4ebd9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] text-[11px] font-semibold text-[#5d473a] dark:text-slate-200 hover:border-[#26336b]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-[#5d473a] dark:text-slate-300 mb-1">
                        Food Name *
                      </label>
                      <input
                        type="text"
                        data-testid="custom-food-name-input"
                        value={customFoodName}
                        onChange={e => setCustomFoodName(e.target.value)}
                        placeholder="e.g. Homemade Kadai Paneer, Penne Pasta"
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#5d473a] dark:text-slate-300 mb-1">
                        Serving Size
                      </label>
                      <input
                        type="text"
                        data-testid="custom-food-serving-input"
                        value={customFoodServing}
                        onChange={e => setCustomFoodServing(e.target.value)}
                        placeholder="e.g. 1 bowl, 1 plate, 2 pieces"
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block font-semibold text-[#5d473a] dark:text-slate-300 mb-1">
                        Calories (kcal)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={3000}
                        data-testid="custom-food-kcal-input"
                        value={customFoodKcal}
                        onChange={e => setCustomFoodKcal(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] font-mono tabular-nums text-[#221912] dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#5d473a] dark:text-slate-300 mb-1">
                        Protein (g)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={300}
                        data-testid="custom-food-protein-input"
                        value={customFoodProtein}
                        onChange={e => setCustomFoodProtein(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] font-mono tabular-nums text-[#221912] dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#5d473a] dark:text-slate-300 mb-1">
                        Carbs (g)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={500}
                        data-testid="custom-food-carbs-input"
                        value={customFoodCarbs}
                        onChange={e => setCustomFoodCarbs(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] font-mono tabular-nums text-[#221912] dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#5d473a] dark:text-slate-300 mb-1">
                        Fiber (g)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        data-testid="custom-food-fiber-input"
                        value={customFoodFiber}
                        onChange={e => setCustomFoodFiber(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] font-mono tabular-nums text-[#221912] dark:text-white"
                      />
                    </div>
                  </div>

                  {customFoodError && (
                    <div className="text-rose-600 dark:text-rose-400 font-semibold">{customFoodError}</div>
                  )}

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCustomFoodForm(false)}
                      className="px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] text-[#5d473a] dark:text-slate-300 font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      data-testid="submit-custom-food-btn"
                      className="px-4 py-2 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-white font-bold shadow-xs"
                    >
                      Add to My Meal
                    </button>
                  </div>
                </form>
              )}

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'All',
                    'Sabzi & Curries',
                    'Roti, Rice & Breakfast',
                    'Pasta & Global',
                    'Dairy, Protein & Drinks',
                    ...(customThaliItems.length > 0 ? (['My Custom Foods'] as const) : []),
                  ] as const
                ).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setThaliCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition whitespace-nowrap shrink-0 ${
                      thaliCategoryFilter === cat
                        ? 'bg-[#26336b] text-white border-[#26336b]'
                        : 'bg-[#fffdf9] dark:bg-[#13182b] border-[#e2d5c0] dark:border-[#273154] text-[#5d473a] dark:text-slate-300 hover:border-[#26336b]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Food Grid */}
              {filteredThaliFoods.length === 0 ? (
                <div className="p-5 rounded-xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] text-center space-y-2">
                  <p className="text-[#5d473a] dark:text-slate-300 font-medium">
                    No matching dish found for &ldquo;{thaliSearch}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomFoodName(thaliSearch.trim());
                      setShowCustomFoodForm(true);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-[#8a4626] text-white font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add &ldquo;{thaliSearch.trim() || 'Custom Food'}&rdquo;</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
                  {filteredThaliFoods.map(item => {
                    const qty = thaliQuantities[item.id] || 0;
                    const active = qty > 0;
                    return (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between gap-2 ${
                          active
                            ? 'bg-[#26336b] text-white border-[#26336b] shadow-xs'
                            : 'bg-[#fffdf9] dark:bg-[#13182b] border-[#e2d5c0] dark:border-[#273154] text-[#221912] dark:text-slate-300 hover:border-[#26336b]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleThaliItem(item.id)}
                          className="text-left w-full"
                        >
                          <div className="font-bold leading-snug line-clamp-2">{item.name}</div>
                          <div className="text-[10px] opacity-80 font-mono tabular-nums mt-0.5">
                            {item.kcal} kcal · {item.protein}g P · {item.carbs}g C
                          </div>
                        </button>

                        <div className="flex items-center justify-between gap-1 pt-1 border-t border-current/15">
                          {active ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateThaliQty(item.id, -1)}
                                aria-label={`Decrease ${item.name}`}
                                className="w-6 h-6 rounded-md bg-white/20 hover:bg-white/30 font-bold flex items-center justify-center"
                              >
                                -
                              </button>
                              <span className="font-mono font-bold tabular-nums px-1">{qty}x</span>
                              <button
                                type="button"
                                onClick={() => updateThaliQty(item.id, 1)}
                                aria-label={`Increase ${item.name}`}
                                className="w-6 h-6 rounded-md bg-white/20 hover:bg-white/30 font-bold flex items-center justify-center"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleThaliItem(item.id)}
                              className="text-[10px] font-semibold text-[#26336b] dark:text-indigo-300 hover:underline"
                            >
                              + Add to Plate
                            </button>
                          )}

                          {item.isCustom && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomFood(item.id)}
                              aria-label={`Delete custom food ${item.name}`}
                              className={`p-1 rounded-md transition ${
                                active
                                  ? 'text-rose-200 hover:bg-white/15'
                                  : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Selected Plate Summary */}
              {selectedThaliEntries.length > 0 && (
                <div className="p-3 rounded-xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5d473a] dark:text-slate-300">
                    <span className="font-bold text-[#26336b] dark:text-indigo-300 mr-1">Your Plate:</span>
                    {selectedThaliEntries.map(({ item, qty }, idx) => (
                      <span key={item.id}>
                        {idx > 0 && <span className="mx-1 opacity-50">·</span>}
                        <span className="font-medium text-[#221912] dark:text-white">
                          {qty > 1 ? `${qty}× ` : ''}
                          {item.name.split(' (')[0]}
                        </span>
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setThaliQuantities({})}
                    className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 hover:underline shrink-0"
                  >
                    Clear Plate
                  </button>
                </div>
              )}

              {/* Live Macro Totals */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono tabular-nums">
                <div className="p-2.5 rounded-xl bg-[#edf0fb] dark:bg-[#1e2647] border border-[#b7c2ef] dark:border-[#3c4a7d]">
                  <div className="text-[10px] font-sans text-[#5d473a] dark:text-slate-300">Calories</div>
                  <div className="text-base font-extrabold text-[#26336b] dark:text-white">{thaliTotals.kcal}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154]">
                  <div className="text-[10px] font-sans text-[#5d473a] dark:text-slate-300">Protein</div>
                  <div className="text-base font-extrabold text-[#8a4626] dark:text-amber-300">{thaliTotals.protein}g</div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154]">
                  <div className="text-[10px] font-sans text-[#5d473a] dark:text-slate-300">Carbs</div>
                  <div className="text-base font-extrabold text-[#26336b] dark:text-indigo-300">{thaliTotals.carbs}g</div>
                </div>
                <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800">
                  <div className="text-[10px] font-sans text-sky-900 dark:text-sky-200">Fiber</div>
                  <div className="text-base font-extrabold text-sky-700 dark:text-sky-300">{thaliTotals.fiber}g</div>
                </div>
              </div>
            </div>
          )}

          {/* GAME 16: WEBAUDIO ZEN SOUNDSCAPE MIXER */}
          {activeGameId === 'game-16' && (
            <div className="w-full max-w-md space-y-4 text-xs">
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={toggleZenAudio}
                  className={`px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md transition ${
                    soundPlaying
                      ? 'bg-rose-700 hover:bg-rose-800 text-white'
                      : 'bg-[#26336b] hover:bg-[#1d2754] text-white'
                  }`}
                >
                  {soundPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>{soundPlaying ? 'Stop Soundscape' : 'Play Live Soundscape'}</span>
                </button>
              </div>
              <div className="p-4 rounded-xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] space-y-3">
                <div>
                  <label className="font-bold flex justify-between">
                    <span>Monsoon Rain</span>
                    <span className="font-mono">{Math.round(rainLevel * 100)}%</span>
                  </label>
                  <input type="range" min={0} max={1} step={0.05} value={rainLevel} onChange={e => setRainLevel(Number(e.target.value))} className="w-full accent-sky-600" />
                </div>
                <div>
                  <label className="font-bold flex justify-between">
                    <span>Mountain Breeze</span>
                    <span className="font-mono">{Math.round(breezeLevel * 100)}%</span>
                  </label>
                  <input type="range" min={0} max={1} step={0.05} value={breezeLevel} onChange={e => setBreezeLevel(Number(e.target.value))} className="w-full accent-[#26336b]" />
                </div>
                <div>
                  <label className="font-bold flex justify-between">
                    <span>432Hz Singing Bowl</span>
                    <span className="font-mono">{Math.round(bowlLevel * 100)}%</span>
                  </label>
                  <input type="range" min={0} max={1} step={0.05} value={bowlLevel} onChange={e => setBowlLevel(Number(e.target.value))} className="w-full accent-[#8a4626]" />
                </div>
              </div>
            </div>
          )}

          {/* GENERIC COMPLETION SUMMARY (for timed games 1, 6, 10) */}
          {activeGameId !== 'game-5' && gameResult && !isPlaying && (
            <div className="text-center space-y-4 p-6 max-w-md bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl shadow-xl border border-[#e2d5c0] dark:border-[#273154]">
              <div className="w-16 h-16 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 mx-auto flex items-center justify-center border border-sky-200 dark:border-sky-800">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#26336b] dark:text-white">
                Complete · {selectedGame.title}
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154]">
                  <div className="text-[#5d473a] dark:text-slate-400">Score</div>
                  <div className="font-bold font-mono text-[#26336b] dark:text-white mt-1">{gameResult.score} pts</div>
                </div>
                <div className="p-3 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154]">
                  <div className="text-[#5d473a] dark:text-slate-400">Focus Index</div>
                  <div className="font-bold text-[#8a4626] dark:text-amber-300 mt-1">{gameResult.focusScore}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={startActiveGame}
                className="px-5 py-2.5 bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 mx-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Play Again</span>
              </button>
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
};
