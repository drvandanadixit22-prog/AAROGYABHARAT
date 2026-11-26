import React, { useState, useEffect } from 'react';
import {
  MedicineOrder,
  ORDER_STAGES,
  OrderStage,
  SAMPLE_ORDERS,
  SAMPLE_HOME_REMEDIES,
  UserIntake,
} from '../data/sampleData';
import {
  getNextOrderStage,
  getPreviousOrderStage,
  filterHomeRemedies,
} from '../utils/healthLogic';
import { Translations } from '../utils/translations';
import { getSectionText, fmtText } from '../utils/uiSectionTranslations';
import {
  CheckCircle2,
  Clock,
  Truck,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  ChevronRight,
  ChevronLeft,
  Store,
  MapPin,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';

interface DeliveryTrackerProps {
  intake: UserIntake;
  onOpenIntake: () => void;
  t?: Translations;
  currentLanguage?: string;
  orders?: MedicineOrder[];
  onUpdateOrders?: React.Dispatch<React.SetStateAction<MedicineOrder[]>>;
  selectedOrderId?: string;
  onSelectOrderId?: (id: string) => void;
}

const DEFAULT_STAGE_TIMES: Record<OrderStage, string> = {
  order_placed: 'Nov 10, 09:30 AM',
  confirmed: 'Nov 10, 10:15 AM',
  packed: 'Nov 10, 11:45 AM',
  dispatched: 'Nov 10, 01:30 PM',
  out_for_delivery: 'Nov 10, 03:15 PM',
  delivered: 'Nov 10, 04:45 PM',
};

const ORDERS_STORAGE_KEY = 'aarogya_orders_v1';

export const DeliveryTracker: React.FC<DeliveryTrackerProps> = ({
  t,
  currentLanguage = 'en',
  intake,
  orders: controlledOrders,
  onUpdateOrders,
  selectedOrderId: controlledSelectedOrderId,
  onSelectOrderId,
}) => {
  const [localOrders, setLocalOrders] = useState<MedicineOrder[]>(() => {
    if (typeof window === 'undefined') return SAMPLE_ORDERS;
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return SAMPLE_ORDERS;
  });
  const [localSelectedOrderId, setLocalSelectedOrderId] = useState<string>(SAMPLE_ORDERS[0].id);

  const orders = controlledOrders ?? localOrders;
  const setOrders = onUpdateOrders ?? setLocalOrders;
  const selectedOrderId = controlledSelectedOrderId ?? localSelectedOrderId;
  const setSelectedOrderId = onSelectOrderId ?? setLocalSelectedOrderId;

  const [remedySearch, setRemedySearch] = useState<string>('');
  const [remedyTopic, setRemedyTopic] = useState<string>('all');
  const [simulateSevereSymptoms, setSimulateSevereSymptoms] = useState<boolean>(false);

  useEffect(() => {
    if (controlledOrders) return;
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(localOrders));
    } catch {
      // ignore storage quota
    }
  }, [localOrders, controlledOrders]);

  const st = getSectionText(currentLanguage);
  const activeOrder = orders.find(o => o.id === selectedOrderId) || orders[0];
  const isDelivered = activeOrder.currentStage === 'delivered';

  const setOrderStageDirect = (stage: OrderStage) => {
    setOrders(prev =>
      prev.map(ord => {
        if (ord.id === activeOrder.id) {
          return {
            ...ord,
            currentStage: stage,
            deliveredAt: stage === 'delivered' ? 'Today at 04:45 PM' : undefined,
          };
        }
        return ord;
      })
    );
  };

  const stepForward = () => {
    setOrders(prev =>
      prev.map(ord => {
        if (ord.id === activeOrder.id) {
          const next = getNextOrderStage(ord.currentStage);
          return {
            ...ord,
            currentStage: next,
            deliveredAt: next === 'delivered' ? 'Today at 04:45 PM' : undefined,
          };
        }
        return ord;
      })
    );
  };

  const stepBack = () => {
    setOrders(prev =>
      prev.map(ord => {
        if (ord.id === activeOrder.id) {
          const prevStage = getPreviousOrderStage(ord.currentStage);
          return {
            ...ord,
            currentStage: prevStage,
            deliveredAt: undefined,
          };
        }
        return ord;
      })
    );
  };

  const toggleDelayed = () => {
    setOrders(prev =>
      prev.map(ord => {
        if (ord.id === activeOrder.id) {
          const newDelayed = !ord.isDelayed;
          return {
            ...ord,
            isDelayed: newDelayed,
            delayReason: newDelayed
              ? 'Distribution hub transit delay due to heavy urban rainfall and road waterlogging.'
              : undefined,
            newEstimatedDelivery: newDelayed ? 'Tomorrow by 11:30 AM' : undefined,
          };
        }
        return ord;
      })
    );
  };

  const resetOrdersDemo = () => {
    setOrders(SAMPLE_ORDERS);
    setSelectedOrderId(SAMPLE_ORDERS[0].id);
  };

  const { safeRemedies, blockedRemedies } = filterHomeRemedies(
    SAMPLE_HOME_REMEDIES,
    intake,
    simulateSevereSymptoms
  );

  const REMEDY_TOPICS: Array<{ id: string; label: string; keywords: string[] }> = [
    { id: 'all', label: `All (${safeRemedies.length})`, keywords: [] },
    { id: 'weight', label: 'Weight & Metabolism', keywords: ['weight', 'metabolism', 'glycemic', 'craving'] },
    { id: 'respiratory', label: 'Cold, Cough & Sinus', keywords: ['cold', 'cough', 'throat', 'sinus', 'voice'] },
    { id: 'digestion', label: 'Acidity & Digestion', keywords: ['indigestion', 'acidity', 'constipation', 'loose', 'nausea', 'gut'] },
    { id: 'pain', label: 'Joints, Sleep & Skin', keywords: ['stiffness', 'feet', 'cramp', 'sleep', 'stress', 'headache', 'fever', 'eye', 'sunburn', 'tooth', 'mouth', 'itching', 'ear'] },
  ];

  const displayedSafeRemedies = safeRemedies.filter(r => {
    const q = remedySearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.mildCondition.toLowerCase().includes(q) ||
      r.supportiveSuggestion.toLowerCase().includes(q) ||
      r.checkBeforeUse.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (remedyTopic === 'all') return true;
    const topicObj = REMEDY_TOPICS.find(tp => tp.id === remedyTopic);
    if (!topicObj) return true;
    const text = `${r.mildCondition} ${r.supportiveSuggestion}`.toLowerCase();
    return topicObj.keywords.some(k => text.includes(k));
  });

  const currentStageIndex = ORDER_STAGES.findIndex(s => s.stage === activeOrder.currentStage);
  const activeStageInfo = st.stageLabels[activeOrder.currentStage];

  return (
    <div className="space-y-6">
      {/* Top Deck: Order Selector & Demo State Controls */}
      <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-[#26336b] dark:text-indigo-200 text-xs font-bold uppercase tracking-wider mb-1">
              <Truck className="w-3.5 h-3.5" />
              {st.liveLogisticsBadge}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#251b14] dark:text-white">
              {t?.ordersTitle || 'Medicine Order Tracking & Supportive Home Care'}
            </h1>
            <p className="text-xs sm:text-sm text-[#6b5344] dark:text-slate-400">
              {t?.ordersSubtitle || 'Track 6-stage delivery progression from pharmacy dispatch to doorstep arrival.'}
            </p>
          </div>

          {/* Select order dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#6b5344] dark:text-slate-400">{st.orderSelectLabel}</span>
            <select
              value={selectedOrderId}
              onChange={e => setSelectedOrderId(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-xs sm:text-sm font-semibold text-[#251b14] dark:text-white"
            >
              {orders.map(o => (
                <option key={o.id} value={o.id}>
                  {o.orderNumber} ({st.stageLabels[o.currentStage].label})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stage Progression Controls */}
        <div className="p-3.5 bg-[#f4ebd9] dark:bg-[#181f36] rounded-xl border border-[#e2d5c0] dark:border-[#273154] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#251b14] dark:text-slate-200">{st.demoControlsLabel}</span>
            <span className="text-[#6b5344] dark:text-slate-400 hidden sm:inline">{st.demoControlsHint}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={stepBack}
              disabled={currentStageIndex <= 0}
              className="px-3 py-1.5 bg-[#fffdf9] dark:bg-[#13182b] border border-[#dcccb3] dark:border-[#323f6b] rounded-lg text-[#5a4638] dark:text-slate-300 font-semibold disabled:opacity-40 hover:bg-[#ebe0cd] flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> {st.stepBackBtn}
            </button>
            <button
              type="button"
              onClick={stepForward}
              disabled={currentStageIndex >= ORDER_STAGES.length - 1}
              className="px-3 py-1.5 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold rounded-lg shadow-xs disabled:opacity-40 flex items-center gap-1 active:scale-95"
            >
              {st.stepForwardBtn} <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={toggleDelayed}
              className={`px-3 py-1.5 rounded-lg font-semibold border transition ${
                activeOrder.isDelayed
                  ? 'bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                  : 'bg-[#fffdf9] dark:bg-[#13182b] border-[#dcccb3] dark:border-[#323f6b] text-[#5a4638] dark:text-slate-300 hover:border-amber-400'
              }`}
            >
              {activeOrder.isDelayed ? `⚠ ${st.delayedOnBtn}` : st.simulateDelayBtn}
            </button>
            <button
              type="button"
              onClick={resetOrdersDemo}
              title="Reset order tracking progress"
              className="px-2.5 py-1.5 rounded-lg border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#13182b] text-[#6b5344] dark:text-slate-300 hover:border-[#8a4626] flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Active Order Details Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl border border-[#ebe0cd] dark:border-[#273154] bg-[#f7f1e6]/50 dark:bg-[#181f36]/60 text-xs">
          <div>
            <div className="text-slate-400">{st.orderRefLabel}</div>
            <div className="font-mono font-bold text-[#251b14] dark:text-slate-200 text-sm mt-0.5 tabular-nums">
              {activeOrder.orderNumber}
            </div>
            <div className="text-[#6b5344] dark:text-slate-400 mt-0.5">{st.placedLabel} {activeOrder.placedAt}</div>
          </div>

          <div>
            <div className="text-slate-400 flex items-center gap-1">
              <Store className="w-3 h-3 text-[#26336b] dark:text-indigo-300" />
              <span>{st.pharmacyLabel}</span>
            </div>
            <div className="font-semibold text-[#251b14] dark:text-slate-200 mt-0.5">
              {activeOrder.pharmacyName}
            </div>
            <div className="text-[#6b5344] dark:text-slate-400 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              <span className="truncate">{activeOrder.deliveryAddress}</span>
            </div>
          </div>

          <div>
            <div className="text-slate-400">{fmtText(st.itemsCountFmt, { count: activeOrder.items.length })}</div>
            <div className="font-medium text-[#251b14] dark:text-slate-200 mt-0.5">
              {activeOrder.items.map(i => `${i.quantity}x ${i.medicineName}`).join(', ')}
            </div>
            <div className="font-bold text-[#26336b] dark:text-indigo-300 mt-0.5 tabular-nums flex flex-wrap items-center gap-2">
              <span>{fmtText(st.totalRupeesFmt, { amount: activeOrder.totalAmount })}</span>
              {activeOrder.invoiceNumber && (
                <span className="font-mono text-[11px] font-semibold text-[#8a4626] dark:text-amber-300">
                  · {activeOrder.invoiceNumber}
                </span>
              )}
            </div>
            {(activeOrder.couponCode || activeOrder.bankOfferLabel) && (
              <div className="text-[11px] text-sky-700 dark:text-sky-300 font-semibold mt-0.5">
                Saved ₹{activeOrder.discountAmount ?? 0}{' '}
                {activeOrder.couponCode ? `(${activeOrder.couponCode})` : ''}{' '}
                {activeOrder.bankOfferLabel ? `· ${activeOrder.bankOfferLabel}` : ''}
              </div>
            )}
          </div>
        </div>

        {/* Delayed Alert Banner if active */}
        {activeOrder.isDelayed && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-sm">{st.shipmentDelayedTitle}</div>
              <div><strong>{st.reasonPrefix}</strong> {activeOrder.delayReason}</div>
              <div><strong>{st.newEtaPrefix}</strong> {activeOrder.newEstimatedDelivery}</div>
            </div>
          </div>
        )}

        {/* Six Stages Tracker Pipeline (Interactive) */}
        <div className="pt-4">
          <div className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-4">
            {st.stagesHeading}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {ORDER_STAGES.map((s, idx) => {
              const isPast = idx < currentStageIndex;
              const isCurrent = idx === currentStageIndex;
              const stageInfo = st.stageLabels[s.stage];

              return (
                <button
                  type="button"
                  key={s.stage}
                  onClick={() => setOrderStageDirect(s.stage)}
                  className={`p-3.5 rounded-xl border text-xs text-left transition relative flex flex-col justify-between cursor-pointer ${
                    isCurrent
                      ? 'border-[#26336b] bg-[#edf0fb] dark:bg-indigo-950/60 shadow-xs ring-2 ring-[#26336b]/20'
                      : isPast
                      ? 'border-sky-300 bg-sky-50/40 dark:border-sky-800 dark:bg-sky-950/25 text-slate-700 dark:text-slate-300'
                      : 'border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b]/60 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                        {fmtText(st.stepNumFmt, { n: s.stepNumber })}
                      </span>
                      {isPast ? (
                        <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      ) : isCurrent ? (
                        <div className="w-2.5 h-2.5 rounded-full bg-[#26336b] dark:bg-indigo-400 ring-4 ring-indigo-200 dark:ring-indigo-900" />
                      ) : (
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                      )}
                    </div>
                    <div
                      className={`font-bold ${
                        isCurrent
                          ? 'text-[#26336b] dark:text-indigo-200 text-sm'
                          : isPast
                          ? 'text-slate-800 dark:text-slate-200'
                          : 'text-slate-500'
                      }`}
                    >
                      {stageInfo.label}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200/70 dark:border-slate-700 text-[11px] text-slate-500 w-full">
                    {isCurrent ? (
                      <span className="font-semibold text-[#26336b] dark:text-indigo-300">
                        {st.inProgress}
                      </span>
                    ) : isPast ? (
                      <span className="text-sky-700 dark:text-sky-400">{st.completed}</span>
                    ) : (
                      <span>{st.upcoming}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Current Stage Detailed Message & Next Expected Step */}
          <div className="mt-4 p-4 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#26336b] dark:text-indigo-300" />
                <span className="font-bold text-[#251b14] dark:text-white">
                  {st.currentStatusLabel} ({activeStageInfo.label}):
                </span>
                <span className="text-[#5a4638] dark:text-slate-300">
                  {activeStageInfo.message}
                </span>
              </div>
              <span className="text-slate-500 font-mono tabular-nums">
                {DEFAULT_STAGE_TIMES[activeOrder.currentStage]}
              </span>
            </div>

            <div className="text-[#6b5344] dark:text-slate-400">
              <strong>{st.nextExpectedLabel}</strong>{' '}
              {activeStageInfo.nextStep}
            </div>

            {isDelivered && (
              <div className="pt-2 border-t border-[#e2d5c0] dark:border-[#273154] text-sky-700 dark:text-sky-400 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {fmtText(st.deliveredNoticeFmt, { time: activeOrder.deliveredAt || 'Nov 10, 04:45 PM' })}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* HOME CARE SUGGESTIONS WHILE WAITING FOR DELIVERY */}
      {!isDelivered ? (
        <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-[#8a4626] dark:text-amber-200 text-xs font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300" />
                {st.supportiveCareBadge}
              </div>
              <h2 className="text-lg font-bold text-[#251b14] dark:text-white">
                {t?.homeCareTitle || 'Ayurvedic & Home Remedies for Mild Conditions'}
              </h2>
              <p className="text-xs text-[#6b5344] dark:text-slate-400">
                {st.supportiveCareBadge}
              </p>
            </div>

            {/* Severe symptom test toggle */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5 cursor-pointer bg-[#f4ebd9] dark:bg-[#181f36] p-2 rounded-xl border border-[#e2d5c0] dark:border-[#273154]">
                <input
                  type="checkbox"
                  checked={simulateSevereSymptoms}
                  onChange={e => setSimulateSevereSymptoms(e.target.checked)}
                  className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
                <span className="font-semibold text-rose-600 dark:text-rose-400 text-[11px]">
                  {st.simulateSevereLabel}
                </span>
              </label>
            </div>
          </div>

          {/* Mandatory Label Per Spec */}
          <div className="p-3 bg-[#edf0fb] dark:bg-[#18203c] border border-[#b7c2ef] dark:border-[#323f6b] rounded-xl text-xs font-semibold text-[#26336b] dark:text-indigo-200 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#26336b] dark:text-indigo-300 shrink-0" />
            <span>
              {t?.homeCareLabel || 'Supportive care only. Not a replacement for prescribed medicine.'}
            </span>
          </div>

          {/* Severe symptom warning block */}
          {simulateSevereSymptoms && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/80 border-2 border-rose-500 text-rose-900 dark:text-rose-100 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-rose-700 dark:text-rose-300">
                <ShieldAlert className="w-5 h-5" />
                <span>{st.severeDetectedTitle}</span>
              </div>
              <p>{st.severeDetectedBody}</p>
            </div>
          )}

          {/* Remedy Topic & Search Filters */}
          {!simulateSevereSymptoms && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {REMEDY_TOPICS.map(topic => (
                    <button
                      key={topic.id}
                      type="button"
                      data-testid={`remedy-topic-${topic.id}`}
                      onClick={() => setRemedyTopic(topic.id)}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold border transition ${
                        remedyTopic === topic.id
                          ? 'bg-[#26336b] text-white border-[#26336b] shadow-xs'
                          : 'bg-[#f4ebd9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#5a4638] dark:text-slate-300 hover:border-[#26336b]'
                      }`}
                    >
                      {topic.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  data-testid="remedy-search-input"
                  value={remedySearch}
                  onChange={e => setRemedySearch(e.target.value)}
                  placeholder="Search symptom or herb (e.g. weight, cough, ginger)..."
                  className="w-full sm:w-64 px-3 py-1.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-xs text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="home-remedies-grid">
                {displayedSafeRemedies.map(rem => (
                  <div
                    key={rem.id}
                    className="p-4 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#f7f1e6]/50 dark:bg-[#181f36]/60 text-xs space-y-2.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#251b14] dark:text-white text-sm">
                          {rem.mildCondition}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 font-semibold">
                          {st.mildOnlyBadge}
                        </span>
                      </div>

                      <div className="mt-2 p-2.5 rounded-xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#ebe0cd] dark:border-[#273154]">
                        <div className="text-[11px] font-bold text-[#26336b] dark:text-indigo-300 uppercase tracking-wide">
                          {st.supportiveSuggestionHeading}
                        </div>
                        <div className="font-medium text-[#251b14] dark:text-slate-200 mt-0.5">
                          {rem.supportiveSuggestion}
                        </div>
                      </div>

                      <div className="mt-2 text-[#5a4638] dark:text-slate-400">
                        <strong className="text-[#251b14] dark:text-slate-300">{st.checkBeforeUseLabel}</strong>{' '}
                        {rem.checkBeforeUse}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 italic">
                        {st.prescriptionNote}
                      </span>
                      <span className="text-sky-700 dark:text-sky-300 font-semibold">{st.verifiedSafeProfile}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Blocked Remedies according to User Profile */}
              {blockedRemedies.length > 0 && (
                <div className="pt-2">
                  <div className="text-xs font-bold text-[#5a4638] dark:text-slate-400 mb-2 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>
                      {fmtText(st.screenedOutFmt, { count: blockedRemedies.length })}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {blockedRemedies.map(({ remedy, reason }) => (
                      <div
                        key={remedy.id}
                        className="p-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-2"
                      >
                        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                        <div>
                          <strong>{remedy.mildCondition} ({remedy.supportiveSuggestion.split(',')[0]}):</strong>{' '}
                          {reason}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 text-center bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] text-xs text-slate-500">
          {st.orderDeliveredSummary}
        </div>
      )}
    </div>
  );
};
