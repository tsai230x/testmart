import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { MemberProfile } from '../types';
import { DualBarcodeCard } from './DualBarcodeCard';

interface QuickBarcodeModalProps {
  open: boolean;
  onClose: () => void;
  member: MemberProfile;
  onUpdateMember: (next: Partial<MemberProfile>) => void;
  highBrightness: boolean;
  onToggleBrightness: () => void;
}

export const QuickBarcodeModal: React.FC<QuickBarcodeModalProps> = ({
  open,
  onClose,
  member,
  onUpdateMember,
  highBrightness,
  onToggleBrightness,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="快捷結帳條碼"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#F6F7F9] p-4 sm:p-5 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between mb-3 px-1">
          <div>
            <h2 className="text-base font-bold text-slate-900">快捷結帳條碼</h2>
            <p className="text-xs text-slate-500">走到櫃檯時一鍵出示，支援連刷累點與載具</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉條碼視窗"
            className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <DualBarcodeCard
          member={member}
          onUpdateMember={onUpdateMember}
          highBrightness={highBrightness}
          onToggleBrightness={onToggleBrightness}
          compact
        />
      </div>
    </div>
  );
};
