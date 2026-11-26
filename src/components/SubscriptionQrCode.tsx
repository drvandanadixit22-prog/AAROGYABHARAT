import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, Download, QrCode } from 'lucide-react';

interface SubscriptionQrCodeProps {
  payload: string;
  label: string;
  caption?: string;
  copyBtnLabel?: string;
  copiedLabel?: string;
  downloadBtnLabel?: string;
  downloadFileName?: string;
  size?: number;
}

export const SubscriptionQrCode: React.FC<SubscriptionQrCodeProps> = ({
  payload,
  label,
  caption,
  copyBtnLabel = 'Copy QR Link',
  copiedLabel = 'Copied',
  downloadBtnLabel = 'Download QR',
  downloadFileName = 'aarogya-subscription-qr.png',
  size = 180,
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(payload, {
      width: size * 2,
      margin: 2,
      color: {
        dark: '#172045',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then(url => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [payload, size]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="p-3 bg-white rounded-2xl border border-[#dcccb3] dark:border-[#323f6b] shadow-xs flex items-center justify-center"
        style={{ width: size + 24, height: size + 24 }}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={label}
            width={size}
            height={size}
            data-testid="subscription-qr-image"
            className="w-full h-full object-contain rounded-lg"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-400 text-xs gap-1">
            <QrCode className="w-8 h-8" />
            <span>Generating QR</span>
          </div>
        )}
      </div>

      {caption && (
        <div className="text-[11px] font-mono text-[#5a4638] dark:text-slate-300 text-center break-all max-w-xs">
          {caption}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="px-3 py-1.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-slate-200 hover:border-[#26336b] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-sky-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? copiedLabel : copyBtnLabel}</span>
        </button>

        {dataUrl && (
          <a
            href={dataUrl}
            download={downloadFileName}
            className="px-3 py-1.5 rounded-xl border border-[#dcccb3] dark:border-[#323f6b] bg-[#fffdf9] dark:bg-[#181f36] text-[#251b14] dark:text-slate-200 hover:border-[#26336b] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{downloadBtnLabel}</span>
          </a>
        )}
      </div>
    </div>
  );
};
