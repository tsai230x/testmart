import React, { useState } from 'react';
import { Check, Copy, ExternalLink, MapPin, Navigation, Phone, X } from 'lucide-react';
import type { StoreLocation } from '../types';

interface StoreActionModalProps {
  action: { type: 'navigate' | 'call'; store: StoreLocation } | null;
  onClose: () => void;
}

export const StoreActionModal: React.FC<StoreActionModalProps> = ({ action, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!action) return null;

  const { type, store } = action;
  const copyValue = type === 'navigate' ? store.address : store.phone;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `美廉社 ${store.name} ${store.address}`,
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={type === 'navigate' ? `導航至 ${store.name}` : `撥打 ${store.name} 電話`}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto -mt-2 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#FDF2F6] text-[#D81B60] flex items-center justify-center shrink-0">
              {type === 'navigate' ? (
                <Navigation className="h-5 w-5" />
              ) : (
                <Phone className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {type === 'navigate' ? `前往 ${store.name}` : `聯絡 ${store.name}`}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {store.isOpen ? `營業中 · ${store.hours}` : `目前休息中 · 營業時間 ${store.hours}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="min-h-[44px] min-w-[44px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
          {type === 'navigate' ? (
            <>
              <div className="flex items-start gap-2 text-sm text-slate-800 font-medium">
                <MapPin className="h-4 w-4 text-[#D81B60] shrink-0 mt-0.5" />
                <span>{store.address}</span>
              </div>
              <div className="text-xs text-slate-500 pl-6 tabular-nums">
                距離約 {store.distanceLabel} · 步行約 {store.walkMinutes} 分鐘
              </div>
            </>
          ) : (
            <div className="text-center py-2">
              <div className="text-xs text-slate-500">門市服務專線（可詢問商品庫存）</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tracking-wider tabular-nums">
                {store.phone}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[46px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#15803D]" />
                已複製
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-slate-500" />
                {type === 'navigate' ? '複製地址' : '複製電話'}
              </>
            )}
          </button>

          {type === 'navigate' ? (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] rounded-xl bg-[#D81B60] hover:bg-[#B5154E] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              開啟地圖
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : (
            <a
              href={`tel:${store.phone.replace(/-/g, '')}`}
              className="min-h-[46px] rounded-xl bg-[#D81B60] hover:bg-[#B5154E] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Phone className="h-4 w-4" />
              立即撥號
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
