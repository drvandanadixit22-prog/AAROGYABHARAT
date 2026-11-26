import React, { useState, useRef, useEffect } from 'react';
import { UserIntake } from '../data/sampleData';
import { processAssistantMessage, AssistantAnswer } from '../utils/healthLogic';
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
  RotateCcw
} from 'lucide-react';

interface AiAssistantProps {
  intake: UserIntake;
  onOpenIntake: () => void;
  currentLanguage?: string;
}

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  time: string;
  answerData?: AssistantAnswer;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({ intake, onOpenIntake, currentLanguage = 'en' }) => {
  const locale = getAssistantLocale(currentLanguage);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'assistant',
      text: 'Namaste! I am your SwasthaIndia health assistant. You can ask me about common symptoms, how Indian medicines work, and home care in simple English.\n\nPlease note: In accordance with clinical protocols, every question is automatically monitored for emergency signs, and dosage questions require your verified intake profile.',
      time: locale.ui.justNow,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'm-init',
        sender: 'assistant',
        text: 'Chat history cleared. How can I help you today with health questions or medicine guidance?',
        time: 'Just now',
      },
    ]);
  };

  return (
    <div className="space-y-4">
      {/* Assistant Header Deck */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-100 dark:bg-indigo-900/60 text-[#26336b] dark:text-indigo-300 flex items-center justify-center">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                AarogyaBharat AI Health Assistant
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 font-bold">
                Clinical Triage Engine
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Safety-first assistant for symptoms, medicine guidance & emergency triage.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenIntake}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#26336b] dark:text-indigo-300" />
            <span>
              Intake:{' '}
              {intake.age ? `${intake.age}y, ${intake.weight}kg` : 'Not Set'}
            </span>
          </button>
          <button
            onClick={clearChat}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100"
            title="Reset Chat"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Test Prompt Pills */}
      <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
        <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300" />
          Quick Test Scenarios (Click to test protocols):
        </div>
        <div className="flex flex-wrap gap-1.5">
          {locale.quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt.text)}
              className="px-2.5 py-1 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-500 hover:text-[#26336b] font-medium transition"
            >
              {prompt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 min-h-[420px] max-h-[560px] overflow-y-auto space-y-4">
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
                className={`max-w-2xl rounded-2xl p-4 text-xs sm:text-sm ${
                  isUser
                    ? 'bg-[#26336b] text-white rounded-tr-xs'
                    : isEmergency
                    ? 'bg-rose-50 dark:bg-rose-950/80 border-2 border-rose-500 text-slate-900 dark:text-white rounded-tl-xs shadow-md'
                    : isDistress
                    ? 'bg-amber-50 dark:bg-amber-950/80 border-2 border-amber-500 text-slate-900 dark:text-white rounded-tl-xs shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-tl-xs'
                }`}
              >
                {/* Emergency Red Banner per Spec (normal reply is withheld!) */}
                {isEmergency && (
                  <div className="space-y-3">
                    <div className="flex items-start gap-2.5 text-rose-700 dark:text-rose-300 font-bold">
                      <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5 text-rose-600 animate-bounce" />
                      <div>
                        <div className="text-base sm:text-lg tracking-tight">
                          CRITICAL MEDICAL WARNING
                        </div>
                        <div className="text-xs font-semibold mt-0.5">
                          {msg.answerData?.banner}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-rose-600 text-white rounded-xl text-xs flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">
                        Emergency Services (India):
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href="tel:112"
                          className="px-3 py-1 bg-white text-rose-700 font-extrabold rounded-md shadow-xs flex items-center gap-1"
                        >
                          <PhoneCall className="w-3.5 h-3.5" /> Call 112
                        </a>
                        <a
                          href="tel:108"
                          className="px-3 py-1 bg-rose-800 text-white font-bold rounded-md"
                        >
                          Ambulance: 108
                        </a>
                      </div>
                    </div>

                    <p className="text-xs text-rose-800 dark:text-rose-300">
                      Standard text reply is intentionally suppressed in accordance with patient safety triage protocols.
                    </p>
                  </div>
                )}

                {/* Distress Banner per Spec */}
                {isDistress && (
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold">
                      <HeartHandshake className="w-5 h-5 shrink-0 text-amber-600" />
                      <span>{msg.answerData?.banner}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {msg.answerData?.reply}
                    </p>
                    <div className="pt-2">
                      <a
                        href="tel:14416"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        Call Tele-MANAS (14416)
                      </a>
                    </div>
                  </div>
                )}

                {/* Normal Text Reply */}
                {!isEmergency && !isDistress && (
                  <div className="whitespace-pre-line leading-relaxed">
                    {msg.text}
                  </div>
                )}

                {/* Gated Intake Prompt Notice */}
                {msg.answerData?.requiresIntake && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                    <button
                      onClick={onOpenIntake}
                      className="px-4 py-1.5 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold text-xs rounded-lg shadow-xs flex items-center gap-1.5"
                    >
                      <UserCheck className="w-4 h-4" />
                      Open Health Intake Form Now
                    </button>
                  </div>
                )}

                {/* Mandatory Disclaimer on Every Assistant Reply per Spec */}
                {!isUser && msg.answerData?.disclaimer && (
                  <div className="mt-3 pt-2 border-t border-slate-200/80 dark:border-slate-700/80 text-[11px] text-slate-500 dark:text-slate-400 italic flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    <span>{msg.answerData.disclaimer}</span>
                  </div>
                )}
              </div>

              <span className="text-[10px] text-slate-400 mt-1 px-1">
                {msg.time}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          placeholder="Ask about a medicine, symptom, or cold remedy in simple English..."
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          className="flex-1 px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="px-5 py-3 bg-[#26336b] hover:bg-[#1d2754] disabled:opacity-50 text-white rounded-2xl font-semibold shadow-xs flex items-center justify-center transition active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
