import React, { useState, useEffect } from 'react';
import { MedicineOrder } from '../data/sampleData';
import {
  CartItem,
  PARTNER_PHARMACIES,
  DEFAULT_DELIVERY_ADDRESS,
  PHARMACY_GSTIN,
  PROMO_COUPONS,
  BANK_CARD_OFFERS,
  getMedicineUnitPrice,
  calculateCartTotals,
  createMedicineOrder,
  formatPharmacyInvoiceText,
  getOrderUiText,
} from '../utils/medicineOrderUtils';
import { calculateExpiryStatus } from '../utils/healthLogic';
import { getMedicineComposition } from '../utils/medicineComposition';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Store,
  MapPin,
  User,
  Phone,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Info,
  ShoppingBag,
  Tag,
  CreditCard,
  ReceiptText,
  Printer,
  Download,
} from 'lucide-react';

interface MedicineOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (medicineId: string, delta: number) => void;
  onRemoveItem: (medicineId: string) => void;
  onOrderCreated: (order: MedicineOrder) => void;
  onTrackOrder: (orderId: string) => void;
  currentLanguage: string;
}

export const MedicineOrderModal: React.FC<MedicineOrderModalProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onOrderCreated,
  onTrackOrder,
  currentLanguage,
}) => {
  const [recipientName, setRecipientName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [deliveryAddress, setDeliveryAddress] = useState<string>(DEFAULT_DELIVERY_ADDRESS);
  const [pharmacyName, setPharmacyName] = useState<string>(PARTNER_PHARMACIES[0]);
  const [couponInput, setCouponInput] = useState<string>('');
  const [appliedCoupon, setAppliedCoupon] = useState<string>('');
  const [selectedBankCardId, setSelectedBankCardId] = useState<string>('');
  const [cardLastFour, setCardLastFour] = useState<string>('');
  const [placedOrder, setPlacedOrder] = useState<MedicineOrder | null>(null);

  const ui = getOrderUiText(currentLanguage);

  useEffect(() => {
    if (isOpen && cart.length > 0) {
      setPlacedOrder(null);
    }
  }, [isOpen, cart.length]);

  if (!isOpen) return null;

  const totals = calculateCartTotals(cart, {
    couponCode: appliedCoupon,
    bankCardId: selectedBankCardId,
  });

  const hasExpiredScannedPack = cart.some(
    item => calculateExpiryStatus(item.medicine.expiryDate, '2026-11-11').status === 'expired'
  );

  const selectedBankOffer = BANK_CARD_OFFERS.find(b => b.id === selectedBankCardId);

  const handleApplyCouponCode = (codeToApply?: string) => {
    const clean = (codeToApply ?? couponInput).trim().toUpperCase();
    setCouponInput(clean);
    setAppliedCoupon(clean);
  };

  const handleClearCoupon = () => {
    setCouponInput('');
    setAppliedCoupon('');
  };

  const handleDownloadBill = (order: MedicineOrder) => {
    const text = formatPharmacyInvoiceText(order);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.invoiceNumber || order.orderNumber}-pharmacy-bill.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintBill = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const cleanLast4 = cardLastFour.replace(/\D/g, '').slice(0, 4);
    const paymentMethod = selectedBankOffer
      ? `${selectedBankOffer.bankName} ${selectedBankOffer.cardNetwork}${
          cleanLast4.length === 4 ? ` (•••• ${cleanLast4})` : ''
        }`
      : 'UPI / Cash on Delivery';

    const newOrder = createMedicineOrder({
      items: cart,
      pharmacyName,
      deliveryAddress,
      recipientName,
      couponCode: appliedCoupon,
      bankCardId: selectedBankCardId,
      paymentMethod,
    });
    onOrderCreated(newOrder);
    setPlacedOrder(newOrder);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="medicine-order-modal-title"
      data-testid="medicine-order-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-3xl rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
        {/* Header */}
        <div className="bg-[#f4ebd9] dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#26336b] text-white flex items-center justify-center shrink-0">
              {placedOrder ? <CheckCircle2 className="w-5 h-5" /> : <ShoppingBag className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h2
                id="medicine-order-modal-title"
                className="font-bold text-base sm:text-lg text-[#251b14] dark:text-white truncate"
              >
                {placedOrder ? ui.confirmedTitle : ui.checkoutModalTitle}
              </h2>
              <p className="text-xs text-[#6b5344] dark:text-slate-400 truncate">
                {placedOrder ? ui.confirmedSubtitle : ui.checkoutModalSub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-[#e5d8c2] dark:hover:bg-[#232c4d] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: Confirmation Bill OR Checkout Form */}
        {placedOrder ? (
          <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto" data-testid="medicine-order-confirmation">
            {/* Official Itemized Pharmacy Tax Invoice */}
            <div
              data-testid="confirmed-pharmacy-bill"
              className="rounded-2xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] overflow-hidden shadow-xs"
            >
              <div className="px-5 py-3.5 bg-[#26336b] text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ReceiptText className="w-4 h-4 text-amber-300" />
                  <span className="font-bold text-xs sm:text-sm tracking-wide uppercase">
                    AarogyaBharat Tax Invoice · Pharmacy Bill
                  </span>
                </div>
                <span
                  data-testid="confirmed-invoice-number"
                  className="font-mono text-xs font-bold text-amber-200 tabular-nums"
                >
                  {placedOrder.invoiceNumber || `INV-${placedOrder.orderNumber}`}
                </span>
              </div>

              <div className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-[#ebe0cd] dark:border-[#273154]">
                  <div className="space-y-1 text-[#5a4638] dark:text-slate-300">
                    <div>
                      <strong>{ui.orderNumberLabel}:</strong>{' '}
                      <span data-testid="confirmed-order-number" className="font-mono font-bold text-[#26336b] dark:text-indigo-200">
                        {placedOrder.orderNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-[#26336b] dark:text-indigo-300 shrink-0" />
                      <span>{placedOrder.pharmacyName}</span>
                    </div>
                    <div className="font-mono text-[11px] text-[#6b5344] dark:text-slate-400">
                      GSTIN: {placedOrder.gstin || PHARMACY_GSTIN}
                    </div>
                  </div>

                  <div className="space-y-1 text-[#5a4638] dark:text-slate-300">
                    <div>
                      <strong>Billed To:</strong> {placedOrder.recipientName || 'Patient'}
                    </div>
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300 shrink-0 mt-0.5" />
                      <span>{placedOrder.deliveryAddress}</span>
                    </div>
                    <div>
                      <strong>Payment Mode:</strong> {placedOrder.paymentMethod || 'UPI / Cash on Delivery'}
                    </div>
                  </div>
                </div>

                {/* Itemized Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#ebe0cd] dark:border-[#273154] text-[11px] uppercase text-[#6b5344] dark:text-slate-400">
                        <th className="py-2 pr-2">Medicine &amp; Composition</th>
                        <th className="py-2 px-2 text-center">Qty</th>
                        <th className="py-2 px-2 text-right">MRP</th>
                        <th className="py-2 pl-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ebe0cd] dark:divide-[#273154]">
                      {placedOrder.items.map((item, idx) => (
                        <tr key={`${item.medicineName}-${idx}`}>
                          <td className="py-2.5 pr-2">
                            <div className="font-bold text-[#251b14] dark:text-white">
                              {item.medicineName}{' '}
                              <span className="font-normal text-[#6b5344] dark:text-slate-400">
                                ({item.strength})
                              </span>
                            </div>
                            {item.composition && (
                              <div className="text-[11px] text-[#6b5344] dark:text-slate-400 mt-0.5 line-clamp-2">
                                {item.composition}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-2 text-center font-mono tabular-nums">{item.quantity}</td>
                          <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                            {item.unitPrice ? `₹${item.unitPrice}` : '—'}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-bold font-mono tabular-nums text-[#26336b] dark:text-indigo-200">
                            {item.lineTotal ? `₹${item.lineTotal}` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Bill Summary Footer */}
                <div className="pt-3 border-t border-[#ebe0cd] dark:border-[#273154] space-y-1.5">
                  {typeof placedOrder.subtotal === 'number' && (
                    <div className="flex justify-between text-[#5a4638] dark:text-slate-300">
                      <span>Medicines MRP Subtotal</span>
                      <span className="font-mono tabular-nums">₹{placedOrder.subtotal}</span>
                    </div>
                  )}
                  {placedOrder.discountAmount && placedOrder.discountAmount > 0 ? (
                    <div className="flex justify-between text-sky-700 dark:text-sky-300 font-semibold">
                      <span>
                        Coupon &amp; Bank Savings{' '}
                        {placedOrder.couponCode ? `(${placedOrder.couponCode})` : ''}{' '}
                        {placedOrder.bankOfferLabel ? `· ${placedOrder.bankOfferLabel}` : ''}
                      </span>
                      <span className="font-mono tabular-nums">-₹{placedOrder.discountAmount}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-[#5a4638] dark:text-slate-300">
                    <span>Delivery Fee</span>
                    <span className="font-mono tabular-nums">
                      {placedOrder.deliveryFee === 0 ? 'FREE' : `₹${placedOrder.deliveryFee ?? 0}`}
                    </span>
                  </div>
                  {typeof placedOrder.cgstAmount === 'number' && typeof placedOrder.sgstAmount === 'number' && (
                    <div className="flex justify-between text-[11px] text-[#6b5344] dark:text-slate-400">
                      <span>Included GST Breakup (CGST 6% + SGST 6%)</span>
                      <span className="font-mono tabular-nums">
                        ₹{placedOrder.cgstAmount.toFixed(2)} + ₹{placedOrder.sgstAmount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-[#dcccb3] dark:border-[#323f6b] flex justify-between items-center text-base font-extrabold text-[#251b14] dark:text-white">
                    <span>Grand Total Paid / Payable</span>
                    <span className="text-[#26336b] dark:text-indigo-200 font-mono tabular-nums">
                      ₹{placedOrder.totalAmount}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="print-bill-btn"
                  onClick={handlePrintBill}
                  className="px-3.5 py-2 border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-slate-200 rounded-xl text-xs font-semibold hover:border-[#26336b] flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Bill</span>
                </button>
                <button
                  type="button"
                  data-testid="download-bill-btn"
                  onClick={() => handleDownloadBill(placedOrder)}
                  className="px-3.5 py-2 border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-slate-200 rounded-xl text-xs font-semibold hover:border-[#26336b] flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Bill</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 border border-[#dcccb3] dark:border-[#323f6b] text-[#5a4638] dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-[#f4ebd9] dark:hover:bg-[#181f36] whitespace-nowrap shrink-0"
                >
                  {ui.continueBrowsingBtn}
                </button>
                <button
                  type="button"
                  data-testid="track-placed-order-btn"
                  onClick={() => onTrackOrder(placedOrder.id)}
                  className="px-5 py-2.5 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold rounded-xl text-xs shadow-xs flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Truck className="w-4 h-4" />
                  <span>{ui.trackOrderLiveBtn}</span>
                </button>
              </div>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="p-8 text-center space-y-4">
            <p className="text-sm text-[#6b5344] dark:text-slate-400">{ui.emptyCartNote}</p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-[#26336b] text-white text-xs font-semibold rounded-xl"
            >
              {ui.continueBrowsingBtn}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            {/* Selected Medicines List */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#5a4638] dark:text-slate-300">
                {ui.cartItemsHeading}
              </div>

              <div className="divide-y divide-[#ebe0cd] dark:divide-[#273154] rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36]/60">
                {cart.map(item => {
                  const unitPrice = getMedicineUnitPrice(item.medicine);
                  const lineTotal = unitPrice * item.quantity;
                  return (
                    <div
                      key={item.medicine.id}
                      className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-bold text-sm text-[#251b14] dark:text-white truncate">
                          {item.medicine.genericName}
                        </div>
                        <div className="text-xs text-[#6b5344] dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                          <span>{item.medicine.type}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.medicine.strength}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums font-semibold text-[#8a4626] dark:text-amber-300">
                            ₹{unitPrice} / {ui.perPackLabel}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#6b5344] dark:text-slate-400 line-clamp-1">
                          <strong>Made of:</strong> {getMedicineComposition(item.medicine)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="flex items-center border border-[#dcccb3] dark:border-[#323f6b] rounded-lg bg-[#fbf8f3] dark:bg-[#13182b]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.medicine.id, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#5a4638] dark:text-slate-300 hover:bg-[#f4ebd9] dark:hover:bg-[#1f2947] rounded-l-lg"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-[#251b14] dark:text-white tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.medicine.id, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-[#5a4638] dark:text-slate-300 hover:bg-[#f4ebd9] dark:hover:bg-[#1f2947] rounded-r-lg"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="w-16 text-right font-bold text-sm text-[#26336b] dark:text-indigo-200 tabular-nums">
                          ₹{lineTotal}
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.medicine.id)}
                          aria-label={ui.removeLabel}
                          title={ui.removeLabel}
                          className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {hasExpiredScannedPack && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{ui.freshBatchNote}</span>
                </div>
              )}
            </div>

            {/* Promo Coupons Section (FREEDEL, AAROGYA15, HEALTH50) */}
            <div className="p-4 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36]/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#26336b] dark:text-indigo-300 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300" />
                  <span>Apply Promo Coupon (Free Delivery &amp; Savings)</span>
                </div>
                {totals.appliedCouponCode && (
                  <button
                    type="button"
                    onClick={handleClearCoupon}
                    className="text-[11px] font-semibold text-rose-600 hover:underline"
                  >
                    Remove {totals.appliedCouponCode}
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  data-testid="coupon-code-input"
                  value={couponInput}
                  onChange={e => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code (e.g. FREEDEL, AAROGYA15)"
                  className="flex-1 px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#13182b] text-xs font-mono uppercase text-[#251b14] dark:text-white"
                />
                <button
                  type="button"
                  data-testid="apply-coupon-btn"
                  onClick={() => handleApplyCouponCode()}
                  className="px-4 py-2 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-bold shrink-0"
                >
                  Apply
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {PROMO_COUPONS.map(coupon => {
                  const isActive = totals.appliedCouponCode === coupon.code;
                  return (
                    <button
                      key={coupon.code}
                      type="button"
                      data-testid={`quick-coupon-${coupon.code}`}
                      onClick={() => handleApplyCouponCode(coupon.code)}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        isActive
                          ? 'bg-[#edf0fb] dark:bg-[#20294a] border-[#26336b] dark:border-indigo-400'
                          : 'bg-[#fbf8f3] dark:bg-[#13182b] border-[#e2d5c0] dark:border-[#273154] hover:border-[#8a4626]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                        <span className="font-mono text-[#26336b] dark:text-indigo-200">{coupon.code}</span>
                        <span className="text-[#8a4626] dark:text-amber-300">{coupon.label}</span>
                      </div>
                      <p className="text-[10px] text-[#6b5344] dark:text-slate-400 mt-0.5 leading-snug">
                        {coupon.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {totals.couponMessage && (
                <div
                  className={`text-[11px] font-semibold ${
                    totals.appliedCouponCode
                      ? 'text-sky-700 dark:text-sky-300'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {totals.couponMessage}
                </div>
              )}
            </div>

            {/* Bank Card Offers Selector */}
            <div className="p-4 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#181f36]/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#26336b] dark:text-indigo-300 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300" />
                  <span>Bank Card Offers (Stack Extra Instant Discount)</span>
                </div>
                {selectedBankCardId && (
                  <button
                    type="button"
                    onClick={() => setSelectedBankCardId('')}
                    className="text-[11px] font-semibold text-rose-600 hover:underline"
                  >
                    Use UPI / COD instead
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {BANK_CARD_OFFERS.map(bank => {
                  const isSelected = selectedBankCardId === bank.id;
                  return (
                    <button
                      key={bank.id}
                      type="button"
                      data-testid={`bank-offer-${bank.id}`}
                      onClick={() => setSelectedBankCardId(isSelected ? '' : bank.id)}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        isSelected
                          ? 'bg-[#edf0fb] dark:bg-[#20294a] border-[#26336b] dark:border-indigo-400 ring-1 ring-[#26336b]'
                          : 'bg-[#fbf8f3] dark:bg-[#13182b] border-[#e2d5c0] dark:border-[#273154] hover:border-[#8a4626]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                        <span className="text-[#251b14] dark:text-white truncate">{bank.bankName}</span>
                        <span className="text-[#8a4626] dark:text-amber-300 shrink-0">{bank.id}</span>
                      </div>
                      <div className="text-[11px] font-semibold text-[#26336b] dark:text-indigo-300 mt-0.5">
                        {bank.title}
                      </div>
                      <p className="text-[10px] text-[#6b5344] dark:text-slate-400 mt-0.5 leading-snug">
                        {bank.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {selectedBankCardId && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1 text-xs">
                  <label className="font-semibold text-[#5a4638] dark:text-slate-300 shrink-0">
                    Card Last 4 Digits (Optional Demo):
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={cardLastFour}
                    onChange={e => setCardLastFour(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="e.g. 4242"
                    className="w-28 px-3 py-1.5 rounded-lg border border-[#dcccb3] dark:border-[#323f6b] bg-[#fbf8f3] dark:bg-[#13182b] font-mono text-xs text-[#251b14] dark:text-white"
                  />
                  {totals.bankOfferMessage && (
                    <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                      {totals.bankOfferMessage}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Pharmacy & Delivery Form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5a4638] dark:text-slate-300 mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#26336b] dark:text-indigo-300" />
                  <span>{ui.recipientLabel}</span>
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={e => setRecipientName(e.target.value)}
                  placeholder={ui.recipientPlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#5a4638] dark:text-slate-300 mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#26336b] dark:text-indigo-300" />
                  <span>{ui.phoneLabel}</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder={ui.phonePlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#5a4638] dark:text-slate-300 mb-1 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#26336b] dark:text-indigo-300" />
                  <span>{ui.pharmacySelectLabel}</span>
                </label>
                <select
                  value={pharmacyName}
                  onChange={e => setPharmacyName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                >
                  {PARTNER_PHARMACIES.map(ph => (
                    <option key={ph} value={ph}>
                      {ph}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#5a4638] dark:text-slate-300 mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#26336b] dark:text-indigo-300" />
                  <span>
                    {ui.addressLabel} <span className="text-rose-500">*</span>
                  </span>
                </label>
                <textarea
                  required
                  rows={2}
                  data-testid="order-delivery-address-input"
                  value={deliveryAddress}
                  onChange={e => setDeliveryAddress(e.target.value)}
                  placeholder={ui.addressPlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
                />
              </div>
            </div>

            {/* Live Itemized Pharmacy Bill Preview */}
            <div
              data-testid="checkout-bill-preview"
              className="p-4 rounded-xl bg-[#f4ebd9]/75 dark:bg-[#181f36] border border-[#e2d5c0] dark:border-[#273154] space-y-2 text-xs"
            >
              <div className="flex items-center justify-between pb-1.5 border-b border-[#dcccb3] dark:border-[#273154]">
                <span className="font-bold text-[#251b14] dark:text-white flex items-center gap-1.5">
                  <ReceiptText className="w-4 h-4 text-[#26336b] dark:text-indigo-300" />
                  <span>Pharmacy Bill Breakdown (Tax Invoice Preview)</span>
                </span>
                <span className="font-mono text-[11px] text-[#6b5344] dark:text-slate-400">
                  GSTIN: {PHARMACY_GSTIN}
                </span>
              </div>

              <div className="flex items-center justify-between text-[#5a4638] dark:text-slate-300">
                <span>{ui.subtotalLabel}</span>
                <span className="font-semibold font-mono tabular-nums">₹{totals.subtotal}</span>
              </div>

              {totals.couponDiscount > 0 && (
                <div className="flex items-center justify-between text-sky-700 dark:text-sky-300 font-semibold">
                  <span>Coupon Discount ({totals.appliedCouponCode})</span>
                  <span className="font-mono tabular-nums">-₹{totals.couponDiscount}</span>
                </div>
              )}

              {totals.bankDiscount > 0 && (
                <div className="flex items-center justify-between text-sky-700 dark:text-sky-300 font-semibold">
                  <span>Bank Card Discount ({totals.appliedBankOfferLabel})</span>
                  <span className="font-mono tabular-nums">-₹{totals.bankDiscount}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-[#5a4638] dark:text-slate-300">
                <span>{ui.deliveryLabel}</span>
                <span className="font-semibold font-mono tabular-nums">
                  {totals.deliveryFee === 0 ? (
                    <span className="text-sky-700 dark:text-sky-300">
                      {totals.deliveryWaived ? 'FREE (Coupon / Card Offer)' : ui.freeDeliveryLabel}
                    </span>
                  ) : (
                    `₹${totals.deliveryFee}`
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#6b5344] dark:text-slate-400">
                <span>Included GST (CGST 6% + SGST 6% inside MRP)</span>
                <span className="font-mono tabular-nums">
                  ₹{totals.cgstAmount.toFixed(2)} + ₹{totals.sgstAmount.toFixed(2)}
                </span>
              </div>

              <div className="pt-2 border-t border-[#dcccb3] dark:border-[#273154] flex items-center justify-between text-sm font-extrabold text-[#251b14] dark:text-white">
                <span>{ui.totalLabel}</span>
                <span className="text-[#26336b] dark:text-indigo-200 font-mono tabular-nums">
                  ₹{totals.totalAmount}
                </span>
              </div>
            </div>

            {/* Prototype Notice */}
            <div className="p-3 rounded-xl bg-[#edf0fb] dark:bg-[#18203c] border border-[#b7c2ef] dark:border-[#323f6b] text-[11px] text-[#26336b] dark:text-indigo-200 flex items-start gap-2 leading-relaxed">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>{ui.prototypeBannerTitle}:</strong> {ui.prototypeBannerBody}
              </div>
            </div>

            {/* Submit Actions */}
            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 border border-[#dcccb3] dark:border-[#323f6b] text-[#5a4638] dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-[#f4ebd9] dark:hover:bg-[#181f36] whitespace-nowrap shrink-0"
              >
                {ui.continueBrowsingBtn}
              </button>
              <button
                type="submit"
                data-testid="confirm-place-order-btn"
                className="px-5 py-2.5 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold rounded-xl text-xs shadow-xs flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {ui.placeOrderBtn} · ₹{totals.totalAmount}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
