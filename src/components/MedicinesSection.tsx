import React, { useState } from 'react';
import { Medicine, MedicineType, SAMPLE_MEDICINES } from '../data/sampleData';
import { Translations } from '../utils/translations';
import { getSectionText } from '../utils/uiSectionTranslations';
import {
  CartItem,
  getMedicineUnitPrice,
  calculateCartTotals,
  getOrderUiText,
} from '../utils/medicineOrderUtils';
import {
  getMedicineComposition,
  MEDICINE_COMPARISON_PRESETS,
  findLowestPriceMedicineId,
} from '../utils/medicineComposition';
import { MedicineScanner } from './MedicineScanner';
import { MedicineDosageVisual } from './MedicineDosageVisual';
import {
  QrCode,
  ArrowUpRight,
  ShoppingBag,
  Plus,
  Minus,
  Heart,
  CheckCircle2,
  Upload,
  Sparkles,
  Scale,
  X,
  Check,
  AlertTriangle,
} from 'lucide-react';

interface MedicinesSectionProps {
  activeSubTab: 'scanner' | 'compare' | 'wishlist' | 'combos';
  setActiveSubTab: (tab: 'scanner' | 'compare' | 'wishlist' | 'combos') => void;
  t: Translations;
  currentLanguage: string;
  cart: CartItem[];
  onAddToCart: (medicine: Medicine, openModalImmediately?: boolean) => void;
  onUpdateCartQty: (medicineId: string, delta: number) => void;
  onOpenBagModal: () => void;
  wishlistIds: string[];
  onToggleWishlist: (medicineId: string) => void;
}

const CURATED_COMBOS = [
  {
    id: 'combo-1',
    title: 'Monsoon Immunity & Respiratory Combo',
    desc: 'Tulsi extract, Giloy tablets, Vitamin C 500mg, and Saline nasal spray to safeguard respiratory health.',
    price: 499,
    items: ['Tulsi Leaf Extract', 'Giloy Stem Extract', 'Vitamin C 500mg', 'Saline Nasal Spray'],
  },
  {
    id: 'combo-2',
    title: 'Diabetes Care & Metabolic Balance Combo',
    desc: 'Metformin 500mg, Ayurvedic Gymnema (Gurmar), digital glucose test strips, and multivitamin support.',
    price: 749,
    items: ['Metformin 500mg SR', 'Gurmar Extract', 'Glucose Test Strips (50s)', 'Senior Multivitamin'],
  },
  {
    id: 'combo-3',
    title: 'Senior Joint & Bone Vitality Combo',
    desc: 'Glucosamine-Chondroitin, Calcium citrate with Vitamin D3, and pain-relief herbal massage oil.',
    price: 899,
    items: ['Calcium + D3 Tablets', 'Glucosamine Joint Support', 'Pain Relief Herbal Oil'],
  },
  {
    id: 'combo-4',
    title: 'Ayurvedic Stress & Sleep Calm Combo',
    desc: 'Ashwagandha root extract, Brahmi memory tonic, and 432Hz sleep soundscape guide.',
    price: 599,
    items: ['Ashwagandha Root Extract', 'Brahmi Extract Capsules'],
  },
];

