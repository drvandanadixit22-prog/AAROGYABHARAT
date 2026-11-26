import { Medicine, MedicineOrder } from '../data/sampleData';
import { getMedicineComposition } from './medicineComposition';

export interface CartItem {
  medicine: Medicine;
  quantity: number;
}

export interface PromoCoupon {
  code: string;
  label: string;
  description: string;
  minOrder: number;
  freeDelivery?: boolean;
  percentOff?: number;
  flatOff?: number;
  maxDiscount?: number;
}

export interface BankCardOffer {
  id: string;
  bankName: string;
  cardNetwork: string;
  title: string;
  description: string;
  minOrder: number;
  freeDelivery?: boolean;
  percentOff?: number;
  flatOff?: number;
  maxDiscount?: number;
}

export const PARTNER_PHARMACIES: string[] = [
  'Apollo MedPlus Express, Fateh Sagar, Udaipur',
  'Jan Aushadhi Kendra, Chetak Circle, Udaipur',
  'Wellness Forever Chemists, Hiran Magri, Udaipur',
  'City Care Ayurvedic & Allopathic Pharmacy, Bhopalpura',
];

export const DEFAULT_DELIVERY_ADDRESS =
  '24 Fateh Sagar Link Road, Udaipur, Rajasthan 313001';

export const PHARMACY_GSTIN = '08AABCA4921M1Z4';

export const PROMO_COUPONS: PromoCoupon[] = [
  {
    code: 'FREEDEL',
    label: 'Free Delivery',
    description: 'Waives ₹25 delivery charge on any medicine order',
    minOrder: 1,
    freeDelivery: true,
  },
  {
    code: 'AAROGYA15',
    label: '15% OFF',
    description: '15% instant savings on orders ₹199+ (up to ₹150)',
    minOrder: 199,
    percentOff: 15,
    maxDiscount: 150,
  },
  {
    code: 'HEALTH50',
    label: '₹50 OFF',
    description: 'Flat ₹50 off on orders ₹249+',
    minOrder: 249,
    flatOff: 50,
  },
];

export const BANK_CARD_OFFERS: BankCardOffer[] = [
  {
    id: 'HDFC10',
    bankName: 'HDFC Bank',
    cardNetwork: 'Credit / Debit Card',
    title: '10% Instant Discount',
    description: '10% off up to ₹120 on orders ₹250+',
    minOrder: 250,
    percentOff: 10,
    maxDiscount: 120,
  },
  {
    id: 'SBI75',
    bankName: 'State Bank of India (SBI)',
    cardNetwork: 'SBI Card',
    title: 'Flat ₹75 Instant OFF',
    description: 'Flat ₹75 off on orders ₹400+',
    minOrder: 400,
    flatOff: 75,
  },
  {
    id: 'ICICIFREE',
    bankName: 'ICICI Bank',
    cardNetwork: 'Coral / Amazon Pay Card',
    title: 'Free Delivery + 5% OFF',
    description: 'Free express delivery + 5% off (up to ₹80)',
    minOrder: 99,
    freeDelivery: true,
    percentOff: 5,
    maxDiscount: 80,
  },
  {
    id: 'AXIS10',
    bankName: 'Axis Bank',
    cardNetwork: 'Credit / Debit Card',
    title: '10% Instant Savings',
    description: '10% off up to ₹100 on orders ₹300+',
    minOrder: 300,
    percentOff: 10,
    maxDiscount: 100,
  },
  {
    id: 'RUPAY10',
    bankName: 'RuPay',
    cardNetwork: 'RuPay Card / UPI Card',
    title: '₹35 OFF + Free Delivery',
    description: 'Flat ₹35 off + free delivery on orders ₹199+',
    minOrder: 199,
    freeDelivery: true,
    flatOff: 35,
  },
];

/**
 * Deterministic INR price per pack/bottle/strip for catalog medicines.
 */
export function getMedicineUnitPrice(medicine: Medicine): number {
  let hash = 0;
  for (let i = 0; i < medicine.id.length; i++) {
    hash = (hash * 31 + medicine.id.charCodeAt(i)) >>> 0;
  }

  let base = 40;
  let spread = 160;
  if (medicine.type === 'Ayurvedic') {
    base = 75;
    spread = 210;
  } else if (medicine.type === 'Homeopathic') {
    base = 65;
    spread = 125;
  }

  const raw = base + (hash % spread);
  return Math.round(raw / 5) * 5;
}

