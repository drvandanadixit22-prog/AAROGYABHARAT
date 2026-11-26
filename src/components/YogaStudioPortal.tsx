import React, { useState, useMemo, useRef, useEffect } from 'react';
import { UserIntake } from '../data/sampleData';
import { SAMPLE_YOGA_POSES, YogaPose, YOGA_CATEGORIES, YogaCategoryMeta } from '../data/sampleYogaData';
import {
  GUIDED_YOGA_SESSIONS,
  GuidedYogaSession,
  getSuggestedPoses,
  getSuggestedSessions,
  getSessionPoses,
  getSessionTotalSeconds,
  formatDurationMinutesSeconds,
  getNextSequenceIndex,
} from '../data/yogaSessions';
import { Yoga3DViewer, ModelGender } from './Yoga3DViewer';
import {
  Sparkles,
  Wind,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Flame,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Repeat,
  Music2,
  Search,
  ChevronRight,
  Compass,
  Image as ImageIcon,
  Maximize2,
  X,
  Square,
  ListOrdered,
  ShieldAlert,
  Baby,
  HeartPulse,
} from 'lucide-react';
import { Translations, getTranslations } from '../utils/translations';
import { getSectionText } from '../utils/uiSectionTranslations';
import yogaChartPoster from '../assets/images/classical_yoga_chart_poster_1794560398001.jpg';

interface YogaStudioPortalProps {
  intake?: UserIntake;
  onPregnancyChange?: (isPregnant: boolean) => void;
  initialCategory?: string;
  currentLanguage?: string;
  isDarkMode?: boolean;
  t?: Translations;
}

const DIFFICULTY_OPTIONS = ['all', 'Beginner', 'Intermediate', 'Advanced', 'Gentle'] as const;

