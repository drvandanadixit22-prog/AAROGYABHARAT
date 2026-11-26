import React, { useState, useEffect, useRef } from 'react';
import {
  STORAGE_EXPIRY_REMINDERS_KEY,
  notifyExpiryRemindersUpdated,
} from '../utils/privacyAndReminders';
import {
  Clock,
  Video,
  Upload,
  Camera,
  Film,
  PlayCircle,
  BellRing,
  Trash2,
  ArrowLeft,
  CircleDot,
  Square,
  AlertTriangle,
  CheckCircle2,
  X,
} from 'lucide-react';

export interface ExpiryReminderItem {
  id: string;
  medicineName: string;
  expiryDate: string;
  batchNumber: string;
  sourceType: 'recorded-video' | 'video' | 'photo' | 'manual';
  videoFileName?: string;
  videoSizeLabel?: string;
  videoObjectUrl?: string;
  thumbnailDataUrl?: string;
  notes: string;
}

interface ExpiryDateReminderSectionProps {
  onBack?: () => void;
  isCompactModal?: boolean;
}

function getDaysRemaining(expiryDate: string): number {
  const target = new Date(expiryDate);
  if (Number.isNaN(target.getTime())) return 0;
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatSeconds(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export const ExpiryDateReminderSection: React.FC<ExpiryDateReminderSectionProps> = ({
  onBack,
  isCompactModal = false,
}) => {
  const [expiryItems, setExpiryItems] = useState<ExpiryReminderItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_EXPIRY_REMINDERS_KEY);
      if (saved) return JSON.parse(saved) as ExpiryReminderItem[];
    } catch {
      // fallback
    }
    return [
      {
        id: 'exp-1',
        medicineName: 'Paracetamol 500mg',
        expiryDate: '2027-11-30',
        batchNumber: 'BAT-8842',
        sourceType: 'video',
        videoFileName: 'paracetamol_strip_rotation.mp4',
        notes: 'Scanned via uploaded strip video',
      },
      {
        id: 'exp-2',
        medicineName: 'Amoxicillin 250mg',
        expiryDate: '2027-06-15',
        batchNumber: 'BAT-3391',
        sourceType: 'photo',
        notes: 'Captured from blister pack photo',
      },
    ];
  });

  // Video capture / upload state
  const [captureMode, setCaptureMode] = useState<'record' | 'upload' | 'photo'>('record');
  const [newMedName, setNewMedName] = useState<string>('');
  const [newExpDate, setNewExpDate] = useState<string>('');
  const [newBatchNo, setNewBatchNo] = useState<string>('');

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoName, setVideoName] = useState<string>('');
  const [videoSize, setVideoSize] = useState<string>('');
  const [capturedThumbnailUrl, setCapturedThumbnailUrl] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState<string | null>(null);
  const [expandedVideoId, setExpandedVideoId] = useState<string | null>(null);

  // Live Camera + MediaRecorder state
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const playbackVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const serializable = expiryItems.map(({ videoObjectUrl: _omit, ...rest }) => rest);
      localStorage.setItem(STORAGE_EXPIRY_REMINDERS_KEY, JSON.stringify(serializable));
      notifyExpiryRemindersUpdated();
    } catch {
      // ignore storage quota
    }
  }, [expiryItems]);

  const stopCameraStream = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
    setIsCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const handleOpenCamera = async () => {
    setCameraError(null);
    setStatusNotice(null);
    setCaptureMode('record');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera recording is unavailable in this browser. Please switch to "Upload Video" below.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      window.setTimeout(() => {
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = stream;
          void liveVideoRef.current.play();
        }
      }, 60);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Camera permission was blocked or no camera was detected.';
      setCameraError(
        `${msg} You can still upload any recorded medicine video using the "Upload Video" tab.`
      );
      setIsCameraOpen(false);
    }
  };

  const handleStartRecording = () => {
    if (!streamRef.current) return;
    setCameraError(null);
    chunksRef.current = [];
    setRecordingSeconds(0);

    try {
      const mimeType =
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
          ? 'video/webm;codecs=vp8'
          : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/webm')
          ? 'video/webm'
          : '';
      const recorder = mimeType
        ? new MediaRecorder(streamRef.current, { mimeType })
        : new MediaRecorder(streamRef.current);

      recorder.ondataavailable = ev => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        const blob = new Blob(chunksRef.current, { type: mimeType || 'video/webm' });
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        const recordedUrl = URL.createObjectURL(blob);
        const stamp = new Date().toISOString().slice(11, 19).replace(/:/g, '-');
        setVideoUrl(recordedUrl);
        setVideoName(`medicine_expiry_${stamp}.webm`);
        setVideoSize(formatBytes(blob.size));
        if (!newExpDate) {
          const nextYear = new Date();
          nextYear.setMonth(nextYear.getMonth() + 8);
          setNewExpDate(nextYear.toISOString().slice(0, 10));
        }
        setStatusNotice(
          `Video recorded (${formatBytes(blob.size)})! Review it below, optionally capture a label frame, and enter the medicine name & expiry date.`
        );
        stopCameraStream();
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds(s => s + 1);
      }, 1000);
    } catch {
      setCameraError('Live MediaRecorder is not supported on this device. Please use "Upload Video".');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      stopCameraStream();
    }
  };

  const handleVideoFileSelect = (file: File | undefined) => {
    if (!file) return;
    stopCameraStream();
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    const objUrl = URL.createObjectURL(file);
    setVideoUrl(objUrl);
    setVideoName(file.name);
    setVideoSize(formatBytes(file.size));
    setCapturedThumbnailUrl(null);
    setCaptureMode('upload');

    const cleanHint = file.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim();
    if (!newMedName.trim() && cleanHint.length >= 3) {
      setNewMedName(cleanHint.replace(/\b\w/g, c => c.toUpperCase()));
    }
    if (!newExpDate) {
      const nextYear = new Date();
      nextYear.setMonth(nextYear.getMonth() + 8);
      setNewExpDate(nextYear.toISOString().slice(0, 10));
    }
    setStatusNotice(
      `Video "${file.name}" (${formatBytes(file.size)}) uploaded. Play or capture a frame to verify batch and expiry date.`
    );
  };

  const handlePhotoFileSelect = (file: File | undefined) => {
    if (!file) return;
    stopCameraStream();
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCapturedThumbnailUrl(reader.result);
        setStatusNotice(`Photo "${file.name}" attached. Confirm the medicine name & expiry date below.`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCaptureFrameFromVideo = () => {
    const videoEl = playbackVideoRef.current;
    if (!videoEl || videoEl.videoWidth === 0 || videoEl.videoHeight === 0) {
      if (!newBatchNo.trim()) {
        setNewBatchNo(`BAT-${Math.floor(1000 + Math.random() * 9000)}`);
      }
      setStatusNotice('Video ready. Enter the medicine name, expiry date, and batch number to save your reminder.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(480, videoEl.videoWidth);
    canvas.height = Math.round((canvas.width / videoEl.videoWidth) * videoEl.videoHeight);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      setCapturedThumbnailUrl(canvas.toDataURL('image/jpeg', 0.85));
    }
    if (!newBatchNo.trim()) {
      setNewBatchNo(`BAT-${Math.floor(1000 + Math.random() * 9000)}`);
    }
    setStatusNotice('Frame captured from video! Verify the printed expiry date below and click Save.');
  };

  const handleSaveReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim() || !newExpDate) return;

    const sourceType: ExpiryReminderItem['sourceType'] =
      captureMode === 'record' && videoUrl
        ? 'recorded-video'
        : videoUrl
        ? 'video'
        : captureMode === 'photo' || capturedThumbnailUrl
        ? 'photo'
        : 'manual';

    const newItem: ExpiryReminderItem = {
      id: `exp-${Date.now()}`,
      medicineName: newMedName.trim(),
      expiryDate: newExpDate,
      batchNumber: newBatchNo.trim() || `BAT-${Math.floor(1000 + Math.random() * 9000)}`,
      sourceType,
      videoFileName: videoUrl ? videoName || undefined : undefined,
      videoSizeLabel: videoUrl ? videoSize || undefined : undefined,
      videoObjectUrl: videoUrl || undefined,
      thumbnailDataUrl: capturedThumbnailUrl || undefined,
      notes:
        sourceType === 'recorded-video'
          ? `Recorded camera video (${videoName || 'live capture'})`
          : sourceType === 'video'
          ? `Uploaded video: ${videoName}`
          : sourceType === 'photo'
          ? 'Captured via pack photo'
          : 'Manual expiry reminder',
    };

    setExpiryItems(prev => [newItem, ...prev]);
    setSaveSuccessNotice(`Saved Expiry Date Reminder for "${newItem.medicineName}" (${newItem.expiryDate}).`);
    setNewMedName('');
    setNewExpDate('');
    setNewBatchNo('');
    setVideoUrl(null);
    setVideoName('');
    setVideoSize('');
    setCapturedThumbnailUrl(null);
    setStatusNotice(null);
  };

  const expiredCount = expiryItems.filter(i => getDaysRemaining(i.expiryDate) < 0).length;
  const expiringSoonCount = expiryItems.filter(i => {
    const d = getDaysRemaining(i.expiryDate);
    return d >= 0 && d <= 45;
  }).length;

  return (
    <section
      className="space-y-6"
      data-testid="expiry-date-reminder-standalone"
    >
      {/* Top Crimson Hero Banner matching the red Expiry Date Reminder line under the Ambulance bar */}
      <div className="rounded-3xl bg-linear-to-r from-red-600 via-rose-600 to-red-700 text-white p-6 sm:p-7 shadow-lg border border-red-400/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/20 text-amber-200 text-xs font-extrabold uppercase tracking-wider">
              <Clock className="w-4 h-4" />
              <span>Standalone Medicine Safety Tool</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Expiry Date Reminder
            </h1>
            <p className="text-xs sm:text-sm text-red-50 max-w-2xl leading-relaxed">
              Separate from the Medicines shop — record a live camera video or upload a video of your home medicine strip or bottle to log batch numbers and never take an expired medicine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-black/20 border border-white/20 text-xs font-mono">
              <span className="font-bold">{expiryItems.length}</span> Saved ·{' '}
              <span className={expiredCount > 0 ? 'text-amber-300 font-extrabold' : ''}>
                {expiredCount} Expired
              </span>{' '}
              · {expiringSoonCount} Expiring Soon
            </div>

            {onBack && (
              <button
                type="button"
                data-testid="expiry-section-back-btn"
                onClick={onBack}
                className="px-4 py-2.5 rounded-xl bg-white text-red-700 hover:bg-red-50 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition"
              >
                {isCompactModal ? <X className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                <span>{isCompactModal ? 'Close' : 'Back to Consultation'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split: Video Creator/Uploader + Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: Make a Video OR Upload a Video */}
        <div className="lg:col-span-7 bg-[#fffdf9] dark:bg-[#13182b] rounded-3xl border border-[#e2d5c0] dark:border-[#273154] p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#251b14] dark:text-white flex items-center gap-2">
              <Video className="w-5 h-5 text-red-600 dark:text-rose-400" />
              <span>Make a Video or Upload a Video</span>
            </h2>
            <p className="text-xs text-[#6b5344] dark:text-slate-300 mt-0.5">
              Rotate the blister strip or bottle slowly so the printed EXP date &amp; Batch No. are easy to read.
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              data-testid="expiry-mode-record-btn"
              onClick={() => {
                setCaptureMode('record');
                setCameraError(null);
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                captureMode === 'record'
                  ? 'bg-red-600 text-white border-red-600 shadow-xs'
                  : 'bg-[#f4ebd9] dark:bg-[#181f36] border-[#dcccb3] dark:border-[#2c385f] text-[#251b14] dark:text-slate-200'
              }`}
            >
              <CircleDot className="w-4 h-4 shrink-0" />
              <span>Make / Record Video</span>
            </button>

            <button
              type="button"
              data-testid="expiry-mode-upload-btn"
              onClick={() => {
                stopCameraStream();
                setCaptureMode('upload');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                captureMode === 'upload'
                  ? 'bg-[#26336b] text-white border-[#26336b] shadow-xs'
                  : 'bg-[#f4ebd9] dark:bg-[#181f36] border-[#dcccb3] dark:border-[#2c385f] text-[#251b14] dark:text-slate-200'
              }`}
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span>Upload Video</span>
            </button>

            <button
              type="button"
              data-testid="expiry-mode-photo-btn"
              onClick={() => {
                stopCameraStream();
                setCaptureMode('photo');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                captureMode === 'photo'
                  ? 'bg-[#8a4626] text-white border-[#8a4626] shadow-xs'
                  : 'bg-[#f4ebd9] dark:bg-[#181f36] border-[#dcccb3] dark:border-[#2c385f] text-[#251b14] dark:text-slate-200'
              }`}
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span>Attach Photo</span>
            </button>
          </div>

          {/* 1. Make / Record Live Video */}
          {captureMode === 'record' && (
            <div className="p-4 rounded-2xl bg-[#f4ebd9]/70 dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#323f6b] space-y-3">
              {!isCameraOpen ? (
                <div className="text-center py-6 space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-rose-950/60 text-red-600 dark:text-rose-300 flex items-center justify-center mx-auto">
                    <Video className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#251b14] dark:text-white">
                      Record a Short Video of Your Medicine Pack
                    </div>
                    <p className="text-xs text-[#5a4638] dark:text-slate-300 max-w-md mx-auto">
                      Open your device camera right here, hold your strip or bottle in front of the lens, and record a quick clip.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="expiry-start-camera-btn"
                    onClick={() => void handleOpenCamera()}
                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-sm transition"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Open Camera to Make Video</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border-2 border-red-500">
                    <video
                      ref={liveVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    {isRecording && (
                      <div className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-mono font-extrabold flex items-center gap-1.5 shadow-md">
                        <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                        <span>REC · {formatSeconds(recordingSeconds)}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {!isRecording ? (
                      <button
                        type="button"
                        data-testid="expiry-start-rec-btn"
                        onClick={handleStartRecording}
                        className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
                      >
                        <CircleDot className="w-4 h-4" />
                        <span>Start Recording Video</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-testid="expiry-stop-rec-btn"
                        onClick={handleStopRecording}
                        className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm border border-red-400"
                      >
                        <Square className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                        <span>Stop &amp; Use Recorded Video</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={stopCameraStream}
                      className="px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] text-xs font-semibold text-[#5a4638] dark:text-slate-300"
                    >
                      Close Camera
                    </button>
                  </div>
                </div>
              )}

              {cameraError && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{cameraError}</span>
                </div>
              )}
            </div>
          )}

          {/* 2. Upload Video File */}
          {captureMode === 'upload' && (
            <div className="p-5 rounded-2xl bg-[#f4ebd9]/70 dark:bg-[#181f36] border-2 border-dashed border-[#c7b392] dark:border-[#323f6b] space-y-3 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#26336b] text-white flex items-center justify-center mx-auto">
                <Film className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-bold text-[#251b14] dark:text-white">
                  Choose a Medicine Video File (MP4, WebM, MOV)
                </div>
                <p className="text-xs text-[#5a4638] dark:text-slate-300 mt-0.5">
                  Select a video from your phone gallery or computer showing the medicine pack &amp; expiry date.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-bold cursor-pointer shadow-xs transition">
                <Upload className="w-4 h-4" />
                <span>Choose Video File</span>
                <input
                  type="file"
                  accept="video/*"
                  data-testid="expiry-standalone-video-input"
                  className="hidden"
                  onChange={e => handleVideoFileSelect(e.target.files?.[0])}
                />
              </label>
            </div>
          )}

          {/* 3. Attach Photo */}
          {captureMode === 'photo' && (
            <div className="p-5 rounded-2xl bg-[#f4ebd9]/70 dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#323f6b] space-y-3">
              <label className="block text-xs font-bold text-[#251b14] dark:text-white">
                Upload Blister Strip / Bottle Photo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={e => handlePhotoFileSelect(e.target.files?.[0])}
                className="w-full text-xs text-[#5a4638] dark:text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#8a4626] file:text-white cursor-pointer"
              />
            </div>
          )}

          {/* Recorded / Uploaded Video Playback & Frame Capture */}
          {videoUrl && (
            <div className="p-4 rounded-2xl bg-[#edf0fb] dark:bg-[#18203c] border border-[#bcc6ef] dark:border-[#323f6b] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#26336b] dark:text-indigo-200 truncate">
                  Ready Video: {videoName} ({videoSize})
                </span>
                <button
                  type="button"
                  onClick={handleCaptureFrameFromVideo}
                  className="px-3 py-1.5 rounded-lg bg-[#8a4626] hover:bg-[#72381d] text-white font-bold text-[11px]"
                >
                  Capture Label Snapshot
                </button>
              </div>
              <video
                ref={playbackVideoRef}
                src={videoUrl}
                controls
                playsInline
                className="w-full max-h-56 rounded-xl bg-black border border-[#dcccb3] dark:border-[#323f6b]"
              />
            </div>
          )}

          {capturedThumbnailUrl && (
            <div className="rounded-xl overflow-hidden border border-[#26336b] max-h-36">
              <img
                src={capturedThumbnailUrl}
                alt="Captured medicine label"
                className="w-full h-36 object-cover"
              />
            </div>
          )}

          {statusNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-200 font-medium">
              {statusNotice}
            </div>
          )}
        </div>

        {/* Right 5 cols: Save Expiry Date Reminder Form */}
        <div className="lg:col-span-5 bg-[#fffdf9] dark:bg-[#13182b] rounded-3xl border border-[#e2d5c0] dark:border-[#273154] p-5 sm:p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-[#251b14] dark:text-white flex items-center gap-2">
            <BellRing className="w-5 h-5 text-red-600 dark:text-rose-400" />
            <span>Save Expiry Date Reminder</span>
          </h2>

          {saveSuccessNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{saveSuccessNotice}</span>
            </div>
          )}

          <form onSubmit={handleSaveReminder} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-bold text-[#251b14] dark:text-white mb-1">
                Medicine Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                data-testid="expiry-med-name-input"
                value={newMedName}
                onChange={e => setNewMedName(e.target.value)}
                placeholder="e.g. Paracetamol 500mg / Cough Syrup"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-sm text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-red-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#251b14] dark:text-white mb-1">
                  Expiry Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  data-testid="expiry-date-input"
                  value={newExpDate}
                  onChange={e => setNewExpDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-sm text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-red-600"
                />
              </div>
              <div>
                <label className="block font-bold text-[#251b14] dark:text-white mb-1">
                  Batch Number
                </label>
                <input
                  type="text"
                  value={newBatchNo}
                  onChange={e => setNewBatchNo(e.target.value)}
                  placeholder="e.g. BAT-4412"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-sm text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-red-600"
                />
              </div>
            </div>

            <button
              type="submit"
              data-testid="save-expiry-reminder-btn"
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs sm:text-sm shadow-sm transition"
            >
              Save Expiry Date Reminder
            </button>
          </form>
        </div>
      </div>

      {/* Saved Expiry Reminders Grid */}
      <div className="space-y-3">
        <h3 className="text-base font-extrabold text-[#251b14] dark:text-white">
          Your Tracked Medicine Expiry Reminders ({expiryItems.length})
        </h3>

        {expiryItems.length === 0 ? (
          <div className="p-8 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] text-center text-xs text-[#6b5344] dark:text-slate-400">
            No medicine expiry reminders saved yet. Record or upload a medicine video above to start tracking.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {expiryItems.map(item => {
              const daysLeft = getDaysRemaining(item.expiryDate);
              const isExpired = daysLeft < 0;
              const isExpiringSoon = daysLeft >= 0 && daysLeft <= 45;
              return (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl border bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-3 flex flex-col justify-between ${
                    isExpired
                      ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/20'
                      : isExpiringSoon
                      ? 'border-amber-400'
                      : 'border-[#e2d5c0] dark:border-[#273154]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[#8a4626] dark:text-amber-300 font-bold tabular-nums">
                        {item.batchNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase tabular-nums ${
                          isExpired
                            ? 'bg-rose-600 text-white'
                            : isExpiringSoon
                            ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                        }`}
                      >
                        {isExpired
                          ? 'Expired'
                          : isExpiringSoon
                          ? `Expiring · ${daysLeft}d left`
                          : `Safe · ${daysLeft}d left`}
                      </span>
                    </div>

                    <h4 className="font-bold text-base text-[#251b14] dark:text-white">
                      {item.medicineName}
                    </h4>

                    <div className="text-xs text-[#5a4638] dark:text-slate-300">
                      <strong>Expiry Date:</strong>{' '}
                      <span className="font-mono font-bold text-red-700 dark:text-rose-300 tabular-nums">
                        {item.expiryDate}
                      </span>
                    </div>

                    {item.thumbnailDataUrl && (
                      <div className="rounded-xl overflow-hidden border border-[#e2d5c0] dark:border-[#273154] max-h-28">
                        <img
                          src={item.thumbnailDataUrl}
                          alt={`Captured frame for ${item.medicineName}`}
                          className="w-full h-28 object-cover"
                        />
                      </div>
                    )}

                    {item.videoObjectUrl && expandedVideoId === item.id && (
                      <div className="rounded-xl overflow-hidden border border-[#26336b] bg-black">
                        <video
                          src={item.videoObjectUrl}
                          controls
                          playsInline
                          className="w-full max-h-44 object-contain"
                        />
                      </div>
                    )}

                    <div className="text-[11px] text-[#6b5344] dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span>{item.notes}</span>
                      {item.videoSizeLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{item.videoSizeLabel}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#ebe0cd] dark:border-[#273154] flex justify-between items-center gap-2">
                    {item.videoObjectUrl ? (
                      <button
                        type="button"
                        onClick={() => setExpandedVideoId(prev => (prev === item.id ? null : item.id))}
                        className="text-xs font-semibold text-[#26336b] dark:text-indigo-300 hover:underline flex items-center gap-1"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>{expandedVideoId === item.id ? 'Hide Video' : 'Play Video'}</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#6b5344] dark:text-slate-400 inline-flex items-center gap-1">
                        <BellRing className="w-3.5 h-3.5 text-red-600 dark:text-rose-400" />
                        <span>Reminder Active</span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setExpiryItems(prev => prev.filter(i => i.id !== item.id))}
                      className="text-xs text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
