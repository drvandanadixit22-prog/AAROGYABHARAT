import React, { useState, useRef, useEffect } from 'react';
import { UserIntake } from '../data/sampleData';
import { processAssistantMessage, AssistantAnswer } from '../utils/healthLogic';
import { Translations } from '../utils/translations';
import { getSectionText } from '../utils/uiSectionTranslations';
import { getAssistantLocale } from '../utils/assistantTranslations';
import {
  Bot,
  Send,
  ShieldAlert,
  HeartHandshake,
  UserCheck,
  Info,
  Sparkles,
  PhoneCall,
  RotateCcw,
  ChevronDown,
  MessageCircle,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface FloatingHealthAssistantProps {
  intake: UserIntake;
  onOpenIntake: () => void;
  t: Translations;
  currentLanguage: string;
  isOpen: boolean;
  setIsOpen: (val: boolean | ((prev: boolean) => boolean)) => void;
}

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  time: string;
  answerData?: AssistantAnswer;
}

export const FloatingHealthAssistant: React.FC<FloatingHealthAssistantProps> = ({
  intake,
  onOpenIntake,
  t,
  currentLanguage,
  isOpen,
  setIsOpen,
}) => {
  const locale = getAssistantLocale(currentLanguage);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-welcome',
      sender: 'assistant',
      text: t.assistantWelcome,
      time: locale.ui.justNow,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showVoicePicker, setShowVoicePicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const st = getSectionText(currentLanguage);

  useEffect(() => {
    setMessages(prev =>
      prev.length === 1 && prev[0].id === 'm-welcome'
        ? [{ ...prev[0], text: t.assistantWelcome, time: locale.ui.justNow }]
        : prev
    );
  }, [currentLanguage, t.assistantWelcome, locale.ui.justNow]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);

    const voices = window.speechSynthesis.getVoices();
    const targetLang = locale.speechLang;
    const langPrefix = targetLang.split('-')[0].toLowerCase();
    const matchedVoice =
      voices.find(v => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find(v => v.lang.toLowerCase().startsWith(langPrefix)) ||
      (langPrefix !== 'en'
        ? voices.find(v => v.lang === 'hi-IN' || v.lang.startsWith('hi') || v.name.includes('India'))
        : voices.find(v => v.lang === 'en-IN' || v.name.includes('India') || v.name.includes('Rishi')));

    if (matchedVoice) utterance.voice = matchedVoice;
    utterance.lang = targetLang;
    utterance.rate = 0.92;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleListening = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognitionAPI =
      (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setShowVoicePicker(true);
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = locale.speechLang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const speechResult = event.results[0][0].transcript;
        setInputText(speechResult);
        setIsListening(false);
        if (speechResult.trim()) {
          handleSendMessage(speechResult);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        setShowVoicePicker(true);
      };
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
      setShowVoicePicker(true);
    }
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend ?? inputText).trim();
    if (!text) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const answer = processAssistantMessage(text, intake, currentLanguage);

    const assistantMsg: Message = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: answer.reply,
      answerData: answer,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setInputText('');

    if (answer.reply && autoSpeak) {
      speakText(answer.reply);
    }
  };

  const clearChat = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setMessages([
      {
        id: 'm-welcome',
        sender: 'assistant',
        text: t.assistantWelcome,
        time: locale.ui.justNow,
      },
    ]);
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-5 right-5 z-50">
        <button
          type="button"
          data-testid="floating-ai-launcher"
          onClick={() => setIsOpen(true)}
          aria-label={t.chatDrawerTitle}
          className="px-4 py-3 rounded-full bg-linear-to-r from-[#26336b] to-[#8a4626] hover:from-[#1d2754] hover:to-[#70371c] text-[#fbf8f3] shadow-xl border border-amber-200/30 flex items-center gap-2.5 text-sm font-bold transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
            <MessageCircle className="w-4 h-4 text-white" />
          </div>
          <span>{t.chatLauncherLabel}</span>
          <span className="inline-flex rounded-full h-2 w-2 bg-amber-300" />
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="floating-ai-drawer"
      role="dialog"
      aria-label={t.chatDrawerTitle}
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-md h-[min(600px,calc(100vh-3rem))] bg-[#fbf8f3] dark:bg-[#13182b] rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] flex flex-col overflow-hidden text-[#251b14] dark:text-[#f5efe6]"
    >
      {/* Drawer Header */}
      <div className="px-4 py-3 bg-linear-to-r from-[#26336b] to-[#8a4626] text-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold truncate">{t.chatDrawerTitle}</h3>
              <span className="px-1.5 py-0.5 rounded bg-sky-400/25 text-[9px] font-extrabold uppercase tracking-wider text-sky-100 border border-sky-300/40 shrink-0">
                {locale.ui.voiceBadge}
              </span>
            </div>
            <p className="text-[10px] text-indigo-100 truncate">
              {t.assistantSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenIntake}
            title={locale.ui.intakeTooltip}
            className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold flex items-center gap-1"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span className="tabular-nums">
              {intake.age
                ? `${intake.age}${locale.ui.ageUnit}, ${intake.weight}${locale.ui.weightUnit}`
                : t.setProfile}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !autoSpeak;
              setAutoSpeak(next);
              if (!next && typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
              }
            }}
            title={autoSpeak ? locale.ui.muteTooltip : locale.ui.unmuteTooltip}
            className="p-1.5 rounded-lg hover:bg-white/20 text-indigo-50"
          >
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-amber-200" />}
          </button>

          <button
            type="button"
            onClick={clearChat}
            title={locale.ui.resetTooltip}
            className="p-1.5 rounded-lg hover:bg-white/20 text-indigo-50"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            data-testid="floating-ai-minimize"
            onClick={() => setIsOpen(false)}
            title={t.chatMinimize}
            aria-label={t.chatMinimize}
            className="px-2 py-1 rounded-lg hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-0.5"
          >
            <ChevronDown className="w-4 h-4" />
            <span className="hidden sm:inline">{t.chatMinimize}</span>
          </button>
        </div>
      </div>

      {/* Quick Test Prompt Bar */}
      <div className="px-3 py-2 bg-[#f4ebd9] dark:bg-[#0e1222] border-b border-[#e2d5c0] dark:border-[#273154] shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          <Sparkles className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300 shrink-0" />
          {locale.quickPrompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(p.text)}
              className="px-2.5 py-1 rounded-lg bg-[#fffdf9] dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#2c385f] text-[11px] font-semibold text-[#5a4638] dark:text-slate-300 hover:border-[#26336b] hover:text-[#26336b] dark:hover:text-indigo-200 whitespace-nowrap shrink-0 transition"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Log */}
      <div
        data-testid="floating-ai-messages"
        className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#fbf8f3] dark:bg-[#13182b]"
      >
        {messages.map(msg => {
          const isUser = msg.sender === 'user';
          const isEmergency = msg.answerData?.isEmergency;
          const isDistress = msg.answerData?.isDistress;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl p-3 text-xs ${
                  isUser
                    ? 'bg-[#26336b] text-white rounded-tr-xs'
                    : isEmergency
                    ? 'bg-rose-50 dark:bg-rose-950 border-2 border-rose-500 text-slate-900 dark:text-white rounded-tl-xs shadow-sm'
                    : isDistress
                    ? 'bg-amber-50 dark:bg-amber-950 border-2 border-amber-500 text-slate-900 dark:text-white rounded-tl-xs shadow-sm'
                    : 'bg-[#fffdf9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] text-[#251b14] dark:text-[#f5efe6] rounded-tl-xs'
                }`}
              >
                {/* Emergency Suppression Banner */}
                {isEmergency && (
                  <div className="space-y-2.5" data-testid="floating-ai-emergency">
                    <div className="flex items-start gap-2 text-rose-700 dark:text-rose-300 font-bold">
                      <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
                      <div>
                        <div className="text-sm font-extrabold">
                          {st.aiCriticalWarning}
                        </div>
                        <div className="text-xs font-semibold mt-0.5">
                          {msg.answerData?.banner}
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 bg-rose-600 text-white rounded-xl flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[11px]">{st.aiEmergencyBanner}</span>
                      <div className="flex items-center gap-1.5">
                        <a
                          href="tel:112"
                          className="px-2.5 py-1 bg-white text-rose-700 font-extrabold rounded-md text-[11px] flex items-center gap-1"
                        >
                          <PhoneCall className="w-3 h-3" /> {st.call112}
                        </a>
                        <a
                          href="tel:108"
                          className="px-2.5 py-1 bg-rose-800 text-white font-bold rounded-md text-[11px]"
                        >
                          108
                        </a>
                      </div>
                    </div>

                    <p className="text-[11px] text-rose-800 dark:text-rose-300">
                      {st.aiSuppressedNote}
                    </p>
                  </div>
                )}

                {/* Distress Support Banner */}
                {isDistress && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-bold">
                      <HeartHandshake className="w-4 h-4 shrink-0 text-amber-600" />
                      <span>{msg.answerData?.banner}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      {msg.answerData?.reply}
                    </p>
                    <a
                      href="tel:14416"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-[11px]"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      {st.callTeleManasBtn}
                    </a>
                  </div>
                )}

                {/* Standard Text Reply with Voice Read-Aloud Button */}
                {!isEmergency && !isDistress && (
                  <div className="space-y-2">
                    <div className="whitespace-pre-line leading-relaxed">
                      {msg.text}
                    </div>
                    {!isUser && (
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => speakText(msg.text)}
                          title={locale.ui.listenTooltip}
                          className="px-2 py-1 rounded-md bg-[#edf0fb] dark:bg-[#222c52] text-[#26336b] dark:text-indigo-200 hover:bg-[#dfe5f8] text-[10px] font-bold flex items-center gap-1 transition"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>{locale.ui.listen}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Gated Intake Prompt */}
                {msg.answerData?.requiresIntake && (
                  <div className="mt-2.5 pt-2 border-t border-[#e2d5c0] dark:border-[#273154]">
                    <button
                      type="button"
                      onClick={onOpenIntake}
                      className="px-3 py-1.5 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold text-[11px] rounded-lg flex items-center gap-1.5"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      {st.openIntakeFormBtn}
                    </button>
                  </div>
                )}

                {/* Mandatory Clinical Disclaimer */}
                {!isUser && msg.answerData?.disclaimer && (
                  <div className="mt-2 pt-1.5 border-t border-[#e2d5c0]/60 dark:border-[#273154]/60 text-[10px] text-[#7a6450] dark:text-slate-400 italic flex items-center gap-1">
                    <Info className="w-3 h-3 shrink-0" />
                    <span>{msg.answerData.disclaimer}</span>
                  </div>
                )}
              </div>

              <span className="text-[10px] text-[#7a6450] dark:text-slate-400 mt-0.5 px-1">
                {msg.time}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Voice Recording Active Indicator Banner */}
      {isListening && (
        <div className="px-4 py-2 bg-[#26336b] text-white text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mic className="w-4 h-4 text-amber-300" />
            <span>{locale.ui.listening}</span>
          </div>
          <button
            type="button"
            onClick={() => setIsListening(false)}
            className="text-[10px] underline px-2 py-0.5 bg-black/20 rounded"
          >
            {locale.ui.cancelVoice}
          </button>
        </div>
      )}

      {/* Voice Quick Picker Modal Overlay */}
      {showVoicePicker && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] rounded-2xl p-5 max-w-sm w-full border border-[#e2d5c0] dark:border-[#273154] shadow-2xl space-y-4 text-[#251b14] dark:text-[#f5efe6]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#26336b] text-white flex items-center justify-center">
                  <Mic className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-[#26336b] dark:text-indigo-200">{locale.ui.voiceModalTitle}</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowVoicePicker(false)}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white font-bold px-2 py-1"
              >
                {locale.ui.close}
              </button>
            </div>
            <p className="text-xs text-[#5a4638] dark:text-slate-300">
              {locale.ui.voiceModalDesc}
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {locale.quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setShowVoicePicker(false);
                    setInputText(prompt.text);
                    handleSendMessage(prompt.text);
                  }}
                  className="w-full text-left p-2.5 rounded-xl bg-[#edf0fb] dark:bg-[#1c2444] hover:bg-[#dfe5f8] text-xs font-semibold text-[#26336b] dark:text-indigo-200 border border-[#c8d0ef] dark:border-[#323f6b] transition flex items-center justify-between cursor-pointer"
                >
                  <span className="truncate pr-2">&ldquo;{prompt.text}&rdquo;</span>
                  <Volume2 className="w-3.5 h-3.5 shrink-0 text-[#26336b] dark:text-indigo-200" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input Bar with Voice Mic Button */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 bg-[#f4ebd9] dark:bg-[#0e1222] border-t border-[#e2d5c0] dark:border-[#273154] flex gap-2 shrink-0 items-center"
      >
        <button
          type="button"
          data-testid="floating-ai-mic"
          onClick={handleToggleListening}
          title={isListening ? locale.ui.cancelVoice : locale.ui.voiceModalTitle}
          className={`p-2.5 rounded-xl transition flex items-center justify-center cursor-pointer ${
            isListening
              ? 'bg-rose-600 text-white shadow-md'
              : 'bg-[#fffdf9] dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#2c385f] text-[#26336b] dark:text-indigo-200 hover:bg-[#f4ebd9]'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          type="text"
          data-testid="floating-ai-input"
          placeholder={isListening ? locale.ui.listening : t.askPlaceholder}
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          className="flex-1 px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#2c385f] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
        />

        <button
          type="submit"
          data-testid="floating-ai-send"
          disabled={!inputText.trim()}
          aria-label="Send message"
          className="px-3.5 py-2 bg-[#26336b] hover:bg-[#1d2754] disabled:opacity-50 text-[#fbf8f3] rounded-xl font-semibold flex items-center justify-center transition active:scale-95 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