export const YogaStudioPortal: React.FC<YogaStudioPortalProps> = ({
  intake,
  onPregnancyChange,
  initialCategory,
  currentLanguage = 'en',
  isDarkMode = false,
  t: tProp,
}) => {
  const t = tProp ?? getTranslations(currentLanguage);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedPoseId, setSelectedPoseId] = useState<string>(SAMPLE_YOGA_POSES[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [modelGender, setModelGender] = useState<ModelGender>('female');
  const [localPregnant, setLocalPregnant] = useState<boolean>(Boolean(intake?.isPregnantOrNursing));

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
      const firstMatch = SAMPLE_YOGA_POSES.find(p => p.category === initialCategory);
      if (firstMatch) {
        setSelectedPoseId(firstMatch.id);
        setPoseTimeRemaining(firstMatch.durationSeconds);
      }
    }
  }, [initialCategory]);

  // Keep synced with Health Intake Modal state
  useEffect(() => {
    if (intake !== undefined) {
      setLocalPregnant(Boolean(intake.isPregnantOrNursing));
    }
  }, [intake?.isPregnantOrNursing, intake]);

  const isPregnant = intake !== undefined ? Boolean(intake.isPregnantOrNursing) : localPregnant;
  const effectiveIsPregnant = modelGender === 'female' && isPregnant;

  const handleSetPregnant = (next: boolean) => {
    const safeNext = modelGender === 'female' ? next : false;
    setLocalPregnant(safeNext);
    onPregnancyChange?.(safeNext);
  };

  const handleModelGenderChange = (nextGender: ModelGender) => {
    setModelGender(nextGender);
    if (nextGender === 'male' && isPregnant) {
      setLocalPregnant(false);
      onPregnancyChange?.(false);
    }
  };

  // Pose playback & Guided Session state
  const [isPlayingPose, setIsPlayingPose] = useState<boolean>(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [sessionStepIndex, setSessionStepIndex] = useState<number>(0);
  const [poseTimeRemaining, setPoseTimeRemaining] = useState<number>(SAMPLE_YOGA_POSES[0].durationSeconds);
  const [completedSessionTitle, setCompletedSessionTitle] = useState<string | null>(null);

  // Meditation Audio state
  const [isPlayingMusic, setIsPlayingMusic] = useState<boolean>(false);
  const [isMusicMuted, setIsMusicMuted] = useState<boolean>(false);
  const [isLoopingMusic, setIsLoopingMusic] = useState<boolean>(true);
  const [musicCurrentTime, setMusicCurrentTime] = useState<number>(0);
  const [musicDuration, setMusicDuration] = useState<number>(178.8);
  const [musicVolume, setMusicVolume] = useState<number>(0.75);
  const [isPosterModalOpen, setIsPosterModalOpen] = useState<boolean>(false);

  const viewerRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fallbackCtxRef = useRef<AudioContext | null>(null);
  const fallbackStopRef = useRef<(() => void) | null>(null);

  const isSa = currentLanguage === 'sa';
  const isHi = currentLanguage === 'hi' || ['mew', 'mar', 'dhu', 'she', 'har', 'wag', 'bho'].includes(currentLanguage);
  const isUr = currentLanguage === 'ur';
  const st = getSectionText(currentLanguage);

  const formatAudioTime = (seconds: number): string => {
    const safe = Number.isFinite(seconds) && seconds >= 0 ? Math.floor(seconds) : 0;
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const stopWebAudioFallback = () => {
    if (fallbackStopRef.current) {
      fallbackStopRef.current();
      fallbackStopRef.current = null;
    }
  };

  const startWebAudioFallback = () => {
    try {
      stopWebAudioFallback();
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = fallbackCtxRef.current || new AudioCtx();
      fallbackCtxRef.current = ctx;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const master = ctx.createGain();
      master.gain.setValueAtTime(isMusicMuted ? 0 : 0.14 * musicVolume, ctx.currentTime);
      master.connect(ctx.destination);

      const freqs = [136.1, 204.15, 272.2, 432];
      const oscs = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        g.gain.setValueAtTime(0.35 / (idx + 1), ctx.currentTime);
        osc.connect(g);
        g.connect(master);
        osc.start();
        return osc;
      });

      fallbackStopRef.current = () => {
        oscs.forEach(o => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // already stopped
          }
        });
        master.disconnect();
      };
    } catch {
      // Ignore if AudioContext unavailable
    }
  };

  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    audioEl.muted = isMusicMuted;
    audioEl.volume = musicVolume;
  }, [isMusicMuted, musicVolume]);

  useEffect(() => {
    return () => {
      stopWebAudioFallback();
      if (fallbackCtxRef.current) {
        void fallbackCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const toggleMeditationMusic = async () => {
    const audioEl = audioRef.current;
    if (isPlayingMusic) {
      audioEl?.pause();
      stopWebAudioFallback();
      setIsPlayingMusic(false);
      return;
    }

    if (audioEl) {
      try {
        audioEl.loop = isLoopingMusic;
        audioEl.muted = isMusicMuted;
        audioEl.volume = musicVolume;
        await audioEl.play();
        setIsPlayingMusic(true);
        return;
      } catch {
        // Fallback smoothly to harmonic Tibetan bowl ambient drone
      }
    }
    startWebAudioFallback();
    setIsPlayingMusic(true);
  };

  const handleSeekMusic = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setMusicCurrentTime(nextTime);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  };

  // Suggested poses & sessions strictly exclude contraindicated exercises when pregnant (female mode only)
  const suggestedPoses = useMemo(
    () => getSuggestedPoses(effectiveIsPregnant, SAMPLE_YOGA_POSES),
    [effectiveIsPregnant]
  );

  const suggestedSessions = useMemo(
    () => getSuggestedSessions(effectiveIsPregnant, GUIDED_YOGA_SESSIONS),
    [effectiveIsPregnant]
  );

  const excludedPoseCount = SAMPLE_YOGA_POSES.length - suggestedPoses.length;

  // Filtered poses by pregnancy safety, category, difficulty, and search query
  const filteredPoses = useMemo(() => {
    return suggestedPoses.filter((pose: YogaPose) => {
      const matchesCat = selectedCategory === 'all' || pose.category === selectedCategory;
      const matchesDiff = selectedDifficulty === 'all' || pose.difficulty === selectedDifficulty;
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        pose.sanskritName.toLowerCase().includes(query) ||
        pose.hindiName.toLowerCase().includes(query) ||
        pose.urduName.toLowerCase().includes(query) ||
        pose.englishName.toLowerCase().includes(query) ||
        pose.benefits.some((b: string) => b.toLowerCase().includes(query));
      return matchesCat && matchesDiff && matchesSearch;
    });
  }, [suggestedPoses, selectedCategory, selectedDifficulty, searchQuery]);

  const activePose = useMemo(() => {
    return suggestedPoses.find((p: YogaPose) => p.id === selectedPoseId) || suggestedPoses[0];
  }, [suggestedPoses, selectedPoseId]);

  const activeSession = useMemo(() => {
    return activeSessionId ? suggestedSessions.find(s => s.id === activeSessionId) || null : null;
  }, [activeSessionId, suggestedSessions]);

  const activeSessionPoses = useMemo(() => {
    return activeSession ? getSessionPoses(activeSession, suggestedPoses) : [];
  }, [activeSession, suggestedPoses]);

  // If Pregnancy mode turns ON while viewing an excluded pose or session, switch immediately to safe posture
  useEffect(() => {
    if (!effectiveIsPregnant) return;
    if (activeSessionId && !suggestedSessions.some(s => s.id === activeSessionId)) {
      setActiveSessionId(null);
      setSessionStepIndex(0);
      setIsPlayingPose(false);
    }
    if (!suggestedPoses.some(p => p.id === selectedPoseId) && suggestedPoses.length > 0) {
      setSelectedPoseId(suggestedPoses[0].id);
      setPoseTimeRemaining(suggestedPoses[0].durationSeconds);
      setIsPlayingPose(false);
    }
  }, [effectiveIsPregnant, activeSessionId, selectedPoseId, suggestedPoses, suggestedSessions]);

  // Countdown Timer & Smooth Pose/Session Sequencing
  const handleAdvanceNext = () => {
    if (activeSession && activeSessionPoses.length > 0) {
      if (sessionStepIndex + 1 < activeSessionPoses.length) {
        const nextIdx = sessionStepIndex + 1;
        const nextPose = activeSessionPoses[nextIdx];
        setSessionStepIndex(nextIdx);
        setSelectedPoseId(nextPose.id);
        setPoseTimeRemaining(nextPose.durationSeconds);
      } else {
        // Loop cleanly or mark session completed
        setCompletedSessionTitle(activeSession.title);
        setIsPlayingPose(false);
        setSessionStepIndex(0);
        const firstPose = activeSessionPoses[0];
        setSelectedPoseId(firstPose.id);
        setPoseTimeRemaining(firstPose.durationSeconds);
      }
      return;
    }

    const list = filteredPoses.length > 0 ? filteredPoses : suggestedPoses;
    const currentIdx = Math.max(0, list.findIndex(p => p.id === activePose.id));
    const nextIdx = getNextSequenceIndex(currentIdx, list.length, true);
    const nextPose = list[nextIdx];
    setSelectedPoseId(nextPose.id);
    setPoseTimeRemaining(nextPose.durationSeconds);
  };

  useEffect(() => {
    if (!isPlayingPose) return;

    const timer = window.setInterval(() => {
      setPoseTimeRemaining(prev => {
        if (prev > 1) return prev - 1;
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlayingPose]);

  useEffect(() => {
    if (!isPlayingPose || poseTimeRemaining > 0) return;
    handleAdvanceNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poseTimeRemaining, isPlayingPose]);

  const startGuidedSession = (session: GuidedYogaSession) => {
    const poses = getSessionPoses(session, SAMPLE_YOGA_POSES);
    if (poses.length === 0) return;
    setCompletedSessionTitle(null);
    setActiveSessionId(session.id);
    setSessionStepIndex(0);
    setSelectedPoseId(poses[0].id);
    setPoseTimeRemaining(poses[0].durationSeconds);
    setIsPlayingPose(true);
    viewerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const stopGuidedSession = () => {
    setActiveSessionId(null);
    setSessionStepIndex(0);
    setIsPlayingPose(false);
    setPoseTimeRemaining(activePose.durationSeconds);
  };

  const handleRestartPoseOrSession = () => {
    if (activeSession && activeSessionPoses.length > 0) {
      const firstPose = activeSessionPoses[0];
      setSessionStepIndex(0);
      setSelectedPoseId(firstPose.id);
      setPoseTimeRemaining(firstPose.durationSeconds);
      return;
    }
    setPoseTimeRemaining(activePose.durationSeconds);
  };

  const selectStandalonePose = (pose: YogaPose) => {
    setActiveSessionId(null);
    setCompletedSessionTitle(null);
    setSessionStepIndex(0);
    setSelectedPoseId(pose.id);
    setPoseTimeRemaining(pose.durationSeconds);
    viewerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const getPoseDisplayName = (p: YogaPose) =>
    isSa ? p.sanskritName : isHi ? p.hindiName : isUr ? p.urduName : p.englishName;

  const getSessionTitle = (s: GuidedYogaSession) =>
    isSa ? s.titleSa : isHi ? s.titleHi : isUr ? s.titleUr : s.title;

  const stepsList = isUr && activePose.stepsUrdu ? activePose.stepsUrdu : activePose.steps;
  const alignmentList = isUr && activePose.alignmentGuidanceUrdu ? activePose.alignmentGuidanceUrdu : activePose.alignmentGuidance;
  const benefitsList = isUr && activePose.benefitsUrdu ? activePose.benefitsUrdu : activePose.benefits;
  const modificationsList = isUr && activePose.modificationsUrdu ? activePose.modificationsUrdu : activePose.modifications;
  const contraindicationsList = isUr && activePose.contraindicationsUrdu ? activePose.contraindicationsUrdu : activePose.contraindications;
  const breathingText = isUr && activePose.breathingUrdu ? activePose.breathingUrdu : activePose.breathing;

  return (
    <div className="space-y-6 rounded-3xl p-4 sm:p-6 bg-[#fbf8f3] dark:bg-[#0a0d18] border border-[#e2d5c0] dark:border-[#273154]">
      {/* Header Banner — Warm Ivory, Royal Midnight Indigo & Burnished Terracotta */}
      <div className="relative rounded-2xl overflow-hidden bg-linear-to-r from-[#26336b] via-[#1b2452] to-[#7c4125] text-[#fbf8f3] p-6 sm:p-8 shadow-lg border border-[#323f6b]">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#fbf8f3]/15 border border-[#fbf8f3]/25 text-[#f6ebd8] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>
              {isSa
                ? 'योग-मञ्चः · पतञ्जलि-योगसूत्रानुगुणं'
                : isHi
                ? 'वेलनेस आर्केड · गाइडेड योग एवं आसन सत्र'
                : isUr
                ? 'ویلنس آرکیڈ · گائیڈڈ یوگا سیشنز'
                : st.yogaBadge}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#fbf8f3]">
            {isSa
              ? 'स्वास्थ्यभारत योगासन-मञ्चः'
              : isHi
              ? 'स्वास्थ्यभारत गाइडेड योग एवं आसन'
              : isUr
              ? 'سوستھ بھارت گائیڈڈ یوگا'
              : st.yogaTitle}
          </h1>

          <p className="text-sm sm:text-base text-[#efe5d5]/95 leading-relaxed">
            {isSa
              ? `${t.verse} यथार्थ-मानव-प्रतिरूपेण योगासनानां सम्यक्-स्थितिं, श्वास-गतिं गाइडेड सत्रं च अभ्यासयतु।`
              : isHi
              ? 'प्राकृतिक भारतीय योग परंपरा के साथ सही मुद्रा मार्गदर्शन, श्वास विधि एवं पूर्ण गाइडेड योग सत्रों का अभ्यास करें।'
              : isUr
              ? 'درست جسمانی سیدھ، سانس کے طریقوں اور مکمل گائیڈڈ یوگا سیشنز کے ساتھ مشق کریں۔'
              : currentLanguage === 'en'
              ? 'Practice authentic Indian yoga with interactive Male & Female alignment guides, breathing rhythms, modifications, and guided flow sessions.'
              : `${t.verse} ${t.verseMeaning}`}
          </p>

          <audio
            ref={audioRef}
            src="/assets/audio/serene-meditation.m4a"
            preload="metadata"
            loop={isLoopingMusic}
            onLoadedMetadata={e => {
              const dur = e.currentTarget.duration;
              if (Number.isFinite(dur) && dur > 0) setMusicDuration(dur);
            }}
            onTimeUpdate={e => setMusicCurrentTime(e.currentTarget.currentTime)}
            onEnded={() => {
              if (!isLoopingMusic) setIsPlayingMusic(false);
            }}
          />

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => setIsPosterModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold bg-[#fbf8f3] hover:bg-[#f2e8d7] text-[#26336b] transition shadow-xs"
            >
              <ImageIcon className="w-4 h-4 text-[#8a4626]" />
              <span>
                {isSa
                  ? 'मूल-आसन-चित्रपटम् (20 आसनानि)'
                  : isHi
                  ? 'मूल 20-आसन चार्ट पोस्टर देखें'
                  : isUr
                  ? 'اصل 20 آسن چارٹ پوسٹر دیکھیں'
                  : 'View Original 20-Asana Wall Chart'}
              </span>
            </button>

            <span className="text-[#e7dac5] italic font-display text-sm">
              "योगः कर्मसु कौशलम्" · Balanced Mind, Breath & Posture
            </span>
          </div>
        </div>
      </div>

      {/* Guided Yoga Sessions Shelf */}
      <section aria-label="Guided Yoga Sessions" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#26336b] dark:text-indigo-200 flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-[#8a4626] dark:text-amber-400" />
              <span>
                {isSa
                  ? 'क्रमबद्ध-योग-सत्राणि (Guided Sessions)'
                  : isHi
                  ? 'गाइडेड योग सत्र (Guided Yoga Sessions)'
                  : isUr
                  ? 'گائیڈڈ یوگا سیشنز'
                  : 'Guided Yoga Sessions'}
              </span>
            </h2>
            <p className="text-xs text-[#6b5344] dark:text-stone-400 mt-0.5">
              {isHi
                ? 'नीचे किसी भी सत्र को चुनें — 3D मॉडल स्वतः क्रमानुसार आसन, टाइमर और श्वास प्रवाह चलाएगा।'
                : isUr
                ? 'کسی بھی سیشن کا انتخاب کریں — 3D ماڈل خودکار طریقے سے ہر آسن کو ترتیب وار چلائے گا۔'
                : 'Select a curated sequence to play smoothly pose-by-pose with timing, breath cues, and pause or stop control.'}
            </p>
          </div>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 ${suggestedSessions.length <= 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3 xl:grid-cols-4'} gap-3`}>
          {suggestedSessions.map(session => {
            const sessionPoses = getSessionPoses(session, suggestedPoses);
            const totalSecs = getSessionTotalSeconds(session, suggestedPoses);
            const isActive = activeSessionId === session.id;

            return (
              <div
                key={session.id}
                data-testid={`guided-session-card-${session.id}`}
                className={`p-4 rounded-2xl border flex flex-col justify-between transition ${
                  isActive
                    ? 'bg-[#26336b] text-[#fbf8f3] border-[#1d2754] shadow-md'
                    : 'bg-[#fffdf9] dark:bg-[#13182b] border-[#e2d5c0] dark:border-[#273154] text-[#221912] dark:text-stone-200 hover:border-[#8a4626]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className={isActive ? 'text-amber-300' : 'text-[#8a4626] dark:text-amber-300'}>
                      {session.level}
                    </span>
                    <span className={`font-mono ${isActive ? 'text-indigo-100' : 'text-[#5d473a] dark:text-stone-400'}`}>
                      {formatDurationMinutesSeconds(totalSecs)} · {sessionPoses.length} poses
                    </span>
                  </div>

                  <h3 className={`font-extrabold text-sm ${isActive ? 'text-white' : 'text-[#26336b] dark:text-indigo-200'}`}>
                    {getSessionTitle(session)}
                  </h3>

                  <p className={`text-[11px] leading-snug line-clamp-2 ${isActive ? 'text-indigo-100/90' : 'text-[#665042] dark:text-stone-400'}`}>
                    {isUr ? session.subtitleUr : session.subtitle}
                  </p>

                  <div className={`text-[10px] pt-1 leading-relaxed ${isActive ? 'text-amber-200/90' : 'text-[#7c614f] dark:text-stone-400'}`}>
                    {sessionPoses.map(p => p.englishName.replace(' Pose', '')).join(' → ')}
                  </div>
                </div>

                <div className="pt-3 mt-2 border-t border-black/10 dark:border-white/10 flex items-center gap-2">
                  {isActive ? (
                    <button
                      type="button"
                      data-testid={`stop-session-btn-${session.id}`}
                      onClick={stopGuidedSession}
                      className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-[#8a4626] hover:bg-[#70371c] text-[#fbf8f3] flex items-center justify-center gap-1.5 transition"
                    >
                      <Square className="w-3 h-3 fill-current" />
                      <span>{isUr ? 'سیشن بند کریں' : isHi ? 'सत्र रोकें (Stop)' : 'Stop Session'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid={`start-session-btn-${session.id}`}
                      onClick={() => startGuidedSession(session)}
                      className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-[#f2e8d7] hover:bg-[#26336b] hover:text-[#fbf8f3] dark:bg-[#1e2647] dark:hover:bg-[#26336b] text-[#26336b] dark:text-indigo-200 border border-[#d6c5ab] dark:border-[#3c4a7d] flex items-center justify-center gap-1.5 transition"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{isUr ? 'سیشن شروع کریں' : isHi ? 'सत्र प्रारंभ करें' : 'Start Session'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Guided Session Progress Strip */}
      {activeSession && activeSessionPoses.length > 0 && (
        <div
          data-testid="active-session-bar"
          className="p-4 rounded-2xl bg-[#26336b] text-[#fbf8f3] border border-[#1d2754] shadow-md space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Active Session · Pose {sessionStepIndex + 1} of {activeSessionPoses.length}
              </div>
              <div className="text-base font-extrabold">
                {getSessionTitle(activeSession)} — {getPoseDisplayName(activePose)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold px-3 py-1.5 rounded-xl bg-black/25 text-amber-200">
                {formatDurationMinutesSeconds(poseTimeRemaining)} left
              </span>
              <button
                type="button"
                onClick={() => setIsPlayingPose(p => !p)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#fbf8f3] text-[#26336b] hover:bg-[#f0e6d6] flex items-center gap-1.5 transition"
              >
                {isPlayingPose ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlayingPose ? 'Pause Session' : 'Resume'}</span>
              </button>
              <button
                type="button"
                onClick={stopGuidedSession}
                data-testid="active-session-stop-btn"
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#8a4626] hover:bg-[#70371c] text-[#fbf8f3] flex items-center gap-1.5 transition"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop</span>
              </button>
            </div>
          </div>

          {/* Clickable Pose Sequence Trail */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {activeSessionPoses.map((stepPose, idx) => {
              const isCurrent = idx === sessionStepIndex;
              const isDone = idx < sessionStepIndex;
              return (
                <button
                  key={`${stepPose.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    setSessionStepIndex(idx);
                    setSelectedPoseId(stepPose.id);
                    setPoseTimeRemaining(stepPose.durationSeconds);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition shrink-0 ${
                    isCurrent
                      ? 'bg-amber-400 text-[#221912] font-bold'
                      : isDone
                      ? 'bg-sky-700/80 text-sky-100'
                      : 'bg-white/10 text-indigo-100 hover:bg-white/20'
                  }`}
                >
                  {idx + 1}. {stepPose.englishName.replace(' Pose', '')} ({stepPose.durationSeconds}s)
                </button>
              );
            })}
          </div>
        </div>
      )}

      {completedSessionTitle && !activeSession && (
        <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-xs font-semibold text-sky-900 dark:text-sky-200 flex items-center justify-between gap-2">
          <span>
            Namaste! Completed Guided Session: <strong>{completedSessionTitle}</strong>.
          </span>
          <button
            type="button"
            onClick={() => setCompletedSessionTitle(null)}
            className="text-[11px] underline opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Wall Chart Reference Banner */}
      <div className="p-4 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#f4ebd9] dark:bg-[#13182b] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPosterModalOpen(true)}
            aria-label="Inspect full 20-Asana Wall Chart Poster"
            className="shrink-0 rounded-lg border border-[#c7b394] shadow-xs hover:scale-105 transition overflow-hidden"
          >
            <img
              src={yogaChartPoster}
              alt="Classical 20 Yoga Postures Chart"
              className="w-16 h-20 object-cover block"
            />
          </button>
          <div>
            <div className="text-xs font-bold text-[#8a4626] dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {isSa ? 'शास्त्रीय-योग-चित्रपटम्' : isHi ? 'शास्त्रीय 20-योगासन चार्ट एवं 30 3D आसन' : isUr ? 'روایتی 20 یوگا آسن چارٹ اور 30 3D آسن' : `Classical 20-Asana Wall Chart & ${SAMPLE_YOGA_POSES.length} Interactive 3D Poses`}
            </div>
            <p className="text-xs text-[#544034] dark:text-stone-300 mt-0.5">
              {isSa
                ? 'चित्रपटे उपलभ्यानि सर्वाणि आसनानि 3D-प्रतिरूपेण अभ्यासाय सज्जानि सन्ति।'
                : isHi
                ? 'पोस्टर के सभी योगासन महिला/पुरुष 3D मॉडल, श्वास क्रम एवं सावधानियों के साथ उपलब्ध हैं।'
                : isUr
                ? 'چارٹ کے تمام آسن مرد اور خاتون 3D ماڈل، سانس کے طریقے اور احتیاطی تدابیر کے ساتھ دستیاب ہیں۔'
                : 'Inspect the original wall chart poster or switch between Female and Male 3D instructors below.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsPosterModalOpen(true)}
          className="shrink-0 px-4 py-2 rounded-xl bg-[#8a4626] hover:bg-[#70371c] text-[#fbf8f3] font-bold text-xs shadow-xs transition flex items-center gap-1.5"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>{isSa ? 'चित्रपटं विस्तारयतु' : isHi ? 'पोस्टर देखें' : isUr ? 'پوسٹر دیکھیں' : 'Inspect Chart'}</span>
        </button>
      </div>

      {/* Main Practice Stage Container: Female-Only Pregnancy Safety Bar + Split 3D & Guide */}
      <div ref={viewerRef} className="space-y-4 scroll-mt-24">
        {modelGender === 'female' && (
        <section
          aria-label="Practice Safety Mode"
          className={`p-3.5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-3 transition ${
            effectiveIsPregnant
              ? 'bg-[#edf0fb] dark:bg-[#1e2647] border-[#26336b]/40 dark:border-indigo-700'
              : 'bg-[#fffdf9] dark:bg-[#13182b] border-[#e2d5c0] dark:border-[#273154]'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                effectiveIsPregnant
                  ? 'bg-[#26336b] text-[#fbf8f3]'
                  : 'bg-[#f2e8d7] dark:bg-[#1e2647] text-[#8a4626] dark:text-amber-300'
              }`}
            >
              {effectiveIsPregnant ? <Baby className="w-5 h-5" /> : <HeartPulse className="w-5 h-5" />}
            </div>
            <div>
              <div className="text-xs sm:text-sm font-extrabold text-[#26336b] dark:text-indigo-200 flex items-center gap-2 flex-wrap">
                <span>
                  {isSa
                    ? 'महिला-अभ्यास-स्थितिः (गर्भावस्था-सुरक्षा)'
                    : isHi
                    ? 'महिला अभ्यास सुरक्षा प्रोफ़ाइल (गर्भवती / सामान्य)'
                    : isUr
                    ? 'خواتین مشق کا حفاظتی انتخاب (حمل / عام)'
                    : 'Female Practice Safety Profile'}
                </span>
                {effectiveIsPregnant && (
                  <span
                    data-testid="prenatal-active-badge"
                    className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#26336b] text-[#fbf8f3]"
                  >
                    {isHi
                      ? `${suggestedPoses.length} सुरक्षित आसन · ${excludedPoseCount} असुरक्षित हटाए गए`
                      : `${suggestedPoses.length} Prenatal-Safe Poses · ${excludedPoseCount} Unsafe Hidden`}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5d473a] dark:text-stone-300 mt-0.5 leading-relaxed">
                {effectiveIsPregnant
                  ? isHi
                    ? 'गर्भावस्था मोड सक्रिय है: पेट पर दबाव डालने वाले, उलटे (inversion), गहरे ट्विस्ट और पीठ के बल सीधे लेटने वाले असुरक्षित आसन सुझावों से हटा दिए गए हैं।'
                    : isUr
                    ? 'حمل کے دوران محفوظ موڈ فعال ہے: پیٹ پر دباؤ ڈالنے والے، الٹے اور سخت آسن فہرست سے ہٹا دیے گئے ہیں۔'
                    : 'Prenatal filter active: prone belly-compressing, flat supine, deep abdominal twists, intense backbends & inversions are hidden from all suggestions.'
                  : isHi
                  ? `सामान्य मोड: सभी ${SAMPLE_YOGA_POSES.length} आसन (वजन घटाना व फिटनेस सहित) और ${GUIDED_YOGA_SESSIONS.length} गाइडेड सत्र उपलब्ध हैं। गर्भावस्था के सुरक्षित सुझावों के लिए "Pregnant (Prenatal Safe)" चुनें।`
                  : isUr
                  ? `عام موڈ: تمام ${SAMPLE_YOGA_POSES.length} آسن اور ${GUIDED_YOGA_SESSIONS.length} گائیڈڈ سیشنز دستیاب ہیں۔ حمل کے محفوظ آسن دیکھنے کے لیے دوسرا بٹن منتخب کریں۔`
                  : `Standard mode: all ${SAMPLE_YOGA_POSES.length} asanas (including Weight Loss & Fitness) and ${GUIDED_YOGA_SESSIONS.length} guided sessions shown. Select Pregnant mode if expecting to hide contraindicated exercises.`}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#f2e8d7] dark:bg-[#0e1222] border border-[#d6c5ab] dark:border-[#273154] shrink-0 self-start md:self-center">
            <button
              type="button"
              data-testid="pregnancy-mode-not-pregnant"
              aria-pressed={!effectiveIsPregnant}
              onClick={() => handleSetPregnant(false)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                !effectiveIsPregnant
                  ? 'bg-[#8a4626] text-[#fbf8f3] shadow-xs'
                  : 'text-[#5a4233] dark:text-stone-300 hover:bg-[#e7dac5] dark:hover:bg-[#1e2647]'
              }`}
            >
              {isSa ? 'सामान्यम्' : isHi ? 'गर्भवती नहीं (सामान्य)' : isUr ? 'حاملہ نہیں (عام)' : 'Not Pregnant'}
            </button>
            <button
              type="button"
              data-testid="pregnancy-mode-pregnant"
              aria-pressed={effectiveIsPregnant}
              onClick={() => handleSetPregnant(true)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5 ${
                effectiveIsPregnant
                  ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                  : 'text-[#26336b] dark:text-indigo-200 hover:bg-[#e7dac5] dark:hover:bg-[#1e2647]'
              }`}
            >
              <Baby className="w-3.5 h-3.5" />
              <span>{isSa ? 'गर्भिणी (सुरक्षितम्)' : isHi ? 'गर्भवती (सुरक्षित योग)' : isUr ? 'حاملہ (محفوظ یوگا)' : 'Pregnant (Prenatal Safe)'}</span>
            </button>
          </div>
        </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Meditation Audio Bar + 3D Interactive Stage (7 Columns) */}
        <div className="lg:col-span-7 space-y-3">
          {/* Serene Meditation Player */}
          <div className="p-3 rounded-2xl bg-linear-to-r from-[#26336b] to-[#6d381e] text-[#fbf8f3] border border-[#323f6b] shadow-sm flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={toggleMeditationMusic}
                aria-label={isPlayingMusic ? 'Pause Serene Meditation music' : 'Play Serene Meditation music'}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs transition shrink-0 shadow-xs ${
                  isPlayingMusic
                    ? 'bg-amber-400 text-[#221912] hover:bg-amber-300'
                    : 'bg-[#fbf8f3] text-[#26336b] hover:bg-[#efe6d6]'
                }`}
              >
                {isPlayingMusic ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>
                  {isPlayingMusic
                    ? (isSa ? 'संगीतं विरमतु' : isHi ? 'संगीत रोकें' : isUr ? 'میوزک روکیں' : 'Pause Audio')
                    : (isSa ? 'ध्यान-संगीतम्' : isHi ? 'ध्यान संगीत' : isUr ? 'مراقبہ میوزک' : 'Meditation Audio')}
                </span>
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200 truncate">
                  <Music2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">
                    {isSa
                      ? 'प्रशान्त-ध्यान-नादः · वेणु-कांस्यपात्रम्'
                      : isHi
                      ? 'सेरीन मेडिटेशन · बांसुरी एवं तिब्बती बाउल्स'
                      : isUr
                      ? 'پُرسکون مراقبہ · بانسری اور تبتی باؤلز'
                      : 'Serene Meditation · Flute & Bowls'}
                  </span>
                </div>
                <div className="text-[11px] text-[#e7dac5] font-mono">
                  {formatAudioTime(musicCurrentTime)} / {formatAudioTime(musicDuration)}
                </div>
              </div>
            </div>

            <div className="flex-1 flex items-center gap-2">
              <input
                type="range"
                aria-label="Meditation track timeline"
                min={0}
                max={musicDuration || 178.8}
                step={0.5}
                value={musicCurrentTime}
                onChange={handleSeekMusic}
                className="w-full accent-amber-400 cursor-pointer h-1.5 rounded-lg"
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsLoopingMusic(l => !l)}
                aria-label="Toggle meditation loop"
                aria-pressed={isLoopingMusic}
                title="Loop meditation music"
                className={`p-1.5 rounded-lg text-xs border transition ${
                  isLoopingMusic
                    ? 'bg-amber-400/25 border-amber-300/60 text-amber-200'
                    : 'bg-white/10 border-white/15 text-[#efe5d5] hover:bg-white/20'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsMusicMuted(m => !m)}
                aria-label={isMusicMuted ? 'Unmute meditation audio' : 'Mute meditation audio'}
                aria-pressed={isMusicMuted}
                title={isMusicMuted ? 'Unmute' : 'Mute'}
                className="p-1.5 rounded-lg text-xs bg-white/10 hover:bg-white/20 border border-white/15 text-[#fbf8f1] transition"
              >
                {isMusicMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-amber-300" />}
              </button>

              <input
                type="range"
                aria-label="Meditation volume"
                min={0}
                max={1}
                step={0.05}
                value={isMusicMuted ? 0 : musicVolume}
                onChange={e => {
                  const v = Number(e.target.value);
                  setMusicVolume(v);
                  if (v > 0 && isMusicMuted) setIsMusicMuted(false);
                }}
                className="w-16 accent-amber-300 cursor-pointer h-1 rounded-lg hidden sm:block"
              />
            </div>
          </div>

          <Yoga3DViewer
            pose={activePose}
            modelGender={modelGender}
            onModelGenderChange={handleModelGenderChange}
            isPlaying={isPlayingPose}
            onTogglePlay={() => setIsPlayingPose(p => !p)}
            onRestartPose={handleRestartPoseOrSession}
            onNextPose={handleAdvanceNext}
            poseTimeRemaining={poseTimeRemaining}
            currentLanguage={currentLanguage}
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Right: Asana Learning Experience Panel (5 Columns) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-4">
            {/* Sanskrit + English Names & Category */}
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold uppercase text-[#8a4626] dark:text-amber-300 tracking-wider">
                  {activePose.category}
                </span>
                <span className="font-semibold text-[#26336b] dark:text-indigo-300">
                  {isUr ? activePose.elementUrdu : activePose.element}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-[#26336b] dark:text-white mt-1">
                {getPoseDisplayName(activePose)}
              </h2>
              <div className="text-xs font-semibold text-[#6b5344] dark:text-stone-300 mt-0.5">
                {activePose.sanskritName} · {activePose.englishName}
              </div>
            </div>

            {/* Difficulty & Recommended Duration */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#f4ebd9] dark:bg-[#0e1222] border border-[#e2d5c0] dark:border-[#273154]">
                <span className="text-[#7c614f] dark:text-stone-400 block text-[11px]">
                  {isSa ? 'समय-सीमा' : isHi ? 'सुझाया समय' : isUr ? 'دورانیہ' : 'Hold Duration'}
                </span>
                <span className="font-bold text-[#26336b] dark:text-indigo-200 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300" />
                  {activePose.durationSeconds}s ({Math.round((activePose.durationSeconds / 60) * 10) / 10} min)
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#f4ebd9] dark:bg-[#0e1222] border border-[#e2d5c0] dark:border-[#273154]">
                <span className="text-[#7c614f] dark:text-stone-400 block text-[11px]">
                  {isSa ? 'कठिनता स्तरः' : isHi ? 'कठिनाई स्तर' : isUr ? 'مشکل کی سطح' : 'Difficulty Level'}
                </span>
                <span className="font-bold text-[#26336b] dark:text-indigo-200 flex items-center gap-1 mt-0.5">
                  <Flame className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300" />
                  {activePose.difficulty}
                </span>
              </div>
            </div>

            {/* Breathing Instructions */}
            <div className="p-3.5 rounded-xl bg-[#edf0fb] dark:bg-[#1e2647] border border-[#c7d2f0] dark:border-[#3c4a7d] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#26336b] dark:text-indigo-200">
                <Wind className="w-4 h-4 text-[#26336b] dark:text-indigo-300" />
                {isSa ? 'प्राणायाम-श्वासक्रमः' : isHi ? 'श्वास विधि (Breathing Instructions)' : isUr ? 'سانس لینے کا طریقہ' : 'Breathing Instructions'}
              </div>
              <p className="text-xs text-[#26336b] dark:text-indigo-100 leading-relaxed">
                {breathingText}
              </p>
            </div>

            {/* Prenatal Safe Guidance Card (Female mode only) */}
            {modelGender === 'female' && (
            <div
              data-testid="pose-pregnancy-guidance"
              className={`p-3 rounded-xl border text-xs space-y-1 ${
                effectiveIsPregnant
                  ? 'bg-[#edf0fb] dark:bg-[#1e2647] border-[#26336b]/40 text-[#26336b] dark:text-indigo-100'
                  : 'bg-[#f4ebd9]/60 dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#544034] dark:text-stone-300'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5 text-[#26336b] dark:text-indigo-300">
                <Baby className="w-3.5 h-3.5" />
                <span>
                  {effectiveIsPregnant
                    ? isHi
                      ? 'गर्भावस्था सुरक्षित निर्देश (Prenatal Adaptation)'
                      : isUr
                      ? 'حمل کے دوران محفوظ ہدایت'
                      : 'Prenatal Guidance (Safe Practice)'
                    : isHi
                    ? 'गर्भावस्था सलाह (Pregnancy Note)'
                    : isUr
                    ? 'حمل سے متعلق احتیاط'
                    : 'Pregnancy Note'}
                </span>
              </div>
              <p className="leading-relaxed">
                {isUr && activePose.pregnancyNoteUrdu ? activePose.pregnancyNoteUrdu : activePose.pregnancyNote}
              </p>
            </div>
            )}

            {/* Correct Posture Guidance */}
            <div className="p-3.5 rounded-xl bg-[#f8f1e7] dark:bg-[#1a1814] border border-[#e3d3bc] dark:border-amber-900/50 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#8a4626] dark:text-amber-300">
                <Compass className="w-4 h-4" />
                {isSa ? 'सम्यक्-आसन-संरेखणम्' : isHi ? 'सही मुद्रा एवं संरेखण (Correct Posture)' : isUr ? 'درست جسمانی سیدھ (Alignment)' : 'Correct Posture & Alignment'}
              </div>
              <ul className="space-y-1 text-xs text-[#4a3728] dark:text-stone-200">
                {alignmentList.map((cue, idx) => (
                  <li key={idx} className="leading-relaxed">• {cue}</li>
                ))}
              </ul>
            </div>

            {/* Step-by-Step Instructions */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#26336b] dark:text-indigo-200">
                {isSa ? 'आसन-सोपानानि' : isHi ? 'अभ्यास के चरण (Step-by-Step)' : isUr ? 'طریقہ کار کے مراحل' : 'Step-by-Step Instructions'}
              </h3>
              <ol className="space-y-2 text-xs">
                {stepsList.map((step: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-[#3a2a20] dark:text-stone-200">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#26336b] text-[#fbf8f3] font-bold text-[11px] shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Main Benefits */}
            <div className="space-y-2 pt-2 border-t border-[#e8decb] dark:border-[#273154]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#26336b] dark:text-indigo-200">
                {isSa ? 'मुख्य-स्वास्थ्य-लाभाः' : isHi ? 'मुख्य लाभ (Main Benefits)' : isUr ? 'اہم طبی فوائد' : 'Main Benefits'}
              </h3>
              <ul className="space-y-1 text-xs">
                {benefitsList.map((b: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-[#3a2a20] dark:text-stone-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Precautions & Modifications */}
            <div className="space-y-2.5 pt-2 border-t border-[#e8decb] dark:border-[#273154]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#8a4626] dark:text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                {isSa ? 'सावधानयः एवं परिवर्तनानि' : isHi ? 'सावधानियां एवं सरल विकल्प (Precautions & Modifications)' : isUr ? 'احتیاطی تدابیر اور آسان متبادل' : 'Precautions & Modifications'}
              </h3>
              <ul className="space-y-1 text-xs">
                {contraindicationsList.map((c: string, idx: number) => (
                  <li key={idx} className="text-[#5f4739] dark:text-stone-300 flex items-start gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
              <div className="p-2.5 rounded-xl bg-[#f4ebd9] dark:bg-[#0e1222] border border-[#e2d5c0] dark:border-[#273154] space-y-1">
                <div className="text-[11px] font-bold text-[#26336b] dark:text-indigo-300">
                  {isHi ? 'सरल विकल्प (Modifications)' : isUr ? 'آسان متبادل (Modifications)' : 'Accessible Modifications'}
                </div>
                {modificationsList.map((mod: string, idx: number) => (
                  <p key={idx} className="text-xs text-[#4a3728] dark:text-stone-300 leading-relaxed">
                    {mod}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Classical Yoga Posture Library with Category & Difficulty Filters */}
      <div className="space-y-4 pt-4 border-t border-[#e2d5c0] dark:border-[#273154]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#26336b] dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#8a4626] dark:text-amber-400" />
              {isSa
                ? 'योगासन-तालिका (सर्वाणि आसनानि)'
                : isHi
                ? 'सम्पूर्ण योगासन तालिका (All Asanas)'
                : isUr
                ? 'مکمل یوگا آسن چارٹ'
                : st.yogaChartTitle}
            </h2>
            <p className="text-xs text-[#6b5344] dark:text-stone-400">
              {isSa
                ? 'कस्यापि आसनस्य उपरि क्लिक् कृत्वा 3D रूपेण पश्यन्तु।'
                : isHi
                ? 'किसी भी आसन पर क्लिक करके 3D मुद्रा, सही संरेखण और श्वास विधि देखें।'
                : isUr
                ? 'کسی بھی آسن پر کلک کر کے اس کا 3D نمونہ دیکھیں۔'
                : st.yogaChartSub}
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#7c614f] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={isSa ? 'आसनं अन्विष्यतु...' : isHi ? 'आसन खोजें...' : isUr ? 'آسن تلاش کریں...' : 'Search pose name or benefit...'}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#13182b] text-[#221912] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
            />
          </div>
        </div>

        {/* Category & Difficulty Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === 'all'
                  ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                  : 'bg-[#fffdf9] dark:bg-[#13182b] text-[#4a3728] dark:text-stone-300 border border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
              }`}
            >
              {isSa ? 'सर्वाणि' : isHi ? 'सभी आसन' : isUr ? 'تمام آسن' : st.yogaAllPostures} ({suggestedPoses.length})
            </button>

            {YOGA_CATEGORIES.map((cat: YogaCategoryMeta) => {
              const count = suggestedPoses.filter((p: YogaPose) => p.category === cat.id).length;
              if (count === 0) return null;
              const isSelected = selectedCategory === cat.id;
              const label = isSa ? cat.nameSa : isHi ? cat.nameHi : isUr ? cat.nameUr : cat.name;
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                    isSelected
                      ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                      : 'bg-[#fffdf9] dark:bg-[#13182b] text-[#4a3728] dark:text-stone-300 border border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-bold text-[#8a4626] dark:text-amber-300 mr-1">Level:</span>
            {DIFFICULTY_OPTIONS.map(level => (
              <button
                type="button"
                key={level}
                data-testid={`difficulty-filter-${level.toLowerCase()}`}
                onClick={() => setSelectedDifficulty(level)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                  selectedDifficulty === level
                    ? 'bg-[#8a4626] text-[#fbf8f3]'
                    : 'bg-[#f4ebd9] dark:bg-[#13182b] text-[#5a4233] dark:text-stone-300 border border-[#e2d5c0] dark:border-[#273154]'
                }`}
              >
                {level === 'all' ? 'All Levels' : level}
              </button>
            ))}
          </div>
        </div>

        {/* Posture Cards Grid */}
        <div
          data-testid="yoga-pose-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
        >
          {filteredPoses.map((pose: YogaPose) => {
            const isSelected = pose.id === selectedPoseId;
            return (
              <button
                type="button"
                key={pose.id}
                data-testid={`yoga-pose-card-${pose.id}`}
                onClick={() => selectStandalonePose(pose)}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#26336b] ring-2 ring-[#26336b]/25 bg-[#edf0fb] dark:bg-[#1e2647] shadow-md'
                    : 'border-[#e2d5c0] dark:border-[#273154] hover:border-[#8a4626] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs hover:shadow-md'
                }`}
              >
                <div className="w-full">
                  <div className="flex items-center justify-between gap-1 mb-2 text-[11px] font-bold">
                    <span className="text-[#8a4626] dark:text-amber-300 uppercase tracking-wider">
                      {pose.chartNumber ? `#${pose.chartNumber} · ` : ''}{pose.category}
                    </span>
                    <span className="text-[#26336b] dark:text-indigo-300">
                      {pose.difficulty}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-sm text-[#26336b] dark:text-white">
                    {getPoseDisplayName(pose)}
                  </h3>

                  <div className="text-[11px] font-medium text-[#6b5344] dark:text-stone-400 italic">
                    {pose.sanskritName}
                  </div>

                  <p className="text-[11px] text-[#544034] dark:text-stone-300 mt-2 line-clamp-2">
                    {isUr && pose.benefitsUrdu ? pose.benefitsUrdu[0] : pose.benefits[0]}
                  </p>
                </div>

                <div className="w-full mt-4 pt-3 border-t border-[#ece2d2] dark:border-[#273154] flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-[#7c614f] dark:text-stone-400">
                    {pose.durationSeconds}s
                  </span>

                  <span
                    className={`text-xs font-bold inline-flex items-center gap-0.5 ${
                      isSelected ? 'text-[#26336b] dark:text-indigo-300' : 'text-[#8a4626] dark:text-amber-300'
                    }`}
                  >
                    {isSa ? '3D पश्यतु' : isHi ? '3D देखें' : isUr ? '3D دیکھیں' : st.yogaView3d}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Wall Chart Poster Lightbox Modal */}
      {isPosterModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#fbf8f3] dark:bg-[#0e1222] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-[#d6c5ab] dark:border-[#273154] flex flex-col">
            <div className="p-4 sm:p-5 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between bg-[#26336b] text-[#fbf8f3]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300" />
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg">
                    {isSa
                      ? 'शास्त्रीय 20-योगासन-चित्रपटम्'
                      : isHi
                      ? 'शास्त्रीय 20-योगासन मूल चार्ट पोस्टर'
                      : isUr
                      ? 'روایتی 20 یوگا آسن اصل چارٹ'
                      : 'Classical 20-Asana Master Wall Chart (4×5 Grid)'}
                  </h3>
                  <p className="text-xs text-indigo-100">
                    {isSa
                      ? 'चित्रे कस्यापि आसनस्य नाम्नि क्लिक् कृत्वा 3D रूपेण पश्यन्तु।'
                      : isHi
                      ? 'किसी भी आसन पर क्लिक करें और सीधे 3D मुद्रा में देखें।'
                      : isUr
                      ? 'کسی بھی آسن پر کلک کریں اور براہ راست 3D میں دیکھیں۔'
                      : 'Select any posture to immediately load it in the interactive 3D viewer.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPosterModalOpen(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 flex justify-center">
                  <div className="rounded-2xl overflow-hidden border-2 border-[#8a4626] shadow-xl bg-stone-900 max-w-xs">
                    <img
                      src={yogaChartPoster}
                      alt="Classical 20 Yoga Postures Chart Poster"
                      className="w-full h-auto object-contain"
                    />
                  </div>
                </div>

                <div className="md:col-span-7 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#8a4626] dark:text-amber-300 uppercase tracking-wider">
                      {isSa ? '20 शास्त्रीय-आसनानि' : isHi ? '20 शास्त्रीय योगासन' : isUr ? '20 روایتی آسن' : 'All Classical Asanas'}
                    </span>
                    <span className="text-xs text-[#26336b] dark:text-indigo-300 font-bold">
                      {suggestedPoses.length} Poses{isPregnant ? ' (Prenatal Safe)' : ''}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
                    {suggestedPoses.map((p, idx) => {
                      const isSelected = p.id === selectedPoseId;
                      return (
                        <button
                          type="button"
                          key={p.id}
                          onClick={() => {
                            setIsPosterModalOpen(false);
                            selectStandalonePose(p);
                          }}
                          className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between text-xs ${
                            isSelected
                              ? 'bg-[#26336b] text-[#fbf8f3] border-[#26336b] font-bold shadow-xs'
                              : 'bg-[#fffdf9] dark:bg-[#13182b] hover:bg-[#f2e8d7] dark:hover:bg-[#1e2647] border-[#e2d5c0] dark:border-[#273154] text-[#221912] dark:text-stone-200'
                          }`}
                        >
                          <div className="truncate">
                            <span className="text-[10px] opacity-75 mr-1 font-mono">#{idx + 1}</span>
                            <span className="font-semibold">{getPoseDisplayName(p)}</span>
                            <div className="text-[10px] opacity-80 truncate">{p.sanskritName}</div>
                          </div>
                          <ChevronRight className="w-4 h-4 shrink-0 opacity-60" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#e2d5c0] dark:border-[#273154] bg-[#f4ebd9] dark:bg-[#13182b] flex justify-end">
              <button
                type="button"
                onClick={() => setIsPosterModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-[#fbf8f3] font-bold text-xs shadow-xs transition"
              >
                {isSa ? 'पिदधातु' : isHi ? 'बंद करें' : isUr ? 'بند کریں' : 'Close Chart'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
