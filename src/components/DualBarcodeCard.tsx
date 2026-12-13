import React, { useState } from 'react';
import { Check, Pencil, Plus, Sun, Trash2, X } from 'lucide-react';
import { formatPhoneDisplay } from '../data/mockData';
import type { MemberProfile } from '../types';
import { BarcodeSvg } from './BarcodeSvg';

interface DualBarcodeCardProps {
  member: MemberProfile;
  onUpdateMember: (next: Partial<MemberProfile>) => void;
  highBrightness: boolean;
  onToggleBrightness: () => void;
  compact?: boolean;
}

export const DualBarcodeCard: React.FC<DualBarcodeCardProps> = ({
  member,
  onUpdateMember,
  highBrightness,
  onToggleBrightness,
  compact = false,
}) => {
  const [editingField, setEditingField] = useState<'carrier' | 'phone' | null>(null);
  const [draftCarrier, setDraftCarrier] = useState(member.carrierCode || '/');
  const [draftPhone, setDraftPhone] = useState(member.phone);
  const [errorMsg, setErrorMsg] = useState('');

  const openCarrierEditor = () => {
    setDraftCarrier(member.carrierCode || '/');
    setErrorMsg('');
    setEditingField('carrier');
  };

  const openPhoneEditor = () => {
    setDraftPhone(member.phone);
    setErrorMsg('');
    setEditingField('phone');
  };

  const handleSaveCarrier = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = draftCarrier.trim().toUpperCase();
    const withSlash = normalized.startsWith('/') ? normalized : `/${normalized}`;
    if (!/^\/[0-9A-Z.+-]{7}$/.test(withSlash)) {
      setErrorMsg('請輸入正確格式：斜線加上 7 碼英數字（例如 /AB12345）');
      return;
    }
    onUpdateMember({ carrierCode: withSlash });
    setEditingField(null);
    setErrorMsg('');
  };

  const handleSavePhone = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = draftPhone.replace(/\D/g, '');
    if (!/^09\d{8}$/.test(digits)) {
      setErrorMsg('請輸入 10 碼台灣手機號碼（例如 0912345678）');
      return;
    }
    onUpdateMember({ phone: digits });
    setEditingField(null);
    setErrorMsg('');
  };

  return (
    <section
      aria-label="結帳雙條碼"
      className={`rounded-2xl border transition-shadow duration-200 ${
        highBrightness
          ? 'bg-white border-slate-300 shadow-[0_12px_36px_rgba(15,23,42,0.12)]'
          : 'bg-white border-slate-200/90 shadow-xs'
      } ${compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'}`}
    >
      {/* Top Row: Title + Points + Brightness toggle */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            櫃檯快速結帳
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            會員累點與發票載具分開留白，掃描不誤刷
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xs text-slate-500">目前會員點數</div>
          <div className="text-lg font-bold text-[#D81B60] tabular-nums">
            {member.points.toLocaleString()} 點
          </div>
        </div>
      </div>

      {/* Block 1: Member Barcode */}
      <div className="pt-5 pb-6">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <span className="text-sm font-semibold text-slate-800">會員條碼</span>
            <span className="font-mono text-base font-bold text-slate-900 tracking-wide tabular-nums">
              {formatPhoneDisplay(member.phone)}
            </span>
          </div>
          <button
            type="button"
            onClick={openPhoneEditor}
            className="min-h-[40px] px-2.5 inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#D81B60] rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
            修改號碼
          </button>
        </div>

        {editingField === 'phone' ? (
          <form onSubmit={handleSavePhone} className="rounded-xl bg-slate-50 p-3.5 space-y-3 border border-slate-200">
            <label className="block text-xs font-medium text-slate-700" htmlFor="member-phone-input">
              輸入會員手機號碼（結帳無法掃碼時可直接報號碼）
            </label>
            <div className="flex gap-2">
              <input
                id="member-phone-input"
                type="tel"
                inputMode="numeric"
                value={draftPhone}
                onChange={(e) => setDraftPhone(e.target.value)}
                placeholder="0912345678"
                className="flex-1 min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-mono text-slate-900 focus:border-[#D81B60] focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-[#D81B60] text-white text-sm font-semibold hover:bg-[#B5154E] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                儲存
              </button>
              <button
                type="button"
                onClick={() => setEditingField(null)}
                aria-label="取消編輯手機號碼"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {errorMsg && <p className="text-xs font-medium text-[#C2410C]">{errorMsg}</p>}
          </form>
        ) : (
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5">
            <BarcodeSvg
              value={member.phone}
              height={compact ? 64 : 74}
              label={`會員條碼 ${formatPhoneDisplay(member.phone)}`}
            />
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span>遇螢幕反光可直接口報手機號碼</span>
              <span className="font-mono font-semibold text-slate-700 tabular-nums">
                {member.phone}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Generous anti-misscan divider */}
      <div className="relative py-1 flex items-center justify-center">
        <div className="w-full border-t border-dashed border-slate-200" />
        <span className="bg-white px-3 text-[11px] font-medium text-slate-400 whitespace-nowrap shrink-0">
          防誤掃安全間距
        </span>
        <div className="w-full border-t border-dashed border-slate-200" />
      </div>

      {/* Block 2: e-Invoice Mobile Carrier Barcode */}
      <div className="pt-5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <span className="text-sm font-semibold text-slate-800">發票載具</span>
            {member.carrierCode && (
              <span className="font-mono text-base font-bold text-slate-900 tracking-wide">
                {member.carrierCode}
              </span>
            )}
          </div>
          {member.carrierCode && editingField !== 'carrier' && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={openCarrierEditor}
                className="min-h-[40px] px-2.5 inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#D81B60] rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                變更
              </button>
              <button
                type="button"
                onClick={() => onUpdateMember({ carrierCode: '' })}
                aria-label="解除發票載具綁定"
                title="測試未設定載具狀態"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-50 transition-colors shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {editingField === 'carrier' ? (
          <form onSubmit={handleSaveCarrier} className="rounded-xl bg-slate-50 p-3.5 space-y-3 border border-slate-200">
            <label className="block text-xs font-medium text-slate-700" htmlFor="carrier-code-input">
              財政部手機條碼（斜線開頭共 8 碼）
            </label>
            <div className="flex gap-2">
              <input
                id="carrier-code-input"
                type="text"
                maxLength={8}
                value={draftCarrier}
                onChange={(e) => setDraftCarrier(e.target.value.toUpperCase())}
                placeholder="/AB12345"
                className="flex-1 min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-mono uppercase text-slate-900 focus:border-[#D81B60] focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-[#D81B60] text-white text-sm font-semibold hover:bg-[#B5154E] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                綁定
              </button>
              <button
                type="button"
                onClick={() => setEditingField(null)}
                aria-label="取消編輯載具"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {errorMsg && <p className="text-xs font-medium text-[#C2410C]">{errorMsg}</p>}
          </form>
        ) : member.carrierCode ? (
          <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5">
            <BarcodeSvg
              value={member.carrierCode}
              height={compact ? 64 : 74}
              label={`發票載具條碼 ${member.carrierCode}`}
            />
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span>財政部電子發票手機條碼</span>
              <span className="font-mono font-semibold text-slate-700">
                {member.carrierCode}
              </span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={openCarrierEditor}
            className="w-full min-h-[76px] rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 hover:bg-[#FDF2F6] hover:border-[#D81B60]/50 transition-colors flex flex-col items-center justify-center gap-1 text-slate-700 hover:text-[#D81B60] px-4 py-4 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
              <Plus className="h-4 w-4" />
              設定我的手機條碼
            </span>
            <span className="text-xs text-slate-500">
              一次綁定，結帳同步存發票免印紙本
            </span>
          </button>
        )}
      </div>

      {/* Bottom Auto-Brightness Bar */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Sun className={`h-4 w-4 shrink-0 ${highBrightness ? 'text-amber-500' : 'text-slate-400'}`} />
          <span>
            {highBrightness ? '掃描時螢幕已自動調亮至最高對比' : '已切換為一般省電亮度'}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleBrightness}
          className="min-h-[36px] px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {highBrightness ? '調回一般' : '調亮螢幕'}
        </button>
      </div>
    </section>
  );
};