export function calculateCartTotals(
  items: CartItem[],
  options?: { couponCode?: string; bankCardId?: string }
): {
  totalQuantity: number;
  subtotal: number;
  baseDeliveryFee: number;
  deliveryFee: number;
  deliveryWaived: boolean;
  couponDiscount: number;
  bankDiscount: number;
  totalDiscount: number;
  appliedCouponCode: string | null;
  appliedBankOfferLabel: string | null;
  couponMessage: string | null;
  bankOfferMessage: string | null;
  netMedicinesAmount: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  totalAmount: number;
} {
  let totalQuantity = 0;
  let subtotal = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    if (qty === 0) continue;
    totalQuantity += qty;
    subtotal += getMedicineUnitPrice(item.medicine) * qty;
  }

  const baseDeliveryFee = subtotal === 0 || subtotal >= 199 ? 0 : 25;
  let deliveryWaived = false;
  let couponDiscount = 0;
  let bankDiscount = 0;
  let appliedCouponCode: string | null = null;
  let appliedBankOfferLabel: string | null = null;
  let couponMessage: string | null = null;
  let bankOfferMessage: string | null = null;

  const rawCoupon = options?.couponCode?.trim().toUpperCase();
  if (rawCoupon && subtotal > 0) {
    const matchedCoupon = PROMO_COUPONS.find(c => c.code === rawCoupon);
    if (!matchedCoupon) {
      couponMessage = `Coupon "${rawCoupon}" is not valid. Try FREEDEL, AAROGYA15, or HEALTH50.`;
    } else if (subtotal < matchedCoupon.minOrder) {
      couponMessage = `${matchedCoupon.code} requires minimum order of ₹${matchedCoupon.minOrder}.`;
    } else {
      appliedCouponCode = matchedCoupon.code;
      if (matchedCoupon.freeDelivery && baseDeliveryFee > 0) {
        deliveryWaived = true;
      }
      if (matchedCoupon.percentOff) {
        const rawPct = Math.round((subtotal * matchedCoupon.percentOff) / 100);
        couponDiscount = matchedCoupon.maxDiscount
          ? Math.min(rawPct, matchedCoupon.maxDiscount)
          : rawPct;
      } else if (matchedCoupon.flatOff) {
        couponDiscount = Math.min(subtotal, matchedCoupon.flatOff);
      }
      couponMessage =
        matchedCoupon.code === 'FREEDEL'
          ? 'FREEDEL applied — Free Delivery unlocked!'
          : `${matchedCoupon.code} applied — Saved ₹${couponDiscount}!`;
    }
  }

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const rawBankId = options?.bankCardId?.trim().toUpperCase();
  if (rawBankId && subtotal > 0) {
    const matchedBank = BANK_CARD_OFFERS.find(b => b.id === rawBankId);
    if (matchedBank) {
      if (subtotal < matchedBank.minOrder) {
        bankOfferMessage = `${matchedBank.bankName} offer needs minimum order ₹${matchedBank.minOrder}.`;
      } else {
        appliedBankOfferLabel = `${matchedBank.bankName} (${matchedBank.title})`;
        if (matchedBank.freeDelivery && baseDeliveryFee > 0) {
          deliveryWaived = true;
        }
        if (matchedBank.percentOff) {
          const rawPct = Math.round((afterCoupon * matchedBank.percentOff) / 100);
          bankDiscount = matchedBank.maxDiscount
            ? Math.min(rawPct, matchedBank.maxDiscount)
            : rawPct;
        } else if (matchedBank.flatOff) {
          bankDiscount = Math.min(afterCoupon, matchedBank.flatOff);
        }
        bankOfferMessage = `${matchedBank.bankName} card offer active${
          bankDiscount > 0 ? ` — Extra ₹${bankDiscount} saved` : ' — Free delivery unlocked'
        }!`;
      }
    }
  }

  const totalDiscount = Math.min(subtotal, couponDiscount + bankDiscount);
  const netMedicinesAmount = Math.max(0, subtotal - totalDiscount);
  const deliveryFee = subtotal === 0 || deliveryWaived ? 0 : baseDeliveryFee;

  // Standard Indian pharmacy MRP includes 12% GST (6% CGST + 6% SGST)
  const taxableValue = Math.round((netMedicinesAmount / 1.12) * 100) / 100;
  const totalGst = Math.max(0, Math.round((netMedicinesAmount - taxableValue) * 100) / 100);
  const cgstAmount = Math.round((totalGst / 2) * 100) / 100;
  const sgstAmount = Math.round((totalGst - cgstAmount) * 100) / 100;
  const totalAmount = netMedicinesAmount + deliveryFee;

  return {
    totalQuantity,
    subtotal,
    baseDeliveryFee,
    deliveryFee,
    deliveryWaived,
    couponDiscount,
    bankDiscount,
    totalDiscount,
    appliedCouponCode,
    appliedBankOfferLabel,
    couponMessage,
    bankOfferMessage,
    netMedicinesAmount,
    taxableValue,
    cgstAmount,
    sgstAmount,
    totalAmount,
  };
}

