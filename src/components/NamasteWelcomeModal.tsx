import React, { useEffect, useState } from 'react';
import { Volume2, X, HandHeart } from 'lucide-react';
import namasteHostImg from '../assets/images/namaste_welcome_host_1794911784289.jpg';

interface NamasteWelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSpeakNamaste: () => void;
  isMuted?: boolean;
}

export const NamasteWelcomeModal: React.FC<NamasteWelcomeModalProps> = ({
  isOpen,
  onClose,
  onSpeakNamaste,
  isMuted = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleEnterApp = () => {
    if (!isMuted) {
      onSpeakNamaste();
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="namaste-welcome-heading"
      data-testid="namaste-welcome-modal"
      onClick={handleEnterApp}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-fadeIn"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl bg-[#fbf8f3] dark:bg-[#13182b] border border-[#e2d5c0] dark:border-[#273154] shadow-2xl overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Namaste welcome"
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-xl bg-[#fbf8f3]/90 dark:bg-[#181f36]/90 border border-[#e2d5c0] dark:border-[#323f6b] text-[#5d473a] dark:text-slate-300 hover:text-[#221912] dark:hover:text-white flex items-center justify-center transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Portrait of person joining hands in Namaste */}
        <div className="relative w-full aspect-square max-h-80 bg-linear-to-br from-[#f4ebd9] to-[#e6d5b8] dark:from-[#1a223b] dark:to-[#0e1222] overflow-hidden">
          {!imgFailed ? (
            <img
              src={namasteHostImg}
              alt="Wellness host joining hands together in a warm Namaste greeting"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-[#8a4626] dark:text-amber-300">
              <HandHeart className="w-16 h-16" />
              <span className="font-display text-2xl font-bold">Namaste</span>
            </div>
          )}

          {/* Measured contrast scrim + Spoken greeting callout */}
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/45 to-transparent pt-12 pb-4 px-6">
            <div className="inline-block rounded-2xl bg-[#fbf8f3]/95 dark:bg-[#13182b]/95 border border-[#e2d5c0] dark:border-[#323f6b] px-4 py-2.5 shadow-lg">
              <p
                id="namaste-welcome-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#26336b] dark:text-amber-200 leading-none"
              >
                &ldquo;Namaste!&rdquo;
              </p>
              <p className="text-xs text-[#5d473a] dark:text-slate-300 mt-1 font-medium">
                नमस्ते · Welcome to AarogyaBharat
              </p>
            </div>
          </div>
        </div>

        {/* Welcome Message & Actions */}
        <div className="p-5 sm:p-6 space-y-4">
          <p className="text-sm text-[#5d473a] dark:text-slate-300 leading-relaxed">
            Warm greetings from Udaipur. Consult verified doctors, check medicine safety &amp; expiry reminders, and unwind in the Wellness Arcade (games &amp; yoga).
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid="namaste-speak-btn"
              onClick={onSpeakNamaste}
              className="px-4 py-2.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#f4ebd9] dark:bg-[#181f36] text-[#26336b] dark:text-indigo-200 hover:bg-[#e8dac2] dark:hover:bg-[#1e2647] text-xs font-semibold flex items-center gap-2 transition whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>Hear Namaste</span>
            </button>

            <button
              type="button"
              data-testid="namaste-enter-btn"
              onClick={handleEnterApp}
              className="flex-1 px-5 py-2.5 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-white text-xs sm:text-sm font-bold shadow-md transition whitespace-nowrap shrink-0 text-center"
            >
              Namaste · Enter App
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
