import React, { useState, useRef, useEffect } from 'react';
import { Medicine, SAMPLE_MEDICINES } from '../data/sampleData';
import { calculateExpiryStatus, ExpiryStatusResult } from '../utils/healthLogic';
import { Translations } from '../utils/translations';
import { getSectionText } from '../utils/uiSectionTranslations';
import { getMedicineUnitPrice, getOrderUiText } from '../utils/medicineOrderUtils';
import { getMedicineComposition } from '../utils/medicineComposition';
import { MedicineDosageVisual } from './MedicineDosageVisual';
import {
  Camera,
  Search,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Upload,
  Info,
  Sparkles,
  QrCode,
  Pill,
  ShieldCheck,
  Stethoscope,
  History,
  ShoppingBag,
  Plus,
  FlaskConical,
  Scale,
} from 'lucide-react';

interface MedicineScannerProps {
  t?: Translations;
  currentLanguage?: string;
  initialBarcode?: string;
  onAddToCart?: (medicine: Medicine) => void;
  onOrderNow?: (medicine: Medicine) => void;
  getCartQuantity?: (medicineId: string) => number;
  onOpenOrderModal?: () => void;
  isCompared?: (medicineId: string) => boolean;
  onToggleCompare?: (medicine: Medicine) => void;
}

const SCAN_HISTORY_KEY = 'aarogya_scan_history';

