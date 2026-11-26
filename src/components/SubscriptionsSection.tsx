import React, { useState } from 'react';
import {
  ActiveSubscription,
  BillingCycle,
  SUBSCRIPTION_PLANS,
  SubscriptionPlan,
  buildSubscriptionQrPayload,
  calculateAnnualSavingsEstimate,
  getPlanPrice,
  getSubscriptionUiText,
  getYearlyBillingSavingsPercent,
} from '../utils/subscriptionData';
import { fmtText } from '../utils/uiSectionTranslations';
import { SubscriptionQrCode } from './SubscriptionQrCode';
import {
  ArrowRight,
  Calculator,
  Check,
  HeartHandshake,
  Info,
  QrCode,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';

interface SubscriptionsSectionProps {
  activeSubscription: ActiveSubscription | null;
  onActivateSubscription: (sub: ActiveSubscription) => void;
  onCancelSubscription: () => void;
  onBrowseDoctorsWithDiscount: () => void;
  currentLanguage: string;
}

export const SubscriptionsSection: React.FC<SubscriptionsSectionProps> = ({
  activeSubscription,
  onActivateSubscription,
  onCancelSubscription,
  onBrowseDoctorsWithDiscount,
  currentLanguage,
}) => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    activeSubscription?.billingCycle ?? 'yearly'
  );
  const [pendingPlan, setPendingPlan] = useState<SubscriptionPlan | null>(null);
  const [subscriberName, setSubscriberName] = useState<string>(
    activeSubscription?.subscriberName || ''
  );

  // Interactive Savings Estimator & QR Pass state
  const [calcTierId, setCalcTierId] = useState<SubscriptionPlan['id']>('family');
  const [qrTierId, setQrTierId] = useState<SubscriptionPlan['id']>(
    activeSubscription?.tierId ?? 'family'
  );
  const [qrMode, setQrMode] = useState<'subscribe' | 'member-pass'>('subscribe');
  const [visitsPerYear, setVisitsPerYear] = useState<number>(8);
  const [avgConsultFee, setAvgConsultFee] = useState<number>(500);

  const ui = getSubscriptionUiText(currentLanguage);
  const maxYearlySavingsPct = Math.max(
    ...SUBSCRIPTION_PLANS.map(p => getYearlyBillingSavingsPercent(p))
  );

  const calcPlan =
    SUBSCRIPTION_PLANS.find(p => p.id === calcTierId) || SUBSCRIPTION_PLANS[1];
  const qrPlan =
    SUBSCRIPTION_PLANS.find(p => p.id === qrTierId) || SUBSCRIPTION_PLANS[1];
  const qrPriceInr = getPlanPrice(qrPlan, billingCycle);
  const qrPayload = buildSubscriptionQrPayload({
    tierId: qrMode === 'member-pass' && activeSubscription ? activeSubscription.tierId : qrPlan.id,
    billingCycle:
      qrMode === 'member-pass' && activeSubscription
        ? activeSubscription.billingCycle
        : billingCycle,
    priceInr:
      qrMode === 'member-pass' && activeSubscription
        ? activeSubscription.priceInr
        : qrPriceInr,
    discountPercent:
      qrMode === 'member-pass' && activeSubscription
        ? activeSubscription.discountPercent
        : qrPlan.discountPercent,
    subscriberName: activeSubscription?.subscriberName || subscriberName,
    mode: qrMode === 'member-pass' && activeSubscription ? 'member-pass' : 'subscribe',
  });
  const savingsEstimate = calculateAnnualSavingsEstimate(
    visitsPerYear,
    avgConsultFee,
    calcPlan,
    billingCycle
  );

  const handleConfirmActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPlan) return;
    const priceInr = getPlanPrice(pendingPlan, billingCycle);
    onActivateSubscription({
      tierId: pendingPlan.id,
      billingCycle,
      discountPercent: pendingPlan.discountPercent,
      priceInr,
      activatedAt: new Date().toLocaleDateString(),
      subscriberName: subscriberName.trim() || 'Aarogya Member',
    });
    setPendingPlan(null);
  };

  return (
    <div className="space-y-8" data-testid="subscriptions-section">
      {/* 1. Editorial Hero Header */}
      <div className="bg-linear-to-br from-[#26336b] via-[#1b2452] to-[#5d311c] text-[#fbf8f3] rounded-2xl p-6 sm:p-8 border border-[#323f6b] shadow-md">
        <div className="max-w-3xl space-y-3">
          <div className="text-xs font-semibold text-[#efe5d5]/90 tracking-wide">
            {ui.sectionKicker}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#fbf8f3] tracking-tight text-balance">
            {ui.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#efe5d5]/90 leading-relaxed">
            {ui.heroSubtitle}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href="#subscription-plans"
              className="px-5 py-2.5 bg-[#fbf8f3] hover:bg-[#f2e8d7] text-[#26336b] font-bold text-xs sm:text-sm rounded-xl shadow-sm transition inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>{ui.plansHeading}</span>
              <ArrowRight className="w-4 h-4 text-[#8a4626]" />
            </a>
            <button
              type="button"
              onClick={onBrowseDoctorsWithDiscount}
              className="px-4 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-[#fbf8f3] font-semibold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Stethoscope className="w-4 h-4 text-amber-300" />
              <span>{ui.browseDoctorsDiscountBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Active Subscription Status Banner (when active) */}
      {activeSubscription && (
        <div
          data-testid="active-subscription-banner"
          className="bg-[#edf0fb] dark:bg-[#18203c] rounded-2xl border border-[#b7c2ef] dark:border-[#3c4a7d] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#26336b] dark:text-indigo-300">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{ui.activePlanTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{activeSubscription.subscriberName}</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-[#221912] dark:text-white">
              {fmtText(ui.activePlanSubFmt, {
                plan: ui.planNames[activeSubscription.tierId].name,
                cycle:
                  activeSubscription.billingCycle === 'monthly'
                    ? ui.billingMonthly
                    : ui.billingYearly,
                pct: activeSubscription.discountPercent,
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="browse-doctors-discounted-btn"
              onClick={onBrowseDoctorsWithDiscount}
              className="px-4 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>{ui.browseDoctorsDiscountBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-testid="cancel-subscription-btn"
              onClick={onCancelSubscription}
              className="px-3.5 py-2 bg-[#fffdf9] dark:bg-[#13182b] border border-[#dcccb3] dark:border-[#323f6b] text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0"
            >
              {ui.cancelPlanBtn}
            </button>
          </div>
        </div>
      )}

      {/* 3. Why We Offer These Subscriptions */}
      <section
        aria-labelledby="why-subscriptions-heading"
        data-testid="why-subscriptions-section"
        className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 sm:p-7 shadow-xs space-y-5"
      >
        <div className="max-w-3xl space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8a4626] dark:text-amber-300">
            <HeartHandshake className="w-4 h-4 shrink-0" />
            <span>AarogyaBharat Care Philosophy</span>
          </div>
          <h2
            id="why-subscriptions-heading"
            className="text-xl sm:text-2xl font-bold text-[#251b14] dark:text-white text-balance"
          >
            {ui.whySectionTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#6b5344] dark:text-slate-400 leading-relaxed">
            {ui.whySectionIntro}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ui.reasons.map(reason => (
            <div
              key={reason.title}
              className="p-4 sm:p-5 rounded-xl border border-[#ebe0cd] dark:border-[#273154] bg-[#f7f1e6]/60 dark:bg-[#181f36]/60 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-[#251b14] dark:text-white">
                {reason.title}
              </h3>
              <p className="text-xs text-[#5a4638] dark:text-slate-300 leading-relaxed">
                {reason.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Plans Grid + Monthly / Yearly Billing Toggle */}
      <section id="subscription-plans" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#251b14] dark:text-white">
              {ui.plansHeading}
            </h2>
            <p className="text-xs sm:text-sm text-[#6b5344] dark:text-slate-400">
              {ui.plansSubheading}
            </p>
          </div>

          {/* Interactive Monthly / Yearly Segmented Control */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#273154] self-start md:self-auto">
            <button
              type="button"
              data-testid="billing-toggle-monthly"
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                billingCycle === 'monthly'
                  ? 'bg-[#26336b] text-white shadow-xs'
                  : 'text-[#5a4638] dark:text-slate-300 hover:text-[#251b14] dark:hover:text-white'
              }`}
            >
              {ui.billingMonthly}
            </button>
            <button
              type="button"
              data-testid="billing-toggle-yearly"
              onClick={() => setBillingCycle('yearly')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                billingCycle === 'yearly'
                  ? 'bg-[#26336b] text-white shadow-xs'
                  : 'text-[#5a4638] dark:text-slate-300 hover:text-[#251b14] dark:hover:text-white'
              }`}
            >
              <span>{ui.billingYearly}</span>
              <span className="ml-1.5 text-[11px] opacity-90 font-normal">
                ({fmtText(ui.yearlySaveFmt, { pct: maxYearlySavingsPct })})
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SUBSCRIPTION_PLANS.map(plan => {
            const copy = ui.planNames[plan.id];
            const priceInr = getPlanPrice(plan, billingCycle);
            const yearlySavingsPct = getYearlyBillingSavingsPercent(plan);
            const isActiveThisExactPlan =
              activeSubscription?.tierId === plan.id &&
              activeSubscription?.billingCycle === billingCycle;

            return (
              <div
                key={plan.id}
                data-testid={`subscription-card-${plan.id}`}
                className={`rounded-2xl border p-6 flex flex-col justify-between space-y-5 transition ${
                  isActiveThisExactPlan
                    ? 'border-[#26336b] ring-2 ring-[#26336b]/20 bg-[#edf0fb]/70 dark:bg-[#1a2342] shadow-sm'
                    : plan.recommended
                    ? 'border-[#8a4626] dark:border-amber-500/60 bg-[#fffdf9] dark:bg-[#13182b] shadow-sm'
                    : 'border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs'
                }`}
              >
                <div className="space-y-4">
                  {/* Quiet unboxed kicker line */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6b5344] dark:text-slate-400">
                    <span className="font-semibold text-[#8a4626] dark:text-amber-300">
                      {plan.recommended ? ui.recommendedLabel : copy.audience}
                    </span>
                    <span className="font-bold text-[#26336b] dark:text-indigo-300 tabular-nums whitespace-nowrap">
                      {fmtText(ui.offConsultationsFmt, { pct: plan.discountPercent })}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#251b14] dark:text-white">
                      {copy.name}
                    </h3>
                    <div className="text-xs text-[#6b5344] dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span>{fmtText(ui.membersCoveredFmt, { count: plan.membersCovered })}</span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="pt-2 border-t border-[#ebe0cd] dark:border-[#273154]">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        data-testid={`plan-price-${plan.id}`}
                        className="text-3xl font-extrabold text-[#26336b] dark:text-indigo-200 tabular-nums"
                      >
                        ₹{priceInr}
                      </span>
                      <span className="text-xs text-[#6b5344] dark:text-slate-400">
                        {billingCycle === 'monthly' ? ui.perMonth : ui.perYear}
                      </span>
                    </div>
                    {billingCycle === 'yearly' && (
                      <div className="text-[11px] text-[#8a4626] dark:text-amber-300 font-medium mt-0.5 tabular-nums">
                        ₹{Math.round(priceInr / 12)} {ui.perMonth} · {yearlySavingsPct}% lower than monthly
                      </div>
                    )}
                  </div>

                  {/* Benefits */}
                  <ul className="space-y-2 text-xs text-[#5a4638] dark:text-slate-300">
                    {copy.perks.map(perk => (
                      <li key={perk} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#26336b] dark:text-indigo-300 shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  data-testid={`select-plan-btn-${plan.id}`}
                  disabled={isActiveThisExactPlan}
                  onClick={() => setPendingPlan(plan)}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 ${
                    isActiveThisExactPlan
                      ? 'bg-sky-700 text-white cursor-default'
                      : 'bg-[#26336b] hover:bg-[#1d2754] text-white shadow-xs'
                  }`}
                >
                  {isActiveThisExactPlan
                    ? ui.activePlanBtn
                    : activeSubscription
                    ? ui.switchToPlanBtn
                    : ui.activatePlanBtn}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Consultation Savings Estimator */}
      <section
        aria-labelledby="savings-estimator-heading"
        className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              id="savings-estimator-heading"
              className="text-lg font-bold text-[#251b14] dark:text-white flex items-center gap-2"
            >
              <Calculator className="w-5 h-5 text-[#26336b] dark:text-indigo-300" />
              <span>{ui.calculatorTitle}</span>
            </h2>
            <p className="text-xs text-[#6b5344] dark:text-slate-400 mt-0.5">
              {ui.calculatorSub}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SUBSCRIPTION_PLANS.map(plan => (
              <button
                key={`calc-${plan.id}`}
                type="button"
                onClick={() => setCalcTierId(plan.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition whitespace-nowrap shrink-0 ${
                  calcTierId === plan.id
                    ? 'bg-[#26336b] text-white border-[#26336b]'
                    : 'bg-[#f4ebd9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#5a4638] dark:text-slate-300'
                }`}
              >
                {ui.planNames[plan.id].name} ({plan.discountPercent}%)
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="space-y-4 text-xs">
            <div>
              <div className="flex items-center justify-between font-semibold text-[#5a4638] dark:text-slate-300 mb-1.5">
                <label htmlFor="visits-slider">{ui.visitsPerYearLabel}</label>
                <span className="font-mono font-bold text-sm text-[#26336b] dark:text-indigo-200 tabular-nums">
                  {visitsPerYear}
                </span>
              </div>
              <input
                id="visits-slider"
                type="range"
                min={2}
                max={24}
                step={1}
                value={visitsPerYear}
                onChange={e => setVisitsPerYear(Number(e.target.value))}
                className="w-full accent-[#26336b]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between font-semibold text-[#5a4638] dark:text-slate-300 mb-1.5">
                <label htmlFor="fee-slider">{ui.avgFeeLabel}</label>
                <span className="font-mono font-bold text-sm text-[#26336b] dark:text-indigo-200 tabular-nums">
                  ₹{avgConsultFee}
                </span>
              </div>
              <input
                id="fee-slider"
                type="range"
                min={300}
                max={1000}
                step={50}
                value={avgConsultFee}
                onChange={e => setAvgConsultFee(Number(e.target.value))}
                className="w-full accent-[#26336b]"
              />
            </div>

            <div className="text-[11px] text-[#6b5344] dark:text-slate-400">
              {fmtText(ui.breakEvenFmt, { visits: savingsEstimate.breakEvenVisits })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-xl border border-[#ebe0cd] dark:border-[#273154] bg-[#f7f1e6]/60 dark:bg-[#181f36]">
              <div className="text-[#6b5344] dark:text-slate-400">{ui.withoutPlanLabel}</div>
              <div className="text-lg font-bold text-[#251b14] dark:text-white mt-1 tabular-nums">
                ₹{savingsEstimate.withoutPlanCost}
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#ebe0cd] dark:border-[#273154] bg-[#f7f1e6]/60 dark:bg-[#181f36]">
              <div className="text-[#6b5344] dark:text-slate-400">{ui.withPlanLabel}</div>
              <div className="text-lg font-bold text-[#26336b] dark:text-indigo-200 mt-1 tabular-nums">
                ₹{savingsEstimate.withPlanTotalCost}
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#b7c2ef] dark:border-[#3c4a7d] bg-[#edf0fb] dark:bg-[#1e2647]">
              <div className="text-[#26336b] dark:text-indigo-200 font-semibold">
                {ui.estimatedNetSavingsLabel}
              </div>
              <div
                className={`text-lg font-extrabold mt-1 tabular-nums ${
                  savingsEstimate.netSavings >= 0
                    ? 'text-sky-700 dark:text-sky-300'
                    : 'text-[#8a4626] dark:text-amber-300'
                }`}
              >
                {savingsEstimate.netSavings >= 0
                  ? `₹${savingsEstimate.netSavings}`
                  : `-₹${Math.abs(savingsEstimate.netSavings)}`}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Subscription QR Code Section */}
      <section
        aria-labelledby="subscription-qr-heading"
        data-testid="subscription-qr-section"
        className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8a4626] dark:text-amber-300">
                <QrCode className="w-4 h-4 shrink-0" />
                <span>UPI &amp; Care Pass QR</span>
              </div>
              <h2
                id="subscription-qr-heading"
                className="text-lg sm:text-xl font-bold text-[#251b14] dark:text-white"
              >
                {ui.qrSectionTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#6b5344] dark:text-slate-400 leading-relaxed">
                {ui.qrSectionSubtitle}
              </p>
            </div>

            {activeSubscription && (
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#273154]">
                <button
                  type="button"
                  onClick={() => setQrMode('subscribe')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                    qrMode === 'subscribe'
                      ? 'bg-[#26336b] text-white'
                      : 'text-[#5a4638] dark:text-slate-300'
                  }`}
                >
                  {ui.plansHeading}
                </button>
                <button
                  type="button"
                  data-testid="qr-mode-member-pass-btn"
                  onClick={() => setQrMode('member-pass')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                    qrMode === 'member-pass'
                      ? 'bg-[#26336b] text-white'
                      : 'text-[#5a4638] dark:text-slate-300'
                  }`}
                >
                  {ui.qrMemberPassLabel}
                </button>
              </div>
            )}

            {qrMode === 'subscribe' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {SUBSCRIPTION_PLANS.map(plan => {
                    const price = getPlanPrice(plan, billingCycle);
                    const active = qrTierId === plan.id;
                    return (
                      <button
                        key={`qr-plan-${plan.id}`}
                        type="button"
                        data-testid={`qr-select-${plan.id}`}
                        onClick={() => setQrTierId(plan.id)}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition whitespace-nowrap shrink-0 tabular-nums ${
                          active
                            ? 'bg-[#26336b] text-white border-[#26336b] shadow-xs'
                            : 'bg-[#f4ebd9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#251b14] dark:text-slate-200 hover:border-[#26336b]'
                        }`}
                      >
                        {ui.planNames[plan.id].name} · ₹{price}{' '}
                        {billingCycle === 'monthly' ? ui.perMonth : ui.perYear}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setPendingPlan(qrPlan)}
                    className="px-4 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-semibold rounded-xl shadow-xs whitespace-nowrap shrink-0"
                  >
                    {ui.activatePlanBtn} (₹{qrPriceInr})
                  </button>
                </div>
              </div>
            )}

            <p className="text-[11px] text-[#6b5344] dark:text-slate-400">
              {ui.qrPrototypeNote}
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="p-5 rounded-2xl bg-[#f7f1e6]/70 dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] w-full max-w-xs flex flex-col items-center">
              <div className="text-xs font-bold text-[#251b14] dark:text-white mb-2 text-center">
                {qrMode === 'member-pass' && activeSubscription
                  ? `${ui.planNames[activeSubscription.tierId].name} · ${activeSubscription.discountPercent}% OFF`
                  : `${ui.planNames[qrPlan.id].name} · ₹${qrPriceInr}`}
              </div>
              <SubscriptionQrCode
                payload={qrPayload}
                label={`${ui.planNames[qrPlan.id].name} QR code`}
                caption={
                  qrMode === 'member-pass' && activeSubscription
                    ? `${activeSubscription.subscriberName} · ${activeSubscription.discountPercent}% OFF Consultations`
                    : ui.qrScanCaption
                }
                copyBtnLabel={ui.qrCopyBtn}
                copiedLabel={ui.qrCopiedLabel}
                downloadBtnLabel={ui.qrDownloadBtn}
                downloadFileName={`aarogya-${qrPlan.id}-${billingCycle}-qr.png`}
                size={172}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Prototype Disclosure */}
      <div className="p-4 rounded-xl bg-[#edf0fb] dark:bg-[#18203c] border border-[#b7c2ef] dark:border-[#323f6b] text-xs text-[#26336b] dark:text-indigo-200 flex items-start gap-2.5">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <strong>{ui.prototypeNoticeTitle}:</strong> {ui.prototypeNoticeBody}
        </div>
      </div>

      {/* Plan Activation Modal */}
      {pendingPlan && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="subscription-activate-modal"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-md rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
            <div className="bg-[#f4ebd9] dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-[#251b14] dark:text-white">
                  {ui.planNames[pendingPlan.id].name}
                </h3>
                <p className="text-xs text-[#6b5344] dark:text-slate-400">
                  {billingCycle === 'monthly' ? ui.billingMonthly : ui.billingYearly} · ₹
                  {getPlanPrice(pendingPlan, billingCycle)}{' '}
                  {billingCycle === 'monthly' ? ui.perMonth : ui.perYear}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPendingPlan(null)}
                aria-label="Close"
                className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmActivate} className="p-6 space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#edf0fb] dark:bg-[#18203c] border border-[#b7c2ef] dark:border-[#323f6b] space-y-1">
                <div className="font-bold text-[#26336b] dark:text-indigo-200">
                  {fmtText(ui.offConsultationsFmt, { pct: pendingPlan.discountPercent })}
                </div>
                <div className="text-[#5a4638] dark:text-slate-300">
                  {fmtText(ui.membersCoveredFmt, { count: pendingPlan.membersCovered })}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#f7f1e6]/70 dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] flex flex-col items-center">
                <SubscriptionQrCode
                  payload={buildSubscriptionQrPayload({
                    tierId: pendingPlan.id,
                    billingCycle,
                    priceInr: getPlanPrice(pendingPlan, billingCycle),
                    discountPercent: pendingPlan.discountPercent,
                    subscriberName,
                    mode: 'subscribe',
                  })}
                  label={`${ui.planNames[pendingPlan.id].name} QR code`}
                  caption={ui.qrScanCaption}
                  copyBtnLabel={ui.qrCopyBtn}
                  copiedLabel={ui.qrCopiedLabel}
                  downloadBtnLabel={ui.qrDownloadBtn}
                  downloadFileName={`aarogya-${pendingPlan.id}-${billingCycle}-qr.png`}
                  size={136}
                />
              </div>

              <div>
                <label className="block font-semibold text-[#5a4638] dark:text-slate-300 mb-1">
                  {ui.subscriberNameLabel}
                </label>
                <input
                  type="text"
                  data-testid="subscriber-name-input"
                  value={subscriberName}
                  onChange={e => setSubscriberName(e.target.value)}
                  placeholder={ui.subscriberNamePlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
                <strong>{ui.prototypeNoticeTitle}:</strong> {ui.prototypeNoticeBody}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingPlan(null)}
                  className="px-4 py-2 border border-[#dcccb3] dark:border-[#323f6b] text-[#5a4638] dark:text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="confirm-activate-subscription-btn"
                  className="px-5 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold rounded-xl shadow-xs whitespace-nowrap shrink-0"
                >
                  {ui.confirmActivateBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
