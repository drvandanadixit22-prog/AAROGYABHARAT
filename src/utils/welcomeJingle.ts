const MUTE_STORAGE_KEY = 'aarogya_welcome_muted';
const SESSION_PLAYED_KEY = 'aarogya_welcome_played';

let sharedAudioCtx: AudioContext | null = null;
let isCurrentlyPlaying = false;
let hasTriggeredAutoWelcome = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  return sharedAudioCtx;
}

export function isWelcomeJingleMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setWelcomeJingleMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
    if (muted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore storage quota / sandbox restrictions
  }
}

function speakAarogyaBharat(phrase = 'Namaste! Welcome to Aarogya Bharat.'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(phrase);
    utter.lang = 'en-IN';
    utter.rate = 0.92;
    utter.pitch = 1.06;
    utter.volume = 0.95;

    const voices = synth.getVoices();
    const indianVoice =
      voices.find(v => /en[-_]IN/i.test(v.lang)) ||
      voices.find(v => /hi[-_]IN/i.test(v.lang)) ||
      voices.find(v => /india|rishi|lekha|veena|neerja/i.test(v.name));
    if (indianVoice) {
      utter.voice = indianVoice;
    }

    synth.speak(utter);
  } catch {
    // Headless or speech-blocked browser fallback
  }
}

export function speakNamasteGreeting(): void {
  speakAarogyaBharat('Namaste! Welcome to Aarogya Bharat.');
}

function scheduleIndianMelody(ctx: AudioContext): void {
  const now = ctx.currentTime + 0.04;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.24, now + 0.08);
  master.gain.setValueAtTime(0.24, now + 2.3);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
  master.connect(ctx.destination);

  // Warm Tanpura drone (Sa + Pa: C4 + G4)
  [261.63, 392.0].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.16 : 0.09, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 3.05);
  });

  // Serene Raag Bhupali / Yaman ascending welcome chime: Sa Re Ga Pa Dha Sa'
  const notes = [
    { freq: 523.25, offset: 0.0, dur: 0.55 },
    { freq: 587.33, offset: 0.16, dur: 0.55 },
    { freq: 659.25, offset: 0.34, dur: 0.65 },
    { freq: 783.99, offset: 0.54, dur: 0.85 },
    { freq: 880.0, offset: 0.78, dur: 0.85 },
    { freq: 1046.5, offset: 1.05, dur: 1.45 },
  ];

  notes.forEach(({ freq, offset, dur }) => {
    const t0 = now + offset;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, t0);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.18, t0);
    harmonic.connect(harmGain);
    harmGain.connect(noteGain);

    noteGain.gain.setValueAtTime(0.0001, t0);
    noteGain.gain.exponentialRampToValueAtTime(0.28, t0 + 0.03);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(noteGain);
    noteGain.connect(master);

    osc.start(t0);
    harmonic.start(t0);
    osc.stop(t0 + dur + 0.05);
    harmonic.stop(t0 + dur + 0.05);
  });
}

/**
 * Plays the warm Indian classical chime + spoken "Aarogya Bharat" greeting.
 * Automatic open playback runs strictly once per app session unless `{ force: true }`
 * is explicitly passed from a manual button click.
 */
export async function playAarogyaBharatWelcome(options?: { force?: boolean }): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const isForced = Boolean(options?.force);

  if (!isForced) {
    if (isWelcomeJingleMuted() || hasTriggeredAutoWelcome || isCurrentlyPlaying) {
      return false;
    }
    try {
      if (sessionStorage.getItem(SESSION_PLAYED_KEY) === 'true') {
        hasTriggeredAutoWelcome = true;
        return false;
      }
    } catch {
      // Ignore storage access errors
    }
    // Synchronously claim the single auto-play slot before any async await
    hasTriggeredAutoWelcome = true;
    try {
      sessionStorage.setItem(SESSION_PLAYED_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  }

  const ctx = getAudioContext();
  if (!ctx) {
    if (isForced) {
      speakAarogyaBharat();
      return true;
    }
    return false;
  }

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      if (!isForced) {
        hasTriggeredAutoWelcome = false;
        try {
          sessionStorage.removeItem(SESSION_PLAYED_KEY);
        } catch {
          // Ignore storage errors
        }
      }
      return false;
    }
  }

  if (ctx.state !== 'running') {
    if (!isForced) {
      hasTriggeredAutoWelcome = false;
      try {
        sessionStorage.removeItem(SESSION_PLAYED_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    return false;
  }

  isCurrentlyPlaying = true;
  scheduleIndianMelody(ctx);

  window.setTimeout(() => {
    if (isForced || !isWelcomeJingleMuted()) {
      speakAarogyaBharat();
    }
  }, 280);

  window.setTimeout(() => {
    isCurrentlyPlaying = false;
  }, 3100);

  return true;
}

/**
 * Plays "Aarogya Bharat" welcome music strictly once when the app opens.
 * Because mobile browsers suspend Web Audio until the first screen tap,
 * registers single-fire touch/pointer/key unlock listeners that detach synchronously
 * on the first gesture so simultaneous touchstart + pointerdown events never replay.
 */
export function setupMobileWelcomeAutoplay(onPlayed?: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  if (isWelcomeJingleMuted() || hasTriggeredAutoWelcome) return () => {};

  let alreadyPlayedThisSession = false;
  try {
    alreadyPlayedThisSession = sessionStorage.getItem(SESSION_PLAYED_KEY) === 'true';
  } catch {
    alreadyPlayedThisSession = false;
  }
  if (alreadyPlayedThisSession) {
    hasTriggeredAutoWelcome = true;
    return () => {};
  }

  let cleanedUp = false;
  let gestureLocked = false;

  const detachListeners = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    window.removeEventListener('touchstart', handleFirstGesture);
    window.removeEventListener('pointerdown', handleFirstGesture);
    window.removeEventListener('keydown', handleFirstGesture);
  };

  const attachListeners = () => {
    if (cleanedUp) return;
    window.addEventListener('touchstart', handleFirstGesture, { passive: true, once: true });
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true, once: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true, once: true });
  };

  const handleFirstGesture = () => {
    if (gestureLocked || cleanedUp || hasTriggeredAutoWelcome) return;
    gestureLocked = true;
    detachListeners();
    void playAarogyaBharatWelcome().then(started => {
      if (started) {
        onPlayed?.();
      }
    });
  };

  const hasUserActivation =
    typeof navigator !== 'undefined' &&
    'userActivation' in navigator &&
    Boolean((navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }).userActivation?.hasBeenActive);

  if (hasUserActivation) {
    void playAarogyaBharatWelcome().then(started => {
      if (started) {
        onPlayed?.();
        detachListeners();
      } else if (!cleanedUp && !hasTriggeredAutoWelcome) {
        attachListeners();
      }
    });
  } else {
    attachListeners();
  }

  return detachListeners;
}
