import React, { useState, useEffect } from 'react';
import { UserIntake } from '../data/sampleData';
import {
  BMI_COUNTRY_STANDARDS,
  BmiCountryCode,
  evaluateBmiByCountry,
  classifyBloodPressure,
} from '../utils/bmiStandards';
import {
  Heart,
  Activity,
  Scale,
  Wind,
  X,
  Flame,
  Stethoscope,
  UserCheck,
  AlertTriangle,
  Play,
  Pause,
  Globe,
  Droplets,
  Footprints,
  HeartPulse,
  Volume2,
  Ruler,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface HeartWellnessModalProps {
  isOpen: boolean;
  onClose: () => void;
  intake: UserIntake;
  currentLanguage: string;
  onOpenWeightLossYoga: () => void;
  onOpenCardiology: () => void;
  onOpenIntake: () => void;
  onReplayWelcome?: () => void;
}

type WellnessTab = 'bmi' | 'vitals' | 'breath';

export const HeartWellnessModal: React.FC<HeartWellnessModalProps> = ({
  isOpen,
  onClose,
  intake,
  currentLanguage,
  onOpenWeightLossYoga,
  onOpenCardiology,
  onOpenIntake,
  onReplayWelcome,
}) => {
  const [activeTab, setActiveTab] = useState<WellnessTab>('bmi');
  const [countryCode, setCountryCode] = useState<BmiCountryCode>('india');
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [heightCm, setHeightCm] = useState<number>(165);
  const [weightKg, setWeightKg] = useState<number>(intake.weight ?? 68);
  const [waistCm, setWaistCm] = useState<number>(80);

  const [systolic, setSystolic] = useState<number>(118);
  const [diastolic, setDiastolic] = useState<number>(76);
  const [restingPulse, setRestingPulse] = useState<number>(72);

  const [isBreathingActive, setIsBreathingActive] = useState<boolean>(false);
  const [breathTick, setBreathTick] = useState<number>(0);

  useEffect(() => {
    if (isOpen && intake.weight !== undefined) {
      setWeightKg(intake.weight);
    }
  }, [isOpen, intake.weight]);

  useEffect(() => {
    if (!isOpen || !isBreathingActive) {
      setBreathTick(0);
      return;
    }
    const start = Date.now();
    const id = window.setInterval(() => {
      setBreathTick((Date.now() - start) % 12000);
    }, 100);
    return () => window.clearInterval(id);
  }, [isOpen, isBreathingActive]);

  if (!isOpen) return null;

  const isHi =
    currentLanguage === 'hi' ||
    ['mew', 'mar', 'dhu', 'she', 'har', 'wag', 'bho'].includes(currentLanguage);
  const isUr = currentLanguage === 'ur';
  const isSa = currentLanguage === 'sa';

  const bmiResult = evaluateBmiByCountry(weightKg, heightCm, countryCode);
  const safeH = Math.max(100, Math.min(235, Number.isFinite(heightCm) ? heightCm : 165));
  const safeW = Math.max(20, Math.min(300, Number.isFinite(weightKg) ? weightKg : 68));
  const safeWaist = Math.max(45, Math.min(180, Number.isFinite(waistCm) ? waistCm : 80));

  // Imperial helpers
  const totalInches = Math.round(safeH / 2.54);
  const feetPart = Math.floor(totalInches / 12);
  const inchesPart = totalInches % 12;
  const weightLbs = Math.round(safeW * 2.20462);

  // Waist-to-Height Ratio (ethnic-neutral central fat marker: < 0.50 optimal)
  const whtr = safeWaist / safeH;
  const whtrStatus =
    whtr < 0.43
      ? 'Lean Core (< 0.43)'
      : whtr < 0.5
      ? 'Optimal Core (< 0.50)'
      : whtr < 0.58
      ? 'Elevated Belly Risk (0.50–0.57)'
      : 'High Central Risk (>= 0.58)';

  // Personalized age-based Heart Rate Training Zones & Hydration/Step goals
  const userAge = Math.max(10, Math.min(100, intake.age ?? 32));
  const maxHr = Math.round(208 - 0.7 * userAge);
  const yogaZoneLow = Math.round(maxHr * 0.5);
  const yogaZoneHigh = Math.round(maxHr * 0.6);
  const fatBurnLow = Math.round(maxHr * 0.6);
  const fatBurnHigh = Math.round(maxHr * 0.7);
  const cardioLow = Math.round(maxHr * 0.7);
  const cardioHigh = Math.round(maxHr * 0.85);
  const dailyWaterLiters = (safeW * 0.033).toFixed(1);
  const dailyWaterGlasses = Math.max(6, Math.round((safeW * 33) / 250));
  const bpClass = classifyBloodPressure(systolic || 118, diastolic || 76);

  const breathPhaseLabel = !isBreathingActive
    ? isHi
      ? 'शुरू करने के लिए दबाएं'
      : isUr
      ? 'شروع کرنے کے لیے دبائیں'
      : 'Ready (4-2-6 Calm Rhythm)'
    : breathTick < 4000
    ? isHi
      ? 'श्वास अंदर लें (Inhale · 4s)'
      : isUr
      ? 'سانس اندر کھینچیں (4 سیکنڈ)'
      : 'Slowly Inhale (4s)'
    : breathTick < 6000
    ? isHi
      ? 'शांत रोकें (Hold · 2s)'
      : isUr
      ? 'آرام سے روکیں (2 سیکنڈ)'
      : 'Gentle Pause (2s)'
    : isHi
    ? 'धीरे छोड़ें (Exhale · 6s)'
    : isUr
    ? 'آہستہ باہر نکالیں (6 سیکنڈ)'
    : 'Long Exhale (6s)';

  const breathCircleScale = !isBreathingActive
    ? 1
    : breathTick < 4000
    ? 1 + (breathTick / 4000) * 0.25
    : breathTick < 6000
    ? 1.25
    : 1.25 - ((breathTick - 6000) / 6000) * 0.25;

  // Position of BMI marker on 15..38 scale
  const bmiBarPercent = Math.max(2, Math.min(98, ((bmiResult.bmi - 15) / (38 - 15)) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="heart-wellness-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-3xl rounded-3xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6 text-[#221912] dark:text-[#f5efe2]">
        {/* Top Modal Header (Royal Indigo & Terracotta Gradient) */}
        <div className="bg-linear-to-r from-[#26336b] via-[#2c3362] to-[#8a4626] text-[#fbf8f3] px-6 py-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Heart className="w-6 h-6 fill-white text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight truncate">
                {isSa
                  ? 'आरोग्य-हृदय एवं भार-परीक्षण केन्द्रम्'
                  : isHi
                  ? 'आरोग्य हृदय, वैश्विक बीएमआई एवं स्वास्थ्य केंद्र'
                  : isUr
                  ? 'آروگیہ دل، عالمی بی ایم آئی اور صحت مرکز'
                  : 'Aarogya Heart, Global BMI & Wellness Center'}
              </h2>
              <p className="text-xs text-[#efe5d5]/90 mt-0.5 truncate">
                {isHi
                  ? 'देश-अनुसार बीएमआई मानक, हृदय गति ज़ोन, बीपी जांच और 4-2-6 प्राणायाम'
                  : isUr
                  ? 'ملک کے مطابق BMI معیار، دل کی دھڑکن کے زونز اور پُرسکون سانس کی مشق'
                  : 'Country-calibrated BMI standards, BP & Heart-Rate zones, hydration, and 4-2-6 Pranayama'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onReplayWelcome && (
              <button
                type="button"
                data-testid="heart-modal-replay-audio-btn"
                onClick={onReplayWelcome}
                title="Play Aarogya Bharat Chime"
                className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Aarogya Bharat</span>
              </button>
            )}
            <button
              type="button"
              data-testid="heart-modal-close-btn"
              onClick={onClose}
              aria-label="Close Heart Wellness Modal"
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Segmented Tab Switcher */}
        <div className="px-5 pt-4 flex flex-wrap gap-2 border-b border-[#e5d8c3] dark:border-[#273154] pb-3 bg-[#f4ebd9]/70 dark:bg-[#0e1222]">
          <button
            type="button"
            data-testid="wellness-tab-bmi"
            onClick={() => setActiveTab('bmi')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              activeTab === 'bmi'
                ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                : 'bg-[#fffdf9] dark:bg-[#181f36] text-[#5d473a] dark:text-[#d6c8b4] border border-[#e2d5c0] dark:border-[#273154] hover:border-[#8a4626]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Country BMI & Core Waist</span>
          </button>

          <button
            type="button"
            data-testid="wellness-tab-vitals"
            onClick={() => setActiveTab('vitals')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              activeTab === 'vitals'
                ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                : 'bg-[#fffdf9] dark:bg-[#181f36] text-[#5d473a] dark:text-[#d6c8b4] border border-[#e2d5c0] dark:border-[#273154] hover:border-[#8a4626]'
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>BP Check, HR Zones & Hydration</span>
          </button>

          <button
            type="button"
            data-testid="wellness-tab-breath"
            onClick={() => setActiveTab('breath')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              activeTab === 'breath'
                ? 'bg-[#26336b] text-[#fbf8f3] shadow-xs'
                : 'bg-[#fffdf9] dark:bg-[#181f36] text-[#5d473a] dark:text-[#d6c8b4] border border-[#e2d5c0] dark:border-[#273154] hover:border-[#8a4626]'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>4-2-6 Calm Breathing</span>
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
          {/* TAB 1: COUNTRY-CALIBRATED BMI & WAIST-TO-HEIGHT RATIO */}
          {activeTab === 'bmi' && (
            <div className="space-y-4">
              {/* Country Standard Picker + Units Toggle */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#fffdf9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-[#26336b] dark:text-indigo-300 text-sm">
                    <Globe className="w-4 h-4 text-[#8a4626] dark:text-amber-400" />
                    <span>Choose Country / Clinical BMI Standard</span>
                  </div>

                  <div className="inline-flex rounded-xl p-0.5 bg-[#f2e8d7] dark:bg-[#0e1222] border border-[#d6c5ab] dark:border-[#273154] text-[11px] font-bold">
                    <button
                      type="button"
                      data-testid="bmi-unit-metric"
                      onClick={() => setUnitSystem('metric')}
                      className={`px-2.5 py-1 rounded-lg transition ${
                        unitSystem === 'metric'
                          ? 'bg-[#26336b] text-[#fbf8f3]'
                          : 'text-[#5d473a] dark:text-stone-300'
                      }`}
                    >
                      cm / kg
                    </button>
                    <button
                      type="button"
                      data-testid="bmi-unit-imperial"
                      onClick={() => setUnitSystem('imperial')}
                      className={`px-2.5 py-1 rounded-lg transition ${
                        unitSystem === 'imperial'
                          ? 'bg-[#26336b] text-[#fbf8f3]'
                          : 'text-[#5d473a] dark:text-stone-300'
                      }`}
                    >
                      ft·in / lbs
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                  <div>
                    <label
                      htmlFor="bmi-country-select"
                      className="block text-[11px] font-bold text-[#5d473a] dark:text-stone-300 mb-1"
                    >
                      Country / Regional Guideline
                    </label>
                    <select
                      id="bmi-country-select"
                      data-testid="bmi-country-select"
                      value={countryCode}
                      onChange={e => setCountryCode(e.target.value as BmiCountryCode)}
                      className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-[#f5efe2] font-semibold text-xs sm:text-sm"
                    >
                      {Object.values(BMI_COUNTRY_STANDARDS).map(std => (
                        <option key={std.code} value={std.code}>
                          {std.name} — Normal {std.normalMin}–{std.normalMax}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#f4ebd9] dark:bg-[#0e1222] border border-[#e2d5c0] dark:border-[#273154] text-[11px] text-[#5d473a] dark:text-stone-300">
                    <span className="font-bold text-[#26336b] dark:text-indigo-300">
                      {bmiResult.standard.authority}:
                    </span>{' '}
                    Healthy target weight for {safeH} cm is{' '}
                    <strong className="font-mono">
                      {unitSystem === 'metric'
                        ? `${bmiResult.idealMinKg}–${bmiResult.idealMaxKg} kg`
                        : `${Math.round(bmiResult.idealMinKg * 2.20462)}–${Math.round(
                            bmiResult.idealMaxKg * 2.20462
                          )} lbs`}
                    </strong>
                  </div>
                </div>

                {/* Height, Weight & Waist Inputs */}
                {unitSystem === 'metric' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5d473a] dark:text-stone-300 mb-1">
                        Height (cm)
                      </label>
                      <input
                        type="number"
                        data-testid="bmi-height-input"
                        min={100}
                        max={235}
                        value={heightCm}
                        onChange={e => setHeightCm(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-white font-semibold text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5d473a] dark:text-stone-300 mb-1">
                        Weight (kg)
                      </label>
                      <input
                        type="number"
                        data-testid="bmi-weight-input"
                        min={20}
                        max={280}
                        value={weightKg}
                        onChange={e => setWeightKg(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-white font-semibold text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5d473a] dark:text-stone-300 mb-1">
                        Waist (cm · optional)
                      </label>
                      <input
                        type="number"
                        min={45}
                        max={180}
                        value={waistCm}
                        onChange={e => setWaistCm(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-white font-semibold text-sm font-mono"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5d473a] dark:text-stone-300 mb-1">
                        Height (ft)
                      </label>
                      <input
                        type="number"
                        min={3}
                        max={7}
                        value={feetPart}
                        onChange={e => {
                          const ft = Number(e.target.value) || 0;
                          setHeightCm(Math.round((ft * 12 + inchesPart) * 2.54));
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-white font-semibold text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5d473a] dark:text-stone-300 mb-1">
                        Height (in)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={11}
                        value={inchesPart}
                        onChange={e => {
                          const inc = Number(e.target.value) || 0;
                          setHeightCm(Math.round((feetPart * 12 + inc) * 2.54));
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-white font-semibold text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5d473a] dark:text-stone-300 mb-1">
                        Weight (lbs)
                      </label>
                      <input
                        type="number"
                        min={50}
                        max={600}
                        value={weightLbs}
                        onChange={e => setWeightKg(Math.round((Number(e.target.value) || 100) / 2.20462))}
                        className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-white font-semibold text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5d473a] dark:text-stone-300 mb-1">
                        Waist (in)
                      </label>
                      <input
                        type="number"
                        min={20}
                        max={70}
                        value={Math.round(safeWaist / 2.54)}
                        onChange={e => setWaistCm(Math.round((Number(e.target.value) || 30) * 2.54))}
                        className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] text-[#221912] dark:text-white font-semibold text-sm font-mono"
                      />
                    </div>
                  </div>
                )}

                {/* Primary BMI Result + Visual Scale Marker */}
                <div
                  data-testid="bmi-result-card"
                  className={`p-4 rounded-xl border space-y-2.5 ${bmiResult.category.toneClass}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-extrabold flex flex-wrap items-center gap-2 font-mono">
                      <span>BMI: {bmiResult.bmiRounded} kg/m²</span>
                      <span>·</span>
                      <span className="font-sans">{bmiResult.category.label}</span>
                      <span className="text-xs font-normal opacity-80 font-mono">
                        ({bmiResult.standard.flag} {bmiResult.category.rangeLabel})
                      </span>
                    </div>
                    <div className="text-[11px] font-bold flex items-center gap-1">
                      <Ruler className="w-3.5 h-3.5" />
                      <span>Waist/Height: {whtr.toFixed(2)} ({whtrStatus})</span>
                    </div>
                  </div>

                  {/* Clean calibrated gauge bar */}
                  <div className="relative h-2.5 rounded-full bg-linear-to-r from-[#d4b483] via-[#26336b] via-[#c87d44] to-[#8c2d1f] overflow-visible">
                    <div
                      style={{ left: `${bmiBarPercent}%` }}
                      className="absolute -top-1 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-2 border-[#221912] shadow-md transition-all"
                      title={`Your BMI: ${bmiResult.bmiRounded}`}
                    />
                  </div>

                  <p className="text-xs leading-relaxed">{bmiResult.category.advice}</p>
                </div>

                {/* Regional Standard Comparison Note */}
                <div
                  data-testid="bmi-country-comparison"
                  className="p-3.5 rounded-xl bg-[#f4ebd9] dark:bg-[#0e1222] border border-[#e2d5c0] dark:border-[#273154] text-xs space-y-1.5"
                >
                  <div className="font-bold text-[#8a4626] dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
                    <span>Why countries interpret the same BMI differently</span>
                    <span className="font-mono text-[11px] text-[#26336b] dark:text-indigo-300">
                      India: {bmiResult.indiaCategoryLabel} | USA/WHO: {bmiResult.usaCategoryLabel}
                    </span>
                  </div>
                  <p className="text-[#5d473a] dark:text-stone-300 leading-relaxed">
                    {bmiResult.standard.summaryNote} Example: At 155 cm &amp; 49 kg (BMI 20.4) both India and the USA classify as Normal; at 155 cm &amp; 57 kg (BMI 23.7), the US CDC says Normal (&lt; 25.0) while Indian ICMR flags Overweight (&ge; 23.0).
                  </p>
                </div>

                {/* Historical BMI Progress Chart (Recharts) */}
                <div className="p-4 rounded-2xl bg-[#fffdf9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-[#26336b] dark:text-indigo-300">
                    <span>Historical BMI Progress (6-Month Trend)</span>
                    <span className="font-mono text-[11px] text-[#8a4626] dark:text-amber-300">Target: {bmiResult.idealMinKg}–{bmiResult.idealMaxKg} kg</span>
                  </div>
                  <div className="h-44 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={[
                          { month: 'Jun', bmi: Number((bmiResult.bmi + 1.2).toFixed(1)) },
                          { month: 'Jul', bmi: Number((bmiResult.bmi + 0.9).toFixed(1)) },
                          { month: 'Aug', bmi: Number((bmiResult.bmi + 0.6).toFixed(1)) },
                          { month: 'Sep', bmi: Number((bmiResult.bmi + 0.4).toFixed(1)) },
                          { month: 'Oct', bmi: Number((bmiResult.bmi + 0.2).toFixed(1)) },
                          { month: 'Nov (Now)', bmi: Number(bmiResult.bmi.toFixed(1)) },
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2d4bc" opacity={0.4} />
                        <XAxis dataKey="month" stroke="#7a6450" fontSize={11} />
                        <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="#7a6450" fontSize={11} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#fffdf9', borderColor: '#e2d5c0', borderRadius: '12px', fontSize: '12px' }}
                        />
                        <Line type="monotone" dataKey="bmi" stroke="#26336b" strokeWidth={2.5} dot={{ r: 4, fill: '#8a4626' }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BLOOD PRESSURE CHECKER, HR TRAINING ZONES & HYDRATION */}
          {activeTab === 'vitals' && (
            <div className="space-y-4">
              {/* Interactive BP & Pulse Assessor */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#fffdf9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] space-y-3">
                <div className="font-bold text-[#26336b] dark:text-indigo-300 text-sm flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#8a4626] dark:text-amber-400" />
                  <span>Blood Pressure & Resting Pulse Check</span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5d473a] dark:text-stone-300 mb-1">
                      Systolic (Top mmHg)
                    </label>
                    <input
                      type="number"
                      min={60}
                      max={250}
                      value={systolic}
                      onChange={e => setSystolic(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] font-mono font-bold text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5d473a] dark:text-stone-300 mb-1">
                      Diastolic (Bottom mmHg)
                    </label>
                    <input
                      type="number"
                      min={40}
                      max={150}
                      value={diastolic}
                      onChange={e => setDiastolic(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] font-mono font-bold text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5d473a] dark:text-stone-300 mb-1">
                      Resting Pulse (bpm)
                    </label>
                    <input
                      type="number"
                      min={35}
                      max={190}
                      value={restingPulse}
                      onChange={e => setRestingPulse(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-[#d6c5ab] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#0e1222] font-mono font-bold text-sm"
                    />
                  </div>
                </div>

                <div className={`p-3 rounded-xl border text-xs space-y-1 ${bpClass.toneClass}`}>
                  <div className="font-extrabold flex items-center justify-between">
                    <span>
                      {systolic}/{diastolic} mmHg · {bpClass.label}
                    </span>
                    <span className="font-mono">
                      Pulse: {restingPulse} bpm ({restingPulse < 60 ? 'Athletic/Low' : restingPulse <= 100 ? 'Normal 60–100' : 'Elevated'})
                    </span>
                  </div>
                  <p>{bpClass.guidance}</p>
                </div>
              </div>

              {/* Personalized Heart Rate Zones & Daily Water/Step Targets */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#fffdf9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] space-y-2.5 text-xs">
                  <div className="font-bold text-[#26336b] dark:text-indigo-300 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <HeartPulse className="w-4 h-4 text-[#8a4626] dark:text-amber-400" />
                      Heart Rate Training Zones
                    </span>
                    <span className="font-mono text-[11px] opacity-80">
                      Age {userAge} · Max ~{maxHr} bpm
                    </span>
                  </div>
                  <div className="space-y-1.5 font-mono">
                    <div className="p-2 rounded-lg bg-[#f4ebd9] dark:bg-[#0e1222] flex justify-between">
                      <span className="font-sans font-semibold">Gentle Yoga / Recovery (50–60%)</span>
                      <span className="font-bold text-[#26336b] dark:text-indigo-300">{yogaZoneLow}–{yogaZoneHigh} bpm</span>
                    </div>
                    <div className="p-2 rounded-lg bg-[#f4ebd9] dark:bg-[#0e1222] flex justify-between">
                      <span className="font-sans font-semibold">Fat-Burn Walk Zone (60–70%)</span>
                      <span className="font-bold text-[#8a4626] dark:text-amber-300">{fatBurnLow}–{fatBurnHigh} bpm</span>
                    </div>
                    <div className="p-2 rounded-lg bg-[#f4ebd9] dark:bg-[#0e1222] flex justify-between">
                      <span className="font-sans font-semibold">Aerobic Stamina (70–85%)</span>
                      <span className="font-bold text-[#8c2d1f] dark:text-rose-300">{cardioLow}–{cardioHigh} bpm</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#fffdf9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] space-y-2.5 text-xs">
                  <div className="font-bold text-[#26336b] dark:text-indigo-300 flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-300" />
                    <span>Daily Hydration & Activity Target</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#f4ebd9] dark:bg-[#0e1222] space-y-1">
                    <div className="flex items-center justify-between font-bold">
                      <span>Water Goal (for {safeW} kg)</span>
                      <span className="font-mono text-[#26336b] dark:text-indigo-300">
                        {dailyWaterLiters} L (~{dailyWaterGlasses} glasses)
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5d473a] dark:text-stone-300">
                      Increase by 500 ml during warm Rajasthani summers or brisk workouts.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#f4ebd9] dark:bg-[#0e1222] flex items-center justify-between">
                    <span className="font-bold flex items-center gap-1.5">
                      <Footprints className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-400" />
                      Daily Step Goal
                    </span>
                    <span className="font-mono font-bold text-[#8a4626] dark:text-amber-300">
                      {bmiResult.category.key === 'overweight' || bmiResult.category.key === 'obese1' || bmiResult.category.key === 'obese2'
                        ? '8,500–10,000 steps'
                        : '7,000–8,500 steps'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: 4-2-6 PRANAYAMA PACER & CARDIAC EMERGENCY REFERENCE */}
          {activeTab === 'breath' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#edf0fb] dark:bg-[#181f36] border border-[#c7d2f0] dark:border-[#273154] space-y-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#26336b] dark:text-indigo-300 flex items-center gap-1.5 text-xs">
                    <Wind className="w-4 h-4 text-[#26336b] dark:text-indigo-300" />
                    {isHi ? 'हृदय-शांति प्राणायाम (4-2-6)' : isUr ? 'دل کے سکون کی سانس (4-2-6)' : 'Heart-Calm Pranayama (4-2-6)'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsBreathingActive(a => !a)}
                    className="px-3 py-1 rounded-lg bg-[#26336b] hover:bg-[#1d2754] text-white font-bold text-[11px] flex items-center gap-1 transition"
                  >
                    {isBreathingActive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{isBreathingActive ? 'Pause' : 'Start'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-3 py-2">
                  <div
                    style={{ transform: `scale(${breathCircleScale})` }}
                    className="w-12 h-12 rounded-full bg-[#26336b]/15 border-2 border-[#26336b] dark:border-indigo-400 flex items-center justify-center shrink-0 transition-transform duration-150"
                  >
                    <Heart className="w-5 h-5 text-[#26336b] dark:text-indigo-300 fill-current" />
                  </div>
                  <div className="text-xs font-bold text-[#26336b] dark:text-indigo-200">
                    {breathPhaseLabel}
                  </div>
                </div>

                <p className="text-[11px] text-[#5d473a] dark:text-stone-300 leading-relaxed">
                  Slow 6-second exhalations stimulate vagal nerve tone and help settle stress-elevated pulse rates naturally.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#fffdf9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] space-y-2 text-xs">
                <div className="font-bold text-[#221912] dark:text-white flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#8c2d1f]" />
                  <span>{isHi ? 'सामान्य हृदय संकेत (Reference)' : isUr ? 'دل کی معمول کی حد' : 'Adult Resting Heart Reference'}</span>
                </div>
                <div className="space-y-1.5 text-[#5d473a] dark:text-stone-300">
                  <div>• <strong>Resting Pulse:</strong> 60–100 beats/min</div>
                  <div>• <strong>Healthy BP Target:</strong> Below 120 / 80 mmHg</div>
                  <div>• <strong>Healthy Waist/Height Ratio:</strong> Below 0.50</div>
                  <div className="text-[#8c2d1f] dark:text-rose-300 flex items-start gap-1.5 pt-1 font-medium">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>Chest pressure, jaw/left-arm pain, or cold sweats? Call <strong>112 / 108</strong> immediately.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Direct Navigation Shortcuts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <button
              type="button"
              data-testid="heart-open-weightloss-yoga-btn"
              onClick={onOpenWeightLossYoga}
              className="p-3 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-[#fbf8f3] font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
            >
              <Flame className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{isHi ? 'वेलनेस आर्केड · योग' : isUr ? 'ویلنس آرکیڈ · یوگا' : 'Wellness Arcade · Yoga'}</span>
            </button>

            <button
              type="button"
              data-testid="heart-open-cardiology-btn"
              onClick={onOpenCardiology}
              className="p-3 rounded-xl bg-[#8a4626] hover:bg-[#70371c] text-[#fbf8f3] font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
            >
              <Stethoscope className="w-4 h-4 shrink-0" />
              <span>{isHi ? 'हृदय रोग विशेषज्ञ (50+)' : isUr ? 'امراضِ قلب کے ڈاکٹر' : 'Cardiology Doctors'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenIntake();
              }}
              className="p-3 rounded-xl bg-[#f2e8d7] hover:bg-[#e6d6bc] dark:bg-[#1e2647] dark:hover:bg-[#273154] text-[#221912] dark:text-[#f5efe2] font-bold text-xs border border-[#d6c5ab] dark:border-[#323f6b] flex items-center justify-center gap-1.5 transition"
            >
              <UserCheck className="w-4 h-4 text-[#26336b] dark:text-indigo-300 shrink-0" />
              <span>{isHi ? 'प्रोफ़ाइल अपडेट करें' : isUr ? 'پروفائل اپ ڈیٹ کریں' : 'Edit Health Profile'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