export const MedicineScanner: React.FC<MedicineScannerProps> = ({
  t,
  currentLanguage = 'en',
  initialBarcode,
  onAddToCart,
  onOrderNow,
  getCartQuantity,
  onOpenOrderModal,
  isCompared,
  onToggleCompare,
}) => {
  const orderUi = getOrderUiText(currentLanguage);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(() => {
    if (initialBarcode) {
      return SAMPLE_MEDICINES.find(m => m.barcode === initialBarcode) || SAMPLE_MEDICINES[0];
    }
    return SAMPLE_MEDICINES[0];
  });
  const [barcodeInput, setBarcodeInput] = useState<string>('');
  const [catalogTypeFilter, setCatalogTypeFilter] = useState<'all' | 'Allopathic' | 'Ayurvedic' | 'Homeopathic'>('all');
  const [showAllChips, setShowAllChips] = useState<boolean>(false);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scannerNotice, setScannerNotice] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(SCAN_HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Missing Expiry Flow State
  const [showPhotoModal, setShowPhotoModal] = useState<boolean>(false);
  const [packPhotoUrl, setPackPhotoUrl] = useState<string | null>(null);
  const [customExpiryDate, setCustomExpiryDate] = useState<string>('');
  const [customCalculatedStatus, setCustomCalculatedStatus] = useState<ExpiryStatusResult | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanLoopRef = useRef<number | null>(null);
  const st = getSectionText(currentLanguage);

  useEffect(() => {
    if (initialBarcode) {
      const found = SAMPLE_MEDICINES.find(m => m.barcode === initialBarcode);
      if (found) {
        setSelectedMedicine(found);
        setCustomCalculatedStatus(null);
        setScannerNotice(`${found.genericName} (${found.strength})`);
      }
    }
  }, [initialBarcode]);

  const recordHistory = (medId: string) => {
    setScanHistory(prev => {
      const next = [medId, ...prev.filter(id => id !== medId)].slice(0, 6);
      try {
        localStorage.setItem(SCAN_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  const filteredCatalog = SAMPLE_MEDICINES.filter(med => {
    if (catalogTypeFilter !== 'all' && med.type !== catalogTypeFilter) return false;
    const q = barcodeInput.trim().toLowerCase();
    if (!q) return true;
    return (
      med.barcode.includes(q) ||
      med.genericName.toLowerCase().includes(q) ||
      (med.brandName && med.brandName.toLowerCase().includes(q)) ||
      med.usedFor.toLowerCase().includes(q)
    );
  });

  const stopCamera = () => {
    if (scanLoopRef.current) {
      window.clearInterval(scanLoopRef.current);
      scanLoopRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(tr => tr.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const lookupBarcode = (barcode: string) => {
    const found = SAMPLE_MEDICINES.find(m => m.barcode === barcode.trim());
    if (found) {
      setSelectedMedicine(found);
      setScannerNotice(`${found.genericName} (${found.strength})`);
      setCustomExpiryDate('');
      setPackPhotoUrl(null);
      setCustomCalculatedStatus(null);
      recordHistory(found.id);
      stopCamera();
    } else {
      setSelectedMedicine(null);
      setScannerNotice(`#${barcode}`);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    setScannerNotice(t ? t.scanSubtitle : st.emptyScannerHint);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access not supported in this browser environment.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // Live BarcodeDetector polling when supported by the browser
      const DetectorAPI = (window as unknown as { BarcodeDetector?: any }).BarcodeDetector;
      if (DetectorAPI && videoRef.current) {
        const detector = new DetectorAPI({ formats: ['ean_13', 'ean_8', 'code_128', 'qr_code'] });
        scanLoopRef.current = window.setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes && codes.length > 0 && codes[0].rawValue) {
              lookupBarcode(codes[0].rawValue);
            }
          } catch {
            // keep polling silently
          }
        }, 450);
      }
    } catch (err: unknown) {
      console.warn('Camera error or permission denied:', err);
      setCameraError(t ? t.scanSubtitle : st.emptyScannerHint);
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = barcodeInput.trim();
    if (!raw) return;
    const byBarcode = SAMPLE_MEDICINES.find(m => m.barcode === raw);
    if (byBarcode) {
      lookupBarcode(raw);
      return;
    }
    const q = raw.toLowerCase();
    const match = SAMPLE_MEDICINES.find(
      m =>
        m.genericName.toLowerCase().includes(q) ||
        (m.brandName && m.brandName.toLowerCase().includes(q)) ||
        m.usedFor.toLowerCase().includes(q)
    );
    if (match) {
      setSelectedMedicine(match);
      setScannerNotice(`${match.genericName} (${match.strength})`);
      setCustomCalculatedStatus(null);
      recordHistory(match.id);
    } else {
      setSelectedMedicine(null);
      setScannerNotice(raw);
    }
  };

  const expiryStatus = selectedMedicine
    ? calculateExpiryStatus(selectedMedicine.expiryDate, '2026-11-11')
    : null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPackPhotoUrl(url);
    }
  };

  const handleApplyCustomExpiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (customExpiryDate) {
      const result = calculateExpiryStatus(customExpiryDate, '2026-11-11');
      setCustomCalculatedStatus(result);
      setShowPhotoModal(false);
    }
  };

  const recentScannedMeds = scanHistory
    .map(id => SAMPLE_MEDICINES.find(m => m.id === id))
    .filter((m): m is Medicine => Boolean(m));

  return (
    <div className="space-y-6">
      {/* Scanner Control Deck */}
      <div className="bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-[#26336b] dark:text-indigo-200 text-xs font-bold uppercase tracking-wider mb-1">
              <QrCode className="w-3.5 h-3.5" />
              {st.expirySafetyBadge}
            </div>
            <h2 className="text-xl font-bold text-[#251b14] dark:text-white">
              {t ? t.scanTitle : 'Scan Medicine Barcode'}
            </h2>
            <p className="text-xs text-[#6b5344] dark:text-slate-400">
              {t ? t.scanSubtitle : 'Point your phone camera at the barcode or test with our sample Indian medicines below.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!isCameraActive ? (
              <button
                type="button"
                onClick={startCamera}
                className="px-4 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center gap-2 active:scale-95"
              >
                <Camera className="w-4 h-4" />
                <span>{t ? t.openCamera : 'Open Barcode Camera'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center gap-2"
              >
                <span>{t ? t.closeCamera : 'Close Camera'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Camera Viewport */}
        {isCameraActive && (
          <div className="mt-5 p-4 bg-slate-900 rounded-2xl text-center relative overflow-hidden">
            {cameraError ? (
              <div className="p-6 text-amber-300 text-xs max-w-md mx-auto space-y-2">
                <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
                <p className="font-semibold">{cameraError}</p>
              </div>
            ) : (
              <div className="relative max-w-sm mx-auto aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center border-2 border-indigo-400/60">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <div className="absolute inset-0 border-2 border-dashed border-sky-400/80 m-6 rounded-lg pointer-events-none flex items-center justify-center">
                  <div className="w-full h-0.5 bg-rose-500/85 shadow-sm" />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Recent Scans Strip */}
        {recentScannedMeds.length > 0 && (
          <div className="mt-4 pt-3 border-t border-[#ebe0cd] dark:border-[#273154] flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-bold text-[#8a4626] dark:text-amber-300 inline-flex items-center gap-1">
              <History className="w-3.5 h-3.5" /> Recent Scans:
            </span>
            {recentScannedMeds.map(med => (
              <button
                key={`recent-${med.id}`}
                type="button"
                onClick={() => lookupBarcode(med.barcode)}
                className="px-2.5 py-1 rounded-lg bg-[#f4ebd9] dark:bg-[#181f36] text-[#251b14] dark:text-slate-200 border border-[#e2d5c0] dark:border-[#323f6b] hover:border-[#26336b] font-semibold"
              >
                {med.genericName}
              </button>
            ))}
          </div>
        )}

        {/* Sample Barcode Selector Chips across All 50+ Medicines */}
        <div className="mt-5 pt-4 border-t border-[#ebe0cd] dark:border-[#273154] space-y-2.5">
          <div className="text-xs font-semibold text-[#5a4638] dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300" />
              {t ? t.sampleBarcodes : st.sampleBarcodesQuick}
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'Allopathic', 'Ayurvedic', 'Homeopathic'] as const).map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatalogTypeFilter(cat)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border transition ${
                    catalogTypeFilter === cat
                      ? 'bg-[#26336b] text-white border-[#26336b]'
                      : 'bg-[#f7f1e6] dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#5a4638] dark:text-slate-300 hover:border-[#26336b]'
                  }`}
                >
                  {cat === 'all' ? 'All' : cat}
                </button>
              ))}
              <button
                type="button"
                data-testid="toggle-all-medicines-btn"
                onClick={() => setShowAllChips(s => !s)}
                className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 hover:bg-sky-100"
              >
                {showAllChips ? 'Show Compact' : 'View All'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1">
            {(showAllChips || barcodeInput.trim() ? filteredCatalog : filteredCatalog.slice(0, 12)).map(med => {
              const status = calculateExpiryStatus(med.expiryDate, '2026-11-11');
              const isSelected = selectedMedicine?.id === med.id;
              return (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => lookupBarcode(med.barcode)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border text-left transition flex items-center gap-2 ${
                    isSelected
                      ? 'bg-[#edf0fb] border-[#26336b] text-[#26336b] dark:bg-[#20294a] dark:border-indigo-400 dark:text-indigo-200 font-bold shadow-xs'
                      : 'bg-[#f4ebd9]/70 dark:bg-[#181f36] border-[#e2d5c0] dark:border-[#273154] text-[#5a4638] dark:text-slate-300 hover:border-[#26336b]'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      status.status === 'expired'
                        ? 'bg-rose-500'
                        : status.status === 'expiring-soon'
                        ? 'bg-amber-500'
                        : 'bg-sky-500'
                    }`}
                  />
                  <span>
                    {med.genericName} ({med.strength.split(' ')[0]})
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">#{med.barcode.slice(-4)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Manual Barcode / Name Input Form */}
        <form onSubmit={handleManualSearch} className="mt-4 pt-3 border-t border-[#ebe0cd] dark:border-[#273154] flex flex-col sm:flex-row gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder={t ? t.searchMedPlaceholder : 'Or type barcode or medicine name...'}
              value={barcodeInput}
              onChange={e => setBarcodeInput(e.target.value)}
              className="w-full pl-3 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-[#26336b] dark:bg-[#314185] hover:bg-[#1d2754] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{st.searchCatalogBtn}</span>
          </button>
        </form>

        {scannerNotice && (
          <div className="mt-3 p-2.5 rounded-xl bg-[#f4ebd9] dark:bg-[#181f36] text-xs text-[#251b14] dark:text-slate-300 flex items-center justify-between">
            <span>{scannerNotice}</span>
            <button type="button" onClick={() => setScannerNotice(null)} className="text-slate-400 hover:text-slate-600">
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Scanned Medicine Information Card */}
      {selectedMedicine ? (
        <div className="bg-[#fffdf9] dark:bg-[#13182b]/95 rounded-2xl border border-[#e2d5c0] dark:border-[#273154] p-6 sm:p-7 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#ebe0cd] dark:border-[#273154] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#f4ebd9] dark:bg-[#1e2645] text-[#8a4626] dark:text-amber-300 uppercase tracking-wide">
                  {selectedMedicine.type} · {st.medicineTagSuffix}
                </span>
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {st.barcodePrefix} {selectedMedicine.barcode}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#251b14] dark:text-white mt-1">
                {selectedMedicine.genericName}
              </h3>
              <div className="text-sm font-semibold text-[#26336b] dark:text-indigo-300 mt-0.5">
                {selectedMedicine.strength} · {selectedMedicine.brandName}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {st.manufacturerPrefix} {selectedMedicine.manufacturer}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start">
              <span className="text-sm font-extrabold text-[#26336b] dark:text-indigo-200 tabular-nums mr-1">
                ₹{getMedicineUnitPrice(selectedMedicine)}
              </span>

              {onAddToCart && (
                <button
                  type="button"
                  data-testid="scanner-add-to-order-btn"
                  onClick={() => onAddToCart(selectedMedicine)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f4ebd9] hover:bg-[#e8dac2] dark:bg-[#1e2645] dark:hover:bg-[#273154] text-[#251b14] dark:text-slate-200 text-xs font-semibold rounded-xl border border-[#dcccb3] dark:border-[#323f6b] transition whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 text-[#8a4626] dark:text-amber-300" />
                  <span>
                    {getCartQuantity && getCartQuantity(selectedMedicine.id) > 0
                      ? `${orderUi.inOrderLabel} (${getCartQuantity(selectedMedicine.id)})`
                      : orderUi.addToOrderBtn}
                  </span>
                </button>
              )}

              {onOrderNow && (
                <button
                  type="button"
                  data-testid="scanner-order-now-btn"
                  onClick={() =>
                    getCartQuantity && getCartQuantity(selectedMedicine.id) > 0 && onOpenOrderModal
                      ? onOpenOrderModal()
                      : onOrderNow(selectedMedicine)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#26336b] hover:bg-[#1d2754] text-white text-xs font-semibold rounded-xl shadow-xs transition whitespace-nowrap shrink-0"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{orderUi.orderMedicineBtn}</span>
                </button>
              )}

              {onToggleCompare && (
                <button
                  type="button"
                  data-testid="scanner-compare-btn"
                  onClick={() => onToggleCompare(selectedMedicine)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition whitespace-nowrap shrink-0 ${
                    isCompared?.(selectedMedicine.id)
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-700 dark:text-emerald-200'
                      : 'bg-[#f4ebd9] hover:bg-[#e8dac2] dark:bg-[#1e2645] dark:hover:bg-[#273154] text-[#251b14] dark:text-slate-200 border-[#dcccb3] dark:border-[#323f6b]'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5 text-[#26336b] dark:text-indigo-300" />
                  <span>{isCompared?.(selectedMedicine.id) ? 'Comparing ✓' : 'Compare'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowPhotoModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f4ebd9] hover:bg-[#e8dac2] dark:bg-[#1e2645] dark:hover:bg-[#273154] text-[#251b14] dark:text-slate-200 text-xs font-medium rounded-xl transition whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5 text-[#26336b] dark:text-indigo-300" />
                <span>{st.snapPackPhotoBtn}</span>
              </button>
            </div>
          </div>

          {customCalculatedStatus ? (
            <div
              className={`p-4 rounded-2xl border ${customCalculatedStatus.borderColor} ${customCalculatedStatus.badgeBg} flex items-start gap-3`}
            >
              {customCalculatedStatus.status === 'expired' ? (
                <XCircle className="w-5 h-5 shrink-0 text-rose-600" />
              ) : customCalculatedStatus.status === 'expiring-soon' ? (
                <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
              ) : (
                <CheckCircle className="w-5 h-5 shrink-0 text-sky-600 dark:text-sky-400" />
              )}
              <div className="text-xs sm:text-sm">
                <div className="font-bold flex items-center gap-2">
                  <span>{st.photoVerifiedPrefix} {customCalculatedStatus.label}</span>
                  {packPhotoUrl && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/10 font-normal">
                      ✓
                    </span>
                  )}
                </div>
                <div className="mt-1 font-medium">{customCalculatedStatus.warningText}</div>
              </div>
            </div>
          ) : expiryStatus ? (
            <div
              className={`p-4 rounded-2xl border ${expiryStatus.borderColor} ${expiryStatus.badgeBg} flex items-start gap-3`}
            >
              {expiryStatus.status === 'expired' ? (
                <XCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
              ) : expiryStatus.status === 'expiring-soon' ? (
                <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
              ) : (
                <CheckCircle className="w-5 h-5 shrink-0 text-sky-600 dark:text-sky-400 mt-0.5" />
              )}
              <div className="text-xs sm:text-sm">
                <div className="font-extrabold flex items-center gap-2">
                  <span>{st.expiryStatusPrefix} {expiryStatus.label}</span>
                  <span className="text-xs font-mono font-normal opacity-80 tabular-nums">
                    ({selectedMedicine.expiryDate})
                  </span>
                </div>
                <div className="mt-1 font-medium leading-relaxed">{expiryStatus.warningText}</div>
              </div>
            </div>
          ) : null}

          {/* 100%-Accurate Verified Dosage Form Visual */}
          <MedicineDosageVisual medicine={selectedMedicine} size="md" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#f7f1e6]/60 dark:bg-[#181f36]/60 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#251b14] dark:text-slate-200 uppercase tracking-wide">
                <Pill className="w-4 h-4 text-[#26336b] dark:text-indigo-300" />
                <span>{t ? t.whatUsedFor : '1. What it is used for'}</span>
              </div>
              <p className="text-xs text-[#5a4638] dark:text-slate-300 leading-relaxed">
                {selectedMedicine.usedFor}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-[#bcc6ef] dark:border-[#323f6b] bg-[#edf0fb]/60 dark:bg-[#18203c] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#26336b] dark:text-indigo-200 uppercase tracking-wide">
                <FlaskConical className="w-4 h-4 text-[#8a4626] dark:text-amber-300" />
                <span>What it is made up of</span>
              </div>
              <p className="text-xs text-[#251b14] dark:text-slate-200 leading-relaxed">
                {getMedicineComposition(selectedMedicine)}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#f7f1e6]/60 dark:bg-[#181f36]/60 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#251b14] dark:text-slate-200 uppercase tracking-wide">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>{t ? t.precautions : '3. Common Precautions'}</span>
              </div>
              <p className="text-xs text-[#5a4638] dark:text-slate-300 leading-relaxed">
                {selectedMedicine.precautions}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-[#e2d5c0] dark:border-[#273154] bg-[#f7f1e6]/60 dark:bg-[#181f36]/60 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#251b14] dark:text-slate-200 uppercase tracking-wide">
                <Stethoscope className="w-4 h-4 text-rose-600" />
                <span>{t ? t.whenDoctor : '4. When to see a doctor'}</span>
              </div>
              <p className="text-xs text-[#5a4638] dark:text-slate-300 leading-relaxed">
                {selectedMedicine.whenToSeeDoctor}
              </p>
            </div>
          </div>

          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>{st.sampleTextTitle}</strong> {st.sampleTextBody}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-[#fffdf9] dark:bg-[#13182b] rounded-2xl border border-[#e2d5c0] dark:border-[#273154] text-sm text-slate-500">
          {st.emptyScannerHint}
        </div>
      )}

      {/* Missing Expiry Photo Modal */}
      {showPhotoModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#fbf8f3] dark:bg-[#13182b] w-full max-w-md rounded-2xl shadow-2xl border border-[#e2d5c0] dark:border-[#273154] overflow-hidden my-6">
            <div className="bg-[#f4ebd9] dark:bg-[#181f36] px-6 py-4 border-b border-[#e2d5c0] dark:border-[#273154] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-[#251b14] dark:text-white">
                  {st.photoModalTitle}
                </h3>
                <p className="text-xs text-[#6b5344] dark:text-slate-400">{st.photoModalSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPhotoModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-[#e5d8c2] dark:hover:bg-[#232c4d]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApplyCustomExpiry} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#5a4638] dark:text-slate-300 mb-1">
                  {st.photoStep1Label}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="w-full text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-[#26336b] hover:file:bg-indigo-100"
                />
                {packPhotoUrl && (
                  <div className="mt-2 relative rounded-xl overflow-hidden border border-slate-200 max-h-36">
                    <img src={packPhotoUrl} alt="Medicine Pack" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-[#5a4638] dark:text-slate-300 mb-1">
                  {st.photoStep2Label} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={customExpiryDate}
                  onChange={e => setCustomExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPhotoModal(false)}
                  className="px-4 py-2 border border-[#dcccb3] dark:border-[#323f6b] text-[#5a4638] dark:text-slate-300 rounded-xl font-medium"
                >
                  {st.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#26336b] hover:bg-[#1d2754] text-white font-semibold rounded-xl shadow-xs"
                >
                  {st.calculateStatusBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
