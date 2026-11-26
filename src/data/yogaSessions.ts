import { YOGA_POSES, YogaPose } from './sampleYogaData';

export interface GuidedYogaSession {
  id: string;
  title: string;
  titleSa: string;
  titleHi: string;
  titleUr: string;
  subtitle: string;
  subtitleUr: string;
  level: 'Beginner' | 'Intermediate' | 'Gentle' | 'All Levels';
  focusArea: string;
  pregnancySafe: boolean;
  poseIds: string[];
}

export const GUIDED_YOGA_SESSIONS: GuidedYogaSession[] = [
  {
    id: 'prenatal-gentle-yoga',
    title: 'Prenatal Gentle Flow',
    titleSa: 'गर्भिणी-सौम्य-योगः',
    titleHi: 'गर्भावस्था सौम्य योग (Prenatal Safe)',
    titleUr: 'حمل کے دوران پُرسکون یوگا (Prenatal Safe)',
    subtitle: 'Safe upright posture, wide-knee release, shoulder mobility & breath calm—zero belly pressure.',
    subtitleUr: 'بغیر کسی پیٹ کے دباؤ کے محفوظ کمر، سانس اور توازن کی مشقیں۔',
    level: 'Gentle',
    focusArea: 'Prenatal Comfort & Breath',
    pregnancySafe: true,
    poseIds: ['tadasana', 'marjaryasana', 'vajrasana', 'gomukhasana', 'balasana', 'padmasana'],
  },
  {
    id: 'beginner-yoga',
    title: 'Beginner Yoga',
    titleSa: 'प्रारम्भिक-योगाभ्यासः',
    titleHi: 'प्रारंभिक योगाभ्यास (Beginner Yoga)',
    titleUr: 'ابتدائی یوگا سیشن (Beginner Yoga)',
    subtitle: 'Foundational standing posture, gentle balance, spinal mobility & soothing rest.',
    subtitleUr: 'بنیادی کھڑے ہونے، ہلکے توازن، ریڑھ کی لچک اور سکون کے آسان آسن۔',
    level: 'Beginner',
    focusArea: 'Posture & Alignment',
    pregnancySafe: true,
    poseIds: ['tadasana', 'vrikshasana', 'trikonasana', 'marjaryasana', 'vajrasana', 'balasana'],
  },
  {
    id: 'morning-yoga',
    title: 'Morning Yoga',
    titleSa: 'प्रातःकालीन-सूर्योर्जा-योगः',
    titleHi: 'प्रातःकालीन ऊर्जा योग (Morning Yoga)',
    titleUr: 'صبح کا توانائی بخش یوگا (Morning Yoga)',
    subtitle: 'Awaken circulation, open the ribcage, and build invigorating sunrise stamina.',
    subtitleUr: 'خون کی گردش، پھیپھڑوں کی وسعت اور دن بھر کی توانائی کے لیے صبح کی مشق۔',
    level: 'All Levels',
    focusArea: 'Vitality & Breath',
    pregnancySafe: false,
    poseIds: ['tadasana', 'virabhadrasana1', 'trikonasana', 'adho-mukha', 'bhujangasana', 'setu-bandhasana'],
  },
  {
    id: 'relaxation-yoga',
    title: 'Relaxation Yoga',
    titleSa: 'शान्ति-विश्राम-योगः',
    titleHi: 'शांति एवं विश्राम योग (Relaxation Yoga)',
    titleUr: 'ذہنی سکون اور آرام یوگا (Relaxation Yoga)',
    subtitle: 'Slow restorative holds paired with deep diaphragmatic breathing to release tension.',
    subtitleUr: 'گہری سانس اور آرام دہ پوز کے ساتھ ذہنی تناؤ اور تھکان دور کریں۔',
    level: 'Gentle',
    focusArea: 'Stress Relief & Calm',
    pregnancySafe: false,
    poseIds: ['padmasana', 'marjaryasana', 'balasana', 'makarasana', 'shavasana'],
  },
  {
    id: 'flexibility-mobility',
    title: 'Flexibility and Mobility',
    titleSa: 'सन्धि-लचीलापन-योगः',
    titleHi: 'लचीलापन एवं गतिशीलता (Flexibility & Mobility)',
    titleUr: 'لچک اور جوڑوں کی حرکت (Flexibility & Mobility)',
    subtitle: 'Unlock tight hips, hamstrings, shoulders, and thoracic spine safely.',
    subtitleUr: 'کندھوں، کولہوں، ٹانگوں اور ریڑھ کی ہڈی کے جکڑے ہوئے پٹھوں کو کھولیں۔',
    level: 'Intermediate',
    focusArea: 'Joints, Hips & Spine',
    pregnancySafe: false,
    poseIds: ['trikonasana', 'adho-mukha', 'paschimottanasana', 'gomukhasana', 'ardha-matsyendrasana', 'ustrasana'],
  },
  {
    id: 'gentle-evening-yoga',
    title: 'Gentle Evening Yoga',
    titleSa: 'सायंकालीन-सौम्य-योगः',
    titleHi: 'संध्या सौम्य विश्राम योग (Gentle Evening Yoga)',
    titleUr: 'شام کا پُرسکون یوگا (Gentle Evening Yoga)',
    subtitle: 'Quiet the nervous system after work and prepare your spine and mind for sleep.',
    subtitleUr: 'دن بھر کی تھکن مٹا کر پُرسکون نیند اور آرام کے لیے شام کی ہلکی مشق۔',
    level: 'Gentle',
    focusArea: 'Evening Unwind & Sleep',
    pregnancySafe: false,
    poseIds: ['vajrasana', 'paschimottanasana', 'setu-bandhasana', 'matsyasana', 'balasana', 'shavasana'],
  },
  {
    id: 'weight-loss-fat-burn',
    title: 'Weight Loss & Fat Burn Flow',
    titleSa: 'स्थौल्य-निवारण-योगः',
    titleHi: 'वजन घटाना व फैट बर्न योग (Weight Loss)',
    titleUr: 'وزن اور پیٹ کی چربی کم کرنے کا یوگا (Fat Burn)',
    subtitle: 'Joint-friendly strength squats, core planks, boat balance & digestive twists for healthy fat loss.',
    subtitleUr: 'جوڑوں کے لیے محفوظ اسکواٹس، کور پلینک، بوٹ پوز اور ہاضمے کو تیز کرنے والے آسن۔',
    level: 'All Levels',
    focusArea: 'Metabolism, Core & Stamina',
    pregnancySafe: false,
    poseIds: ['utkatasana', 'virabhadrasana2', 'phalakasana', 'naukasana', 'malasana', 'adho-mukha', 'pawanmuktasana'],
  },
];