function getDaysRemaining(expiryDate: string): number {
  const target = new Date(expiryDate);
  if (Number.isNaN(target.getTime())) return 0;
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export const MedicinesSection: React.FC<MedicinesSectionProps> = ({
  activeSubTab,
  setActiveSubTab,
  t,
  currentLanguage,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onOpenBagModal,
  wishlistIds,
  onToggleWishlist,
}) => {
  const [medicineTypeFilter, setMedicineTypeFilter] = useState<'all' | MedicineType>('Allopathic');
  const [compareSearch, setCompareSearch] = useState<string>('');
  const [selectedBarcodeForScanner, setSelectedBarcodeForScanner] = useState<string | undefined>(undefined);

  // Side-by-Side Medicine Comparison State (up to 4 medicines across any system)
  const [compareIds, setCompareIds] = useState<string[]>(['med-para-500', 'med-ayur-giloy', 'med-hom-bell']);
  const [isCompareMatrixOpen, setIsCompareMatrixOpen] = useState<boolean>(false);
  const [compareNotice, setCompareNotice] = useState<string | null>(null);

  // Prescription Upload state
  const [prescriptionUploadedNote, setPrescriptionUploadedNote] = useState<string | null>(null);

  const st = getSectionText(currentLanguage);
  const orderUi = getOrderUiText(currentLanguage);

  const toggleCompareMedicine = (med: Medicine) => {
    setCompareIds(prev => {
      if (prev.includes(med.id)) {
        setCompareNotice(null);
        return prev.filter(id => id !== med.id);
      }
      if (prev.length >= 4) {
        setCompareNotice('You can compare up to 4 medicines side-by-side. Remove one to add another.');
        return prev;
      }
      setCompareNotice(null);
      return [...prev, med.id];
    });
  };

  const applyComparisonPreset = (medicineIds: string[]) => {
    setCompareIds(medicineIds);
    setCompareNotice(null);
    setActiveSubTab('compare');
    setIsCompareMatrixOpen(true);
  };

  const comparedMedicines = compareIds
    .map(id => SAMPLE_MEDICINES.find(m => m.id === id))
    .filter((m): m is Medicine => Boolean(m));
  const lowestPriceMedId = findLowestPriceMedicineId(comparedMedicines, getMedicineUnitPrice);

  const typeFilteredMedicines = SAMPLE_MEDICINES.filter(m => {
    if (medicineTypeFilter !== 'all' && m.type !== medicineTypeFilter) return false;
    const q = compareSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.genericName.toLowerCase().includes(q) ||
      (m.brandName && m.brandName.toLowerCase().includes(q)) ||
      m.usedFor.toLowerCase().includes(q) ||
      m.strength.toLowerCase().includes(q) ||
      getMedicineComposition(m).toLowerCase().includes(q)
    );
  });

  const getMedTypeLabel = (type: MedicineType) => {
    if (type === 'Allopathic') return st.medTypeAllopathic;
    if (type === 'Ayurvedic') return st.medTypeAyurvedic;
    return st.medTypeHomeopathic;
  };

  const handleInspectInScanner = (barcode: string) => {
    setSelectedBarcodeForScanner(barcode);
    setActiveSubTab('scanner');
  };

  const getCartQuantity = (medicineId: string) => {
    return cart.find(item => item.medicine.id === medicineId)?.quantity ?? 0;
  };

  const { totalQuantity, totalAmount } = calculateCartTotals(cart);

  return (
    <div className="space-y-6" data-testid="medicines-section">
      {/* Sub-navigation bar across Scans, Compare, Expiry Reminders, Bag/Wishlist, and Combos */}
      <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-3 shadow-xs flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('scanner')}
          className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
            activeSubTab === 'scanner'
              ? 'bg-[#26336b] text-white shadow-xs'
              : 'bg-[#f4ebd9] dark:bg-[#181f36] text-[#5a4638] dark:text-slate-300 border border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
          }`}
        >
          <QrCode className="w-4 h-4 shrink-0" />
          <span>{t.medicinesScannerTab}</span>
        </button>

        <button
          type="button"
          data-testid="subtab-compare"
          onClick={() => setActiveSubTab('compare')}
          className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
            activeSubTab === 'compare'
              ? 'bg-[#26336b] text-white shadow-xs'
              : 'bg-[#f4ebd9] dark:bg-[#181f36] text-[#5a4638] dark:text-slate-300 border border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
          }`}
        >
          <Scale className="w-4 h-4 shrink-0" />
          <span>{t.medicinesCompareTab} ({comparedMedicines.length})</span>
        </button>

        <button
          type="button"
          data-testid="subtab-wishlist"
          onClick={() => setActiveSubTab('wishlist')}
          className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
            activeSubTab === 'wishlist'
              ? 'bg-[#26336b] text-white shadow-xs'
              : 'bg-[#f4ebd9] dark:bg-[#181f36] text-[#5a4638] dark:text-slate-300 border border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
          }`}
        >
          <Heart className="w-4 h-4 shrink-0 text-rose-500 fill-rose-500" />
          <span>Bag / Wishlist ({wishlistIds.length})</span>
        </button>

        <button
          type="button"
          data-testid="subtab-combos"
          onClick={() => setActiveSubTab('combos')}
          className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
            activeSubTab === 'combos'
              ? 'bg-[#26336b] text-white shadow-xs'
              : 'bg-[#f4ebd9] dark:bg-[#181f36] text-[#5a4638] dark:text-slate-300 border border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
          <span>Combos &amp; Prescription</span>
        </button>

        {comparedMedicines.length >= 2 && (
          <button
            type="button"
            data-testid="header-open-med-compare-btn"
            onClick={() => setIsCompareMatrixOpen(true)}
            className="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition flex items-center gap-1.5 whitespace-nowrap"
          >
            <Scale className="w-4 h-4 shrink-0" />
            <span>Compare Selected ({comparedMedicines.length}/4)</span>
          </button>
        )}

        {totalQuantity > 0 && (
          <button
            type="button"
            data-testid="open-order-cart-btn"
            onClick={onOpenBagModal}
            className="ml-auto px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#8a4626] hover:bg-[#72381d] text-white shadow-xs transition flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="tabular-nums">
              {orderUi.viewCartBtn} ({totalQuantity} · ₹{totalAmount})
            </span>
          </button>
        )}
      </div>

      {/* Sub-view 1: Barcode Scanner & Expiry Verification */}
      {activeSubTab === 'scanner' && (
        <div className="space-y-4">
          <MedicineScanner
            t={t}
            currentLanguage={currentLanguage}
            initialBarcode={selectedBarcodeForScanner}
            onAddToCart={med => onAddToCart(med, false)}
            onOrderNow={med => onAddToCart(med, true)}
            getCartQuantity={getCartQuantity}
            onOpenOrderModal={onOpenBagModal}
            isCompared={id => compareIds.includes(id)}
            onToggleCompare={toggleCompareMedicine}
          />
        </div>
      )}

      {/* Sub-view 2: Allopathic / Ayurvedic / Homeopathic Side-by-Side Comparison */}
      {activeSubTab === 'compare' && (
        <div className="space-y-6">
          <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#251b14] dark:text-white flex items-center gap-2">
                  <Scale className="w-5 h-5 text-[#26336b] dark:text-indigo-300" />
                  <span>{t.medicinePortal} · Side-by-Side Comparison</span>
                </h2>
                <p className="text-xs text-[#6b5344] dark:text-slate-400 mt-0.5">
                  {st.compareSubtitle} Select up to 4 medicines below or launch a cross-system symptom comparison preset.
                </p>
              </div>
              <input
                type="text"
                data-testid="medicine-compare-search"
                value={compareSearch}
                onChange={e => setCompareSearch(e.target.value)}
                placeholder="Search medicine name, salt, or symptom..."
                className="w-full sm:w-72 px-3.5 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#f7f1e6] dark:bg-[#181f36] text-xs sm:text-sm text-[#251b14] dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#26336b]"
              />
            </div>

            {/* 1-Click Cross-System Symptom Comparison Presets */}
            <div className="p-3.5 rounded-2xl bg-[#f4ebd9]/70 dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#323f6b] space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a4626] dark:text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Quick Side-by-Side Symptom Comparisons (Allopathic vs Ayurvedic vs Homeopathic)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {MEDICINE_COMPARISON_PRESETS.map(preset => (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`med-compare-${preset.id}`}
                    onClick={() => applyComparisonPreset(preset.medicineIds)}
                    className="p-2.5 rounded-xl bg-[#fffdf9] dark:bg-[#13182b] border border-[#dcccb3] dark:border-[#273154] hover:border-[#26336b] text-left transition shadow-2xs"
                  >
                    <div className="text-xs font-bold text-[#26336b] dark:text-indigo-200 flex items-center justify-between gap-1">
                      <span>{preset.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </div>
                    <div className="text-[10px] text-[#6b5344] dark:text-slate-400 mt-0.5 line-clamp-2">
                      {preset.subtitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Comparison Selection Tray */}
            <div
              data-testid="medicine-compare-tray"
              className="p-3.5 rounded-2xl bg-[#edf0fb] dark:bg-[#18203c] border border-[#b7c2ef] dark:border-[#323f6b] flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#26336b] dark:text-indigo-200 flex items-center gap-1.5">
                  <Scale className="w-4 h-4" />
                  <span>Comparison Tray ({comparedMedicines.length}/4):</span>
                </span>
                {comparedMedicines.length === 0 ? (
                  <span className="text-[#5a4638] dark:text-slate-300">
                    Tap &ldquo;+ Compare&rdquo; on any 2–4 medicines below to compare composition, uses, safety &amp; price.
                  </span>
                ) : (
                  comparedMedicines.map(med => (
                    <span
                      key={med.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#13182b] border border-[#bcc6ef] dark:border-[#323f6b] text-[11px] font-bold text-[#251b14] dark:text-white"
                    >
                      <span>{med.genericName}</span>
                      <span className="text-[10px] font-normal text-[#8a4626] dark:text-amber-300">
                        ({med.type.slice(0, 4)})
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleCompareMedicine(med)}
                        aria-label={`Remove ${med.genericName} from comparison`}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {comparedMedicines.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompareIds([]);
                      setCompareNotice(null);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  data-testid="open-med-comparison-matrix-btn"
                  disabled={comparedMedicines.length < 2}
                  onClick={() => setIsCompareMatrixOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#26336b] hover:bg-[#1d2754] disabled:opacity-45 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Compare Side-by-Side ({comparedMedicines.length})</span>
                </button>
              </div>
            </div>

            {compareNotice && (
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
                <span>{compareNotice}</span>
                <button type="button" onClick={() => setCompareNotice(null)} className="text-xs font-bold px-2">
                  ✕
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                data-testid="med-type-all"
                onClick={() => setMedicineTypeFilter('all')}
                className={`py-3 px-4 rounded-xl border text-center transition font-bold text-xs sm:text-sm ${
                  medicineTypeFilter === 'all'
                    ? 'bg-[#26336b] text-white border-[#26336b] shadow-xs'
                    : 'bg-[#f4ebd9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#5a4638] dark:text-slate-300 hover:border-[#26336b]'
                }`}
              >
                All Systems ({SAMPLE_MEDICINES.length})
              </button>
              {(['Allopathic', 'Ayurvedic', 'Homeopathic'] as MedicineType[]).map(type => (
                <button
                  key={type}
                  type="button"
                  data-testid={`med-type-${type.toLowerCase()}`}
                  onClick={() => setMedicineTypeFilter(type)}
                  className={`py-3 px-4 rounded-xl border text-center transition font-bold text-xs sm:text-sm ${
                    medicineTypeFilter === type
                      ? 'bg-[#26336b] text-white border-[#26336b] shadow-xs'
                      : 'bg-[#f4ebd9] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#5a4638] dark:text-slate-300 hover:border-[#26336b]'
                  }`}
                >
                  {getMedTypeLabel(type)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {typeFilteredMedicines.map(med => {
              const unitPrice = getMedicineUnitPrice(med);
              const qtyInCart = getCartQuantity(med.id);
              const isWishlisted = wishlistIds.includes(med.id);
              const isCompared = compareIds.includes(med.id);

              return (
                <div
                  key={med.id}
                  className={`p-5 rounded-2xl border bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-3 flex flex-col justify-between transition ${
                    isCompared
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'border-[#e2d5c0] dark:border-[#273154] hover:border-[#26336b]/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-semibold text-[#26336b] dark:text-indigo-300">
                        {getMedTypeLabel(med.type)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid={`compare-toggle-${med.id}`}
                          onClick={() => toggleCompareMedicine(med)}
                          className={`px-2 py-1 rounded-lg border text-[10px] font-bold transition flex items-center gap-1 ${
                            isCompared
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white dark:bg-[#181f36] border-[#dcccb3] dark:border-[#2c385f] text-[#26336b] dark:text-indigo-200 hover:border-[#26336b]'
                          }`}
                        >
                          {isCompared ? <Check className="w-3 h-3" /> : <Scale className="w-3 h-3" />}
                          <span>{isCompared ? 'Comparing' : 'Compare'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(med.id)}
                          aria-label="Toggle wishlist"
                          className={`p-1.5 rounded-lg border transition ${
                            isWishlisted
                              ? 'bg-rose-50 border-rose-300 text-rose-600'
                              : 'bg-white dark:bg-[#181f36] border-[#dcccb3] dark:border-[#2c385f] text-slate-400 hover:text-rose-500'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500' : ''}`} />
                        </button>
                        <span className="font-mono font-bold text-[#251b14] dark:text-slate-200 tabular-nums">
                          ₹{unitPrice}
                        </span>
                      </div>
                    </div>
                    <h3 className="font-bold text-base text-[#251b14] dark:text-white mt-1">
                      {med.genericName}
                    </h3>
                    <div className="text-xs text-[#8a4626] dark:text-amber-300 font-medium mb-2.5">
                      {med.strength}
                    </div>

                    <MedicineDosageVisual medicine={med} size="sm" />

                    <div className="mt-3 text-xs space-y-2">
                      <div>
                        <strong className="text-[#5a4638] dark:text-slate-300">{st.usedForColon}</strong>{' '}
                        <span className="text-[#6b5344] dark:text-slate-400">{med.usedFor}</span>
                      </div>
                      <div>
                        <strong className="text-[#26336b] dark:text-indigo-300">Made up of:</strong>{' '}
                        <span className="text-[#5a4638] dark:text-slate-300">{getMedicineComposition(med)}</span>
                      </div>
                      <div>
                        <strong className="text-[#5a4638] dark:text-slate-300">{st.precautionsLabel}</strong>{' '}
                        <span className="text-[#6b5344] dark:text-slate-400">{med.precautions}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#ebe0cd] dark:border-[#273154] space-y-2.5">
                    <div className="text-[11px] flex items-center justify-between gap-2">
                      <span className="text-slate-500 truncate">{med.manufacturer.split(' ')[0]}</span>
                      <button
                        type="button"
                        onClick={() => handleInspectInScanner(med.barcode)}
                        className="inline-flex items-center gap-1 font-semibold text-[#26336b] dark:text-indigo-300 hover:underline shrink-0 whitespace-nowrap"
                      >
                        <span>Check Expiry</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      {qtyInCart > 0 ? (
                        <div className="flex items-center border border-[#dcccb3] dark:border-[#323f6b] rounded-xl bg-[#f4ebd9] dark:bg-[#181f36]">
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(med.id, -1)}
                            className="p-1.5 text-[#5a4638] dark:text-slate-300 hover:bg-[#e5d8c2] dark:hover:bg-[#232c4d] rounded-l-xl"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-[#251b14] dark:text-white tabular-nums">
                            {qtyInCart}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(med.id, 1)}
                            className="p-1.5 text-[#5a4638] dark:text-slate-300 hover:bg-[#e5d8c2] dark:hover:bg-[#232c4d] rounded-r-xl"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddToCart(med, false)}
                          className="px-3 py-1.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#f4ebd9] dark:bg-[#181f36] text-[#251b14] dark:text-slate-200 hover:border-[#26336b] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300" />
                          <span>{orderUi.addToOrderBtn}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onAddToCart(med, true)}
                        className="flex-1 px-3 py-1.5 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{orderUi.orderMedicineBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-view 4: Bag / Wishlist directing to medicines */}
      {activeSubTab === 'wishlist' && (
        <div className="space-y-6" data-testid="wishlist-section">
          <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5 mb-1">
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                <span>Saved Medicine Bag &amp; Wishlist</span>
              </div>
              <h2 className="text-xl font-bold text-[#251b14] dark:text-white">
                Your Saved Medicines ({wishlistIds.length})
              </h2>
              <p className="text-xs text-[#6b5344] dark:text-slate-300 mt-0.5">
                Directly add items from your wishlist to your medicine bag or proceed to checkout.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {totalQuantity > 0 && (
                <button
                  type="button"
                  onClick={onOpenBagModal}
                  className="px-4 py-2.5 bg-[#8a4626] hover:bg-[#72381d] text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Open Bag ({totalQuantity} · ₹{totalAmount})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveSubTab('compare')}
                className="px-5 py-2.5 bg-[#26336b] hover:bg-[#1d2754] text-white rounded-xl text-xs font-bold shadow-xs transition"
              >
                Browse More Medicines →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wishlistIds.length === 0 ? (
              <div className="col-span-full p-8 text-center text-slate-500">
                Your medicine wishlist is empty. Tap the heart icon on any medicine to save it here.
              </div>
            ) : (
              SAMPLE_MEDICINES.filter(m => wishlistIds.includes(m.id)).map(med => {
                const unitPrice = getMedicineUnitPrice(med);
                return (
                  <div key={med.id} className="p-5 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold text-[#26336b] dark:text-indigo-300">
                        <span>{getMedTypeLabel(med.type)}</span>
                        <span className="font-mono text-[#251b14] dark:text-white tabular-nums">₹{unitPrice}</span>
                      </div>
                      <h3 className="font-bold text-base text-[#251b14] dark:text-white mt-1">{med.genericName}</h3>
                      <div className="text-xs text-[#8a4626] dark:text-amber-300 mb-2">{med.strength}</div>
                      <MedicineDosageVisual medicine={med} size="sm" />
                      <p className="text-xs text-[#6b5344] dark:text-slate-400 mt-2">{med.usedFor}</p>
                      <p className="text-xs text-[#5a4638] dark:text-slate-300 mt-1.5">
                        <strong className="text-[#26336b] dark:text-indigo-300">Made up of:</strong>{' '}
                        {getMedicineComposition(med)}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#ebe0cd] dark:border-[#273154] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(med.id)}
                        className="text-xs text-rose-600 hover:underline"
                      >
                        Remove from Wishlist
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToCart(med, true)}
                        className="px-4 py-2 bg-[#26336b] text-white text-xs font-bold rounded-xl shadow-xs"
                      >
                        Add to Bag &amp; Order
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Sub-view 5: Combos & Prescription Upload */}
      {activeSubTab === 'combos' && (
        <div className="space-y-6">
          <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs space-y-4">
            <div>
              <h2 className="text-xl font-bold text-[#251b14] dark:text-white">
                Curated Combo Packs &amp; Doctor Prescription Upload
              </h2>
              <p className="text-xs text-[#6b5344] dark:text-slate-300 mt-0.5">
                Upload your doctor's prescription for pharmacist verification, or select one of our curated health combo bundles.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#f4ebd9] dark:bg-[#181f36] border border-[#dcccb3] dark:border-[#323f6b] space-y-3">
              <div className="flex items-center gap-2.5">
                <Upload className="w-5 h-5 text-[#8a4626] dark:text-amber-300" />
                <h3 className="font-bold text-sm text-[#251b14] dark:text-white">Upload Doctor Prescription (PDF / Image)</h3>
              </div>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPrescriptionUploadedNote(`Successfully uploaded: ${file.name}. Pharmacist verification in progress.`);
                  }
                }}
                className="w-full text-xs text-[#5a4638] dark:text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#26336b] file:text-white hover:file:bg-[#1d2754] cursor-pointer"
              />
              {prescriptionUploadedNote && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{prescriptionUploadedNote}</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CURATED_COMBOS.map(combo => (
              <div key={combo.id} className="p-6 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] bg-[#fffdf9] dark:bg-[#13182b] shadow-xs space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#8a4626] dark:text-amber-300">
                      Curated Bundle
                    </span>
                    <span className="font-extrabold text-sm text-[#26336b] dark:text-indigo-300 tabular-nums">
                      ₹{combo.price}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-[#251b14] dark:text-white">{combo.title}</h3>
                  <p className="text-xs text-[#6b5344] dark:text-slate-300">{combo.desc}</p>
                  <div className="text-[11px] text-slate-500 font-medium">
                    Includes: {combo.items.join(' + ')}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const mockMed: Medicine = {
                      id: combo.id,
                      type: 'Allopathic',
                      genericName: combo.title,
                      brandName: 'AarogyaBharat Bundle',
                      strength: 'Standard Pack',
                      usedFor: combo.desc,
                      precautions: 'Use under medical guidance.',
                      manufacturer: 'AarogyaBharat Pharmacy Udaipur',
                      barcode: '8901030' + Math.floor(1000 + Math.random() * 9000),
                      expiryDate: '2028-12-31',
                      isForChildren: true,
                      isForElderly: true,
                      whenToSeeDoctor: 'Consult doctor if symptoms persist.',
                    };
                    onAddToCart(mockMed, true);
                  }}
                  className="w-full py-2.5 bg-[#26336b] hover:bg-[#1d2754] text-white font-bold rounded-xl text-xs shadow-xs flex items-center justify-center gap-2 transition"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Combo to Bag &amp; Order (₹{combo.price})</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Side-by-Side Medicine Comparison Matrix Modal */}
      {isCompareMatrixOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="medicine-comparison-modal"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-6xl rounded-3xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
            <div className="bg-[#f4ebd9] dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#26336b] text-white flex items-center justify-center shrink-0">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-[#251b14] dark:text-white">
                    Side-by-Side Medicine Comparison ({comparedMedicines.length})
                  </h3>
                  <p className="text-xs text-[#6b5344] dark:text-slate-300">
                    Compare system, composition, uses, child/elderly safety, precautions, and price before ordering.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCompareMatrixOpen(false)}
                aria-label="Close medicine comparison modal"
                className="p-2 rounded-xl text-[#6b5344] hover:text-[#251b14] dark:text-slate-300 dark:hover:text-white hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-x-auto max-h-[75vh]">
              {comparedMedicines.length < 2 ? (
                <div className="p-8 text-center text-xs text-[#6b5344] dark:text-slate-400">
                  Select at least 2 medicines to compare side-by-side.
                </div>
              ) : (
                <table className="w-full min-w-[680px] border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#e2d5c0] dark:border-[#273154]">
                      <th className="w-40 p-3 text-left font-bold text-[#8a4626] dark:text-amber-300 align-top">
                        Attribute
                      </th>
                      {comparedMedicines.map(med => {
                        const unitPrice = getMedicineUnitPrice(med);
                        const isBestPrice = lowestPriceMedId === med.id;
                        return (
                          <th
                            key={med.id}
                            className="p-3 text-left align-top bg-[#fffdf9] dark:bg-[#181f36] border-l border-[#ebe0cd] dark:border-[#273154]"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="px-2 py-0.5 rounded bg-[#edf0fb] dark:bg-[#232c4d] text-[#26336b] dark:text-indigo-200 text-[10px] font-bold uppercase">
                                {med.type}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleCompareMedicine(med)}
                                className="text-[11px] text-rose-600 hover:underline font-medium"
                              >
                                Remove
                              </button>
                            </div>
                            <div className="font-extrabold text-sm text-[#251b14] dark:text-white">
                              {med.genericName}
                            </div>
                            <div className="text-[11px] font-medium text-[#8a4626] dark:text-amber-300 mb-2">
                              {med.strength} · {med.brandName}
                            </div>
                            <MedicineDosageVisual medicine={med} size="sm" />
                            <div className="mt-2 flex items-center gap-2">
                              <span className="font-mono font-extrabold text-base text-[#26336b] dark:text-indigo-300">
                                ₹{unitPrice}
                              </span>
                              {isBestPrice && (
                                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200 text-[10px] font-bold">
                                  Lowest Price
                                </span>
                              )}
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ebe0cd] dark:divide-[#273154]">
                    <tr>
                      <td className="p-3 font-bold text-[#5a4638] dark:text-slate-300 align-top">
                        What it is used for
                      </td>
                      {comparedMedicines.map(med => (
                        <td key={med.id} className="p-3 align-top text-[#251b14] dark:text-slate-200 border-l border-[#ebe0cd] dark:border-[#273154]">
                          {med.usedFor}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-[#f4ebd9]/40 dark:bg-[#181f36]/50">
                      <td className="p-3 font-bold text-[#26336b] dark:text-indigo-300 align-top">
                        What it is made up of
                      </td>
                      {comparedMedicines.map(med => (
                        <td key={med.id} className="p-3 align-top text-[#251b14] dark:text-slate-200 border-l border-[#ebe0cd] dark:border-[#273154]">
                          {getMedicineComposition(med)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#5a4638] dark:text-slate-300 align-top">
                        Precautions
                      </td>
                      {comparedMedicines.map(med => (
                        <td key={med.id} className="p-3 align-top text-[#5a4638] dark:text-slate-300 border-l border-[#ebe0cd] dark:border-[#273154]">
                          {med.precautions}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-[#f4ebd9]/40 dark:bg-[#181f36]/50">
                      <td className="p-3 font-bold text-[#5a4638] dark:text-slate-300 align-top">
                        Child &amp; Senior Safety
                      </td>
                      {comparedMedicines.map(med => (
                        <td key={med.id} className="p-3 align-top border-l border-[#ebe0cd] dark:border-[#273154] space-y-1">
                          <div className="flex items-center gap-1.5">
                            {med.isForChildren ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            )}
                            <span>
                              Children: <strong>{med.isForChildren ? 'Weight-dosed / Suitable' : 'Adult / Doctor Only'}</strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {med.isForElderly ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            )}
                            <span>
                              Elderly: <strong>{med.isForElderly ? 'Suitable with guidance' : 'Caution advised'}</strong>
                            </span>
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#5a4638] dark:text-slate-300 align-top">
                        When to see a doctor
                      </td>
                      {comparedMedicines.map(med => (
                        <td key={med.id} className="p-3 align-top text-[#5a4638] dark:text-slate-300 border-l border-[#ebe0cd] dark:border-[#273154]">
                          {med.whenToSeeDoctor}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-[#f4ebd9]/40 dark:bg-[#181f36]/50">
                      <td className="p-3 font-bold text-[#5a4638] dark:text-slate-300 align-top">
                        Expiry &amp; Manufacturer
                      </td>
                      {comparedMedicines.map(med => (
                        <td key={med.id} className="p-3 align-top border-l border-[#ebe0cd] dark:border-[#273154]">
                          <div className="font-mono font-bold text-[#8a4626] dark:text-amber-300">
                            Exp: {med.expiryDate}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{med.manufacturer}</div>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#5a4638] dark:text-slate-300 align-top">
                        Order / Bag
                      </td>
                      {comparedMedicines.map(med => (
                        <td key={med.id} className="p-3 align-top border-l border-[#ebe0cd] dark:border-[#273154]">
                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setIsCompareMatrixOpen(false);
                                onAddToCart(med, true);
                              }}
                              className="w-full py-2 px-3 rounded-xl bg-[#26336b] hover:bg-[#1d2754] text-white font-bold text-xs flex items-center justify-center gap-1.5"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Order (₹{getMedicineUnitPrice(med)})</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInspectInScanner(med.barcode)}
                              className="w-full py-1.5 px-3 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] text-[#26336b] dark:text-indigo-200 font-semibold text-[11px]"
                            >
                              Inspect Barcode &amp; Expiry
                            </button>
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              )}
            </div>

            <div className="px-6 py-3.5 bg-[#f4ebd9]/60 dark:bg-[#181f36] border-t border-[#e2d5c0] dark:border-[#273154] flex flex-wrap justify-between items-center gap-2 text-xs">
              <span className="text-[#6b5344] dark:text-slate-400">
                Tip: Always verify allergies and pregnancy/child status in your Intake Profile before taking any medicine.
              </span>
              <button
                type="button"
                onClick={() => setIsCompareMatrixOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#26336b] text-white font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