export function formatOrderPlacedTimestamp(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${yyyy}-${mm}-${dd} ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

export function createMedicineOrder(params: {
  items: CartItem[];
  pharmacyName: string;
  deliveryAddress: string;
  recipientName?: string;
  couponCode?: string;
  bankCardId?: string;
  paymentMethod?: string;
  now?: Date;
}): MedicineOrder {
  const now = params.now ?? new Date();
  const totals = calculateCartTotals(params.items, {
    couponCode: params.couponCode,
    bankCardId: params.bankCardId,
  });
  const randSuffix = String(10000 + Math.floor(now.getTime() % 89999));
  const addressTrimmed = params.deliveryAddress.trim() || DEFAULT_DELIVERY_ADDRESS;
  const recipientTrimmed = params.recipientName?.trim();
  const fullAddress = recipientTrimmed
    ? `${recipientTrimmed} — ${addressTrimmed}`
    : addressTrimmed;

  return {
    id: `order-${now.getTime()}`,
    orderNumber: `IND-PHARM-${randSuffix}`,
    invoiceNumber: `INV-AB-${randSuffix}`,
    gstin: PHARMACY_GSTIN,
    placedAt: formatOrderPlacedTimestamp(now),
    items: params.items
      .filter(i => i.quantity > 0)
      .map(i => {
        const unitPrice = getMedicineUnitPrice(i.medicine);
        return {
          medicineName: i.medicine.genericName,
          quantity: i.quantity,
          strength: i.medicine.strength,
          unitPrice,
          lineTotal: unitPrice * i.quantity,
          composition: getMedicineComposition(i.medicine),
        };
      }),
    currentStage: 'order_placed',
    isDelayed: false,
    pharmacyName: params.pharmacyName || PARTNER_PHARMACIES[0],
    deliveryAddress: fullAddress,
    recipientName: recipientTrimmed || 'Walk-in / Self',
    subtotal: totals.subtotal,
    discountAmount: totals.totalDiscount,
    couponCode: totals.appliedCouponCode ?? undefined,
    bankOfferLabel: totals.appliedBankOfferLabel ?? undefined,
    deliveryFee: totals.deliveryFee,
    cgstAmount: totals.cgstAmount,
    sgstAmount: totals.sgstAmount,
    paymentMethod:
      params.paymentMethod ||
      (totals.appliedBankOfferLabel ? `${totals.appliedBankOfferLabel}` : 'UPI / Cash on Delivery'),
    totalAmount: totals.totalAmount,
  };
}

export function formatPharmacyInvoiceText(order: MedicineOrder): string {
  const lines: string[] = [
    '====================================================================',
    '                    AAROGYABHARAT PHARMACY TAX INVOICE              ',
    '====================================================================',
    `Invoice No      : ${order.invoiceNumber || `INV-${order.orderNumber}`}`,
    `Order Reference : ${order.orderNumber}`,
    `Date & Time     : ${order.placedAt}`,
    `Partner Pharmacy: ${order.pharmacyName}`,
    `GSTIN           : ${order.gstin || PHARMACY_GSTIN}`,
    `Billed To       : ${order.recipientName || 'Patient'}`,
    `Delivery Address: ${order.deliveryAddress}`,
    `Payment Method  : ${order.paymentMethod || 'UPI / Cash on Delivery'}`,
    '--------------------------------------------------------------------',
    'ITEMIZED MEDICINES (MRP Inclusive of 12% GST)',
    '--------------------------------------------------------------------',
  ];

  order.items.forEach((item, idx) => {
    const lineTotal = item.lineTotal ? `Rs. ${item.lineTotal}` : '';
    const unit = item.unitPrice ? ` @ Rs. ${item.unitPrice}` : '';
    lines.push(`${idx + 1}. ${item.medicineName} (${item.strength})`);
    lines.push(`   Qty: ${item.quantity}${unit}   ${lineTotal}`);
    if (item.composition) {
      lines.push(`   Composition: ${item.composition}`);
    }
  });

  lines.push('--------------------------------------------------------------------');
  if (typeof order.subtotal === 'number') {
    lines.push(`Medicines MRP Subtotal : Rs. ${order.subtotal}`);
  }
  if (order.discountAmount && order.discountAmount > 0) {
    lines.push(
      `Promo / Bank Savings   : -Rs. ${order.discountAmount} ${
        order.couponCode ? `[${order.couponCode}]` : ''
      } ${order.bankOfferLabel ? `[${order.bankOfferLabel}]` : ''}`.trim()
    );
  }
  lines.push(
    `Delivery Charges       : ${
      order.deliveryFee === 0 ? 'FREE (Waived / Rs. 199+)' : `Rs. ${order.deliveryFee ?? 0}`
    }`
  );
  if (typeof order.cgstAmount === 'number' && typeof order.sgstAmount === 'number') {
    lines.push(
      `GST Breakup (Incl MRP) : CGST (6%) Rs. ${order.cgstAmount.toFixed(2)} + SGST (6%) Rs. ${order.sgstAmount.toFixed(2)}`
    );
  }
  lines.push(`GRAND TOTAL PAYABLE    : Rs. ${order.totalAmount}`);
  lines.push('====================================================================');
  lines.push('Prototype Health Invoice · Verify physical batch/expiry on delivery.');
  return lines.join('\n');
}

export interface OrderUiStrings {
  orderMedicineBtn: string;
  addToOrderBtn: string;
  inOrderLabel: string;
  viewCartBtn: string;
  clearCartBtn: string;
  checkoutModalTitle: string;
  checkoutModalSub: string;
  cartItemsHeading: string;
  recipientLabel: string;
  recipientPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  addressLabel: string;
  addressPlaceholder: string;
  pharmacySelectLabel: string;
  subtotalLabel: string;
  deliveryLabel: string;
  freeDeliveryLabel: string;
  totalLabel: string;
  placeOrderBtn: string;
  prototypeBannerTitle: string;
  prototypeBannerBody: string;
  freshBatchNote: string;
  confirmedTitle: string;
  confirmedSubtitle: string;
  orderNumberLabel: string;
  trackOrderLiveBtn: string;
  continueBrowsingBtn: string;
  emptyCartNote: string;
  perPackLabel: string;
  removeLabel: string;
}

const EN_ORDER_UI: OrderUiStrings = {
  orderMedicineBtn: 'Order Medicine',
  addToOrderBtn: 'Add to Order',
  inOrderLabel: 'In Order',
  viewCartBtn: 'Review & Order',
  clearCartBtn: 'Clear',
  checkoutModalTitle: 'Order Medicines from Pharmacy',
  checkoutModalSub: 'Select pack quantities, pharmacy hub, and delivery address.',
  cartItemsHeading: 'Selected Medicines',
  recipientLabel: 'Patient / Recipient Name',
  recipientPlaceholder: 'e.g. Ameya Dixit',
  phoneLabel: 'Contact Number (Optional)',
  phonePlaceholder: '10-digit mobile number',
  addressLabel: 'Delivery Address',
  addressPlaceholder: 'House/Flat No., Street, City, PIN Code',
  pharmacySelectLabel: 'Partner Pharmacy',
  subtotalLabel: 'Medicines Subtotal',
  deliveryLabel: 'Delivery Fee',
  freeDeliveryLabel: 'Free (₹199+)',
  totalLabel: 'Order Total',
  placeOrderBtn: 'Place Medicine Order',
  prototypeBannerTitle: 'Prototype Pharmacy Order',
  prototypeBannerBody:
    'No real payment is collected and no prescription verification occurs here. Your order is added to Orders & Remedies for live 6-stage delivery tracking.',
  freshBatchNote: 'Fresh pharmacy-dispensed batch will be packed for this order.',
  confirmedTitle: 'Medicine Order Placed!',
  confirmedSubtitle: 'Your order is confirmed in the prototype tracker and queued for pharmacy packing.',
  orderNumberLabel: 'Order Reference',
  trackOrderLiveBtn: 'Track Order Live',
  continueBrowsingBtn: 'Continue Browsing',
  emptyCartNote: 'Your medicine order basket is empty. Add a medicine to continue.',
  perPackLabel: 'pack',
  removeLabel: 'Remove',
};

const ORDER_UI_MAP: Record<string, OrderUiStrings> = {
  en: EN_ORDER_UI,
  hi: {
    orderMedicineBtn: 'दवाई ऑर्डर करें',
    addToOrderBtn: 'ऑर्डर में जोड़ें',
    inOrderLabel: 'ऑर्डर में',
    viewCartBtn: 'समीक्षा करें व ऑर्डर दें',
    clearCartBtn: 'साफ़ करें',
    checkoutModalTitle: 'फ़ार्मेसी से दवाइयाँ ऑर्डर करें',
    checkoutModalSub: 'पैक मात्रा, फ़ार्मेसी केंद्र और डिलीवरी पता चुनें।',
    cartItemsHeading: 'चुनी गई दवाइयाँ',
    recipientLabel: 'मरीज़ / प्राप्तकर्ता का नाम',
    recipientPlaceholder: 'जैसे: अमेया दीक्षित',
    phoneLabel: 'संपर्क नंबर (वैकल्पिक)',
    phonePlaceholder: '10 अंकों का मोबाइल नंबर',
    addressLabel: 'डिलीवरी पता',
    addressPlaceholder: 'मकान नं., गली, शहर, पिन कोड',
    pharmacySelectLabel: 'पार्टनर फ़ार्मेसी',
    subtotalLabel: 'दवाइयों का कुल योग',
    deliveryLabel: 'डिलीवरी शुल्क',
    freeDeliveryLabel: 'निःशुल्क (₹199+)',
    totalLabel: 'कुल राशि',
    placeOrderBtn: 'दवाई ऑर्डर करें',
    prototypeBannerTitle: 'प्रोटोटाइप फ़ार्मेसी ऑर्डर',
    prototypeBannerBody:
      'यहाँ कोई वास्तविक भुगतान नहीं लिया जाता। आपका ऑर्डर 6-चरणीय लाइव ट्रैकिंग के लिए "ऑर्डर व घरेलू उपचार" में जुड़ जाएगा।',
    freshBatchNote: 'इस ऑर्डर के लिए फ़ार्मेसी से ताज़ा बैच पैक किया जाएगा।',
    confirmedTitle: 'दवाई का ऑर्डर हो गया!',
    confirmedSubtitle: 'आपका ऑर्डर प्रोटोटाइप ट्रैकर में दर्ज हो गया है और फ़ार्मेसी पैकिंग के लिए कतार में है।',
    orderNumberLabel: 'ऑर्डर संदर्भ',
    trackOrderLiveBtn: 'ऑर्डर लाइव ट्रैक करें',
    continueBrowsingBtn: 'दवाइयाँ देखते रहें',
    emptyCartNote: 'आपकी ऑर्डर सूची खाली है। आगे बढ़ने के लिए कोई दवाई जोड़ें।',
    perPackLabel: 'पैक',
    removeLabel: 'हटाएँ',
  },
  pa: {
    orderMedicineBtn: 'ਦਵਾਈ ਆਰਡਰ ਕਰੋ',
    addToOrderBtn: 'ਆਰਡਰ ਵਿੱਚ ਸ਼ਾਮਲ ਕਰੋ',
    inOrderLabel: 'ਆਰਡਰ ਵਿੱਚ',
    viewCartBtn: 'ਜਾਂਚੋ ਤੇ ਆਰਡਰ ਕਰੋ',
    clearCartBtn: 'ਸਾਫ਼ ਕਰੋ',
    checkoutModalTitle: 'ਫਾਰਮੇਸੀ ਤੋਂ ਦਵਾਈਆਂ ਆਰਡਰ ਕਰੋ',
    checkoutModalSub: 'ਪੈਕ ਗਿਣਤੀ, ਫਾਰਮੇਸੀ ਅਤੇ ਡਿਲੀਵਰੀ ਪਤਾ ਚੁਣੋ।',
    cartItemsHeading: 'ਚੁਣੀਆਂ ਗਈਆਂ ਦਵਾਈਆਂ',
    recipientLabel: 'ਮਰੀਜ਼ / ਪ੍ਰਾਪਤਕਰਤਾ ਦਾ ਨਾਮ',
    recipientPlaceholder: 'ਜਿਵੇਂ: ਅਮੇਯਾ ਦੀਕਸ਼ਿਤ',
    phoneLabel: 'ਫ਼ੋਨ ਨੰਬਰ (ਵਿਕਲਪਿਕ)',
    phonePlaceholder: '10 ਅੰਕਾਂ ਦਾ ਮੋਬਾਈਲ ਨੰਬਰ',
    addressLabel: 'ਡਿਲੀਵਰੀ ਪਤਾ',
    addressPlaceholder: 'ਮਕਾਨ ਨੰ., ਗਲੀ, ਸ਼ਹਿਰ, ਪਿੰਨ ਕੋਡ',
    pharmacySelectLabel: 'ਭਾਈਵਾਲ ਫਾਰਮੇਸੀ',
    subtotalLabel: 'ਦਵਾਈਆਂ ਦੀ ਕੀਮਤ',
    deliveryLabel: 'ਡਿਲੀਵਰੀ ਫ਼ੀਸ',
    freeDeliveryLabel: 'ਮੁਫ਼ਤ (₹199+)',
    totalLabel: 'ਕੁੱਲ ਰਕਮ',
    placeOrderBtn: 'ਦਵਾਈ ਆਰਡਰ ਕਰੋ',
    prototypeBannerTitle: 'ਪ੍ਰੋਟੋਟਾਈਪ ਫਾਰਮੇਸੀ ਆਰਡਰ',
    prototypeBannerBody:
      'ਇੱਥੇ ਕੋਈ ਅਸਲੀ ਭੁਗਤਾਨ ਨਹੀਂ ਲਿਆ ਜਾਂਦਾ। ਤੁਹਾਡਾ ਆਰਡਰ 6-ਪੜਾਵੀ ਲਾਈਵ ਟਰੈਕਿੰਗ ਲਈ "ਆਰਡਰ ਅਤੇ ਘਰੇਲੂ ਉਪਾਅ" ਵਿੱਚ ਸ਼ਾਮਲ ਹੋ ਜਾਵੇਗਾ।',
    freshBatchNote: 'ਇਸ ਆਰਡਰ ਲਈ ਫਾਰਮੇਸੀ ਤੋਂ ਤਾਜ਼ਾ ਬੈਚ ਪੈਕ ਕੀਤਾ ਜਾਵੇਗਾ।',
    confirmedTitle: 'ਦਵਾਈ ਦਾ ਆਰਡਰ ਹੋ ਗਿਆ!',
    confirmedSubtitle: 'ਤੁਹਾਡਾ ਆਰਡਰ ਪ੍ਰੋਟੋਟਾਈਪ ਟਰੈਕਰ ਵਿੱਚ ਦਰਜ ਹੋ ਗਿਆ ਹੈ।',
    orderNumberLabel: 'ਆਰਡਰ ਨੰਬਰ',
    trackOrderLiveBtn: 'ਆਰਡਰ ਲਾਈਵ ਟਰੈਕ ਕਰੋ',
    continueBrowsingBtn: 'ਦਵਾਈਆਂ ਦੇਖਦੇ ਰਹੋ',
    emptyCartNote: 'ਤੁਹਾਡੀ ਆਰਡਰ ਟੋਕਰੀ ਖਾਲੀ ਹੈ। ਜਾਰੀ ਰੱਖਣ ਲਈ ਦਵਾਈ ਸ਼ਾਮਲ ਕਰੋ।',
    perPackLabel: 'ਪੈਕ',
    removeLabel: 'ਹਟਾਓ',
  },
  sa: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'औषधम् आदिशतु',
    addToOrderBtn: 'सूचौ योजयतु',
    inOrderLabel: 'सूचौ अस्ति',
    viewCartBtn: 'पश्यतु आदिशतु च',
    clearCartBtn: 'रिक्तं करोतु',
    checkoutModalTitle: 'औषधालयात् औषधानि आदिशतु',
    checkoutModalSub: 'मात्रा, औषधालयः, वितरण-स्थानं च चिनोतु।',
    cartItemsHeading: 'चितानि औषधानि',
    recipientLabel: 'रोगिणः / प्राप्तुः नाम',
    addressLabel: 'वितरण-सङ्केतः',
    pharmacySelectLabel: 'सहयोगी औषधालयः',
    totalLabel: 'कुल-राशिः',
    placeOrderBtn: 'औषधादेशं स्थापयतु',
    confirmedTitle: 'औषधादेशः स्थापितः!',
    trackOrderLiveBtn: 'आदेशं प्रत्यक्षं पश्यतु',
    continueBrowsingBtn: 'औषधानि पश्यतु',
    removeLabel: 'अपसारयतु',
  },
  ur: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'دوا آرڈر کریں',
    addToOrderBtn: 'آرڈر میں شامل کریں',
    inOrderLabel: 'آرڈر میں',
    viewCartBtn: 'جائزہ لیں اور آرڈر کریں',
    clearCartBtn: 'صاف کریں',
    checkoutModalTitle: 'فارمیسی سے دوائیں آرڈر کریں',
    checkoutModalSub: 'پیک کی تعداد، فارمیسی اور ڈلیوری کا پتہ منتخب کریں۔',
    cartItemsHeading: 'منتخب دوائیں',
    recipientLabel: 'مریض / وصول کنندہ کا نام',
    addressLabel: 'ڈلیوری کا پتہ',
    pharmacySelectLabel: 'شراکت دار فارمیسی',
    subtotalLabel: 'دواؤں کا کل',
    deliveryLabel: 'ڈلیوری چارج',
    freeDeliveryLabel: 'مفت (₹199+)',
    totalLabel: 'کل رقم',
    placeOrderBtn: 'دوا کا آرڈر دیں',
    confirmedTitle: 'دوا کا آرڈر ہو گیا!',
    confirmedSubtitle: 'آپ کا آرڈر 6 مراحل کی لائیو ٹریکنگ کے لیے شامل کر دیا گیا ہے۔',
    orderNumberLabel: 'آرڈر نمبر',
    trackOrderLiveBtn: 'آرڈر لائیو ٹریک کریں',
    continueBrowsingBtn: 'دوائیں دیکھنا جاری رکھیں',
    removeLabel: 'ہٹائیں',
  },
  gu: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'દવા ઓર્ડર કરો',
    addToOrderBtn: 'ઓર્ડરમાં ઉમેરો',
    inOrderLabel: 'ઓર્ડરમાં',
    viewCartBtn: 'તપાસો અને ઓર્ડર કરો',
    clearCartBtn: 'ખાલી કરો',
    checkoutModalTitle: 'ફાર્મસીમાંથી દવાઓ ઓર્ડર કરો',
    cartItemsHeading: 'પસંદ કરેલી દવાઓ',
    recipientLabel: 'દર્દી / મેળવનારનું નામ',
    addressLabel: 'ડિલિવરી સરનામું',
    pharmacySelectLabel: 'પાર્ટનર ફાર્મસી',
    totalLabel: 'કુલ રકમ',
    placeOrderBtn: 'દવાનો ઓર્ડર આપો',
    confirmedTitle: 'દવાનો ઓર્ડર થઈ ગયો!',
    trackOrderLiveBtn: 'ઓર્ડર લાઇવ ટ્રેક કરો',
    continueBrowsingBtn: 'દવાઓ જોવાનું ચાલુ રાખો',
    removeLabel: 'દૂર કરો',
  },
  mr: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'औषध ऑर्डर करा',
    addToOrderBtn: 'ऑर्डरमध्ये जोडा',
    inOrderLabel: 'ऑर्डरमध्ये',
    viewCartBtn: 'तपासा आणि ऑर्डर करा',
    clearCartBtn: 'रिकामे करा',
    checkoutModalTitle: 'फार्मसीमधून औषधे ऑर्डर करा',
    cartItemsHeading: 'निवडलेली औषधे',
    recipientLabel: 'रुग्ण / प्राप्तकर्त्याचे नाव',
    addressLabel: 'डिलिव्हरीचा पत्ता',
    pharmacySelectLabel: 'भागीदार फार्मसी',
    totalLabel: 'एकूण रक्कम',
    placeOrderBtn: 'औषधांची ऑर्डर द्या',
    confirmedTitle: 'औषधांची ऑर्डर यशस्वी!',
    trackOrderLiveBtn: 'ऑर्डर थेट ट्रॅक करा',
    continueBrowsingBtn: 'पुढे पहा',
    removeLabel: 'काढा',
  },
  bn: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'ওষুধ অর্ডার করুন',
    addToOrderBtn: 'অর্ডারে যোগ করুন',
    inOrderLabel: 'অর্ডারে আছে',
    viewCartBtn: 'পর্যালোচনা ও অর্ডার করুন',
    clearCartBtn: 'মুছুন',
    checkoutModalTitle: 'ফার্মেসি থেকে ওষুধ অর্ডার করুন',
    cartItemsHeading: 'নির্বাচিত ওষুধসমূহ',
    recipientLabel: 'রোগী / প্রাপকের নাম',
    addressLabel: 'ডেলিভারি ঠিকানা',
    pharmacySelectLabel: 'পার্টনার ফার্মেসি',
    totalLabel: 'মোট মূল্য',
    placeOrderBtn: 'ওষুধ অর্ডার দিন',
    confirmedTitle: 'ওষুধের অর্ডার সম্পন্ন!',
    trackOrderLiveBtn: 'অর্ডার লাইভ ট্র্যাক করুন',
    continueBrowsingBtn: 'ব্রাউজিং চালিয়ে যান',
    removeLabel: 'সরান',
  },
  ta: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'மருந்து ஆர்டர் செய்க',
    addToOrderBtn: 'ஆர்டரில் சேர்',
    inOrderLabel: 'ஆர்டரில்',
    viewCartBtn: 'சரிபார்த்து ஆர்டர் செய்க',
    clearCartBtn: 'அழி',
    checkoutModalTitle: 'மருந்தகத்தில் மருந்துகளை ஆர்டர் செய்க',
    cartItemsHeading: 'தேர்ந்தெடுக்கப்பட்ட மருந்துகள்',
    recipientLabel: 'நோயாளி / பெறுநர் பெயர்',
    addressLabel: 'டெலிவரி முகவரி',
    pharmacySelectLabel: 'கூட்டாளர் மருந்தகம்',
    totalLabel: 'மொத்த தொகை',
    placeOrderBtn: 'மருந்து ஆர்டர் செய்க',
    confirmedTitle: 'மருந்து ஆர்டர் செய்யப்பட்டது!',
    trackOrderLiveBtn: 'ஆர்டரை நேரடியாக கண்காணிக்கவும்',
    continueBrowsingBtn: 'தொடர்ந்து பார்க்கவும்',
    removeLabel: 'நீக்கு',
  },
  te: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'మందు ఆర్డర్ చేయండి',
    addToOrderBtn: 'ఆర్డర్‌లో చేర్చండి',
    inOrderLabel: 'ఆర్డర్‌లో',
    viewCartBtn: 'సమీక్షించి ఆర్డర్ చేయండి',
    clearCartBtn: 'క్లియర్',
    checkoutModalTitle: 'ఫార్మసీ నుండి మందులు ఆర్డర్ చేయండి',
    cartItemsHeading: 'ఎంచుకున్న మందులు',
    recipientLabel: 'రోగి / గ్రహీత పేరు',
    addressLabel: 'డెలివరీ చిరునామా',
    pharmacySelectLabel: 'భాగస్వామ్య ఫార్మసీ',
    totalLabel: 'మొత్తం మొత్తం',
    placeOrderBtn: 'మందు ఆర్డర్ ఉంచండి',
    confirmedTitle: 'మందు ఆర్డర్ చేయబడింది!',
    trackOrderLiveBtn: 'ఆర్డర్‌ను లైవ్ ట్రాక్ చేయండి',
    continueBrowsingBtn: 'కొనసాగించండి',
    removeLabel: 'తొలగించు',
  },
  kn: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'ಔಷಧಿ ಆರ್ಡರ್ ಮಾಡಿ',
    addToOrderBtn: 'ಆರ್ಡರ್‌ಗೆ ಸೇರಿಸಿ',
    inOrderLabel: 'ಆರ್ಡರ್‌ನಲ್ಲಿ',
    viewCartBtn: 'ಪರಿಶೀಲಿಸಿ ಆರ್ಡರ್ ಮಾಡಿ',
    clearCartBtn: 'ತೆರವುಗೊಳಿಸಿ',
    checkoutModalTitle: 'ಫಾರ್ಮಸಿಯಿಂದ ಔಷಧಿಗಳನ್ನು ಆರ್ಡರ್ ಮಾಡಿ',
    cartItemsHeading: 'ಆಯ್ಕೆಮಾಡಿದ ಔಷಧಿಗಳು',
    recipientLabel: 'ರೋಗಿ / ಸ್ವೀಕರಿಸುವವರ ಹೆಸರು',
    addressLabel: 'ವಿತರಣಾ ವಿಳಾಸ',
    pharmacySelectLabel: 'ಪಾಲುದಾರ ಫಾರ್ಮಸಿ',
    totalLabel: 'ಒಟ್ಟು ಮೊತ್ತ',
    placeOrderBtn: 'ಔಷಧಿ ಆರ್ಡರ್ ಮಾಡಿ',
    confirmedTitle: 'ಔಷಧಿ ಆರ್ಡರ್ ದೃಢಪಟ್ಟಿದೆ!',
    trackOrderLiveBtn: 'ಆರ್ಡರ್ ಲೈವ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    continueBrowsingBtn: 'ಮುಂದುವರಿಸಿ',
    removeLabel: 'ತೆಗೆಯಿರಿ',
  },
  ml: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'മരുന്ന് ഓർഡർ ചെയ്യുക',
    addToOrderBtn: 'ഓർഡറിൽ ചേർക്കുക',
    inOrderLabel: 'ഓർഡറിൽ',
    viewCartBtn: 'പരിശോധിച്ച് ഓർഡർ ചെയ്യുക',
    clearCartBtn: 'മായ്ക്കുക',
    checkoutModalTitle: 'ഫാർമസിയിൽ നിന്ന് മരുന്നുകൾ ഓർഡർ ചെയ്യുക',
    cartItemsHeading: 'തിരഞ്ഞെടുത്ത മരുന്നുകൾ',
    recipientLabel: 'രോഗിയുടെ / സ്വീകർത്താവിന്റെ പേര്',
    addressLabel: 'ഡെലിവറി വിലാസം',
    pharmacySelectLabel: 'പങ്കാളി ഫാർമസി',
    totalLabel: 'ആകെ തുക',
    placeOrderBtn: 'മരുന്ന് ഓർഡർ നൽകുക',
    confirmedTitle: 'മരുന്ന് ഓർഡർ ചെയ്തു!',
    trackOrderLiveBtn: 'ഓർഡർ ലൈവ് ട്രാക്ക് ചെയ്യുക',
    continueBrowsingBtn: 'തുടരുക',
    removeLabel: 'നീക്കുക',
  },
  or: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'ଔଷଧ ଅର୍ଡର କରନ୍ତୁ',
    addToOrderBtn: 'ଅର୍ଡରରେ ଯୋଡ଼ନ୍ତୁ',
    inOrderLabel: 'ଅର୍ଡରରେ',
    viewCartBtn: 'ସମୀକ୍ଷା ଓ ଅର୍ଡର କରନ୍ତୁ',
    clearCartBtn: 'ସଫା କରନ୍ତୁ',
    checkoutModalTitle: 'ଫାର୍ମାସିରୁ ଔଷଧ ଅର୍ଡର କରନ୍ତୁ',
    cartItemsHeading: 'ବଛାଯାଇଥିବା ଔଷଧ',
    recipientLabel: 'ରୋଗୀ / ଗ୍ରହୀତାଙ୍କ ନାମ',
    addressLabel: 'ଡେଲିଭରି ଠିକଣା',
    pharmacySelectLabel: 'ସହଯୋଗୀ ଫାର୍ମାସି',
    totalLabel: 'ମୋଟ ରାଶି',
    placeOrderBtn: 'ଔଷଧ ଅର୍ଡର ଦିଅନ୍ତୁ',
    confirmedTitle: 'ଔଷଧ ଅର୍ଡର ହୋଇଗଲା!',
    trackOrderLiveBtn: 'ଅର୍ଡର ଲାଇଭ୍ ଟ୍ରାକ୍ କରନ୍ତୁ',
    continueBrowsingBtn: 'ଦେଖିବା ଜାରି ରଖନ୍ତୁ',
    removeLabel: 'ହଟାନ୍ତୁ',
  },
  as: {
    ...EN_ORDER_UI,
    orderMedicineBtn: 'দৰৱ অৰ্ডাৰ কৰক',
    addToOrderBtn: 'অৰ্ডাৰত যোগ কৰক',
    inOrderLabel: 'অৰ্ডাৰত',
    viewCartBtn: 'পৰ্যালোচনা আৰু অৰ্ডাৰ কৰক',
    clearCartBtn: 'মচক',
    checkoutModalTitle: 'ফাৰ্মাচীৰ পৰা দৰৱ অৰ্ডাৰ কৰক',
    cartItemsHeading: 'নিৰ্বাচিত দৰৱসমূহ',
    recipientLabel: 'ৰোগী / গ্ৰহণকৰ্তাৰ নাম',
    addressLabel: 'ডেলিভাৰী ঠিকনা',
    pharmacySelectLabel: 'অংশীদাৰ ফাৰ্মাচী',
    totalLabel: 'মুঠ মূল্য',
    placeOrderBtn: 'দৰৱ অৰ্ডাৰ দিয়ক',
    confirmedTitle: 'দৰৱ অৰ্ডাৰ সম্পন্ন হ’ল!',
    trackOrderLiveBtn: 'অৰ্ডাৰ লাইভ ট্ৰেক কৰক',
    continueBrowsingBtn: 'চাই থাকক',
    removeLabel: 'আঁতৰাওক',
  },
};

export function getOrderUiText(languageCode: string): OrderUiStrings {
  if (ORDER_UI_MAP[languageCode]) {
    return ORDER_UI_MAP[languageCode];
  }
  // Rajasthani / Devanagari sister languages inherit cleanly from Hindi or Konkani/Bhojpuri
  if (['mew', 'mar', 'dhu', 'she', 'har', 'wag', 'bho'].includes(languageCode)) {
    return ORDER_UI_MAP.hi;
  }
  if (languageCode === 'kok') {
    return ORDER_UI_MAP.mr;
  }
  return EN_ORDER_UI;
}