export function getSuggestedPoses(
  isPregnant: boolean,
  poseCatalog: YogaPose[] = YOGA_POSES
): YogaPose[] {
  if (!isPregnant) return poseCatalog;
  return poseCatalog.filter(pose => pose.pregnancySafe);
}

export function getSuggestedSessions(
  isPregnant: boolean,
  sessions: GuidedYogaSession[] = GUIDED_YOGA_SESSIONS
): GuidedYogaSession[] {
  if (!isPregnant) return sessions;
  return sessions.filter(s => s.pregnancySafe);
}

export function getSessionPoses(
  session: GuidedYogaSession,
  poseCatalog: YogaPose[] = YOGA_POSES
): YogaPose[] {
  const byId = new Map(poseCatalog.map(p => [p.id, p]));
  return session.poseIds
    .map(id => byId.get(id))
    .filter((p): p is YogaPose => Boolean(p));
}

export function getSessionTotalSeconds(
  session: GuidedYogaSession,
  poseCatalog: YogaPose[] = YOGA_POSES
): number {
  return getSessionPoses(session, poseCatalog).reduce(
    (sum, pose) => sum + Math.max(10, pose.durationSeconds),
    0
  );
}

export function formatDurationMinutesSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getNextSequenceIndex(currentIndex: number, length: number, wrap = true): number {
  if (length <= 0) return 0;
  if (currentIndex + 1 < length) return currentIndex + 1;
  return wrap ? 0 : length - 1;
}
