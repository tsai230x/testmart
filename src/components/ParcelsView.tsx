import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  IdCard,
  Navigation,
  PackageCheck,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import type { ParcelItem, StoreLocation } from '../types';
import { BarcodeSvg } from './BarcodeSvg';

interface ParcelsViewProps {
  parcels: ParcelItem[];
  stores: StoreLocation[];
  onMarkPickedUp: (parcelId: string) => void;
  onRestoreParcel: (parcelId: string) => void;
  onAddDemoParcel: () => void;
  onNavigateToStore: (store: StoreLocation) => void;
}

export const ParcelsView: React.FC<ParcelsViewProps> = ({
  parcels,
  stores,
  onMarkPickedUp,
  onRestoreParcel,
  onAddDemoParcel,
  onNavigateToStore,
}) => {
  const [segment, setSegment] = useState<'pending' | 'picked_up'>('pending');
  const [activeHandoffParcel, setActiveHandoffParcel] = useState<ParcelItem | null>(null);

  const pendingParcels = useMemo(
    () =>
      parcels
        .filter((p) => p.status === 'pending')
        .sort((a, b) => a.daysLeft - b.daysLeft),
    [parcels],
  );

  const pickedUpParcels = useMemo(
    () => parcels.filter((p) => p.status === 'picked_up'),
    [parcels],
  );

  const visibleParcels = segment === 'pending' ? pendingParcels : pickedUpParcels;

  const findStore = (storeId: string): StoreLocation => {
    return stores.find((s) => s.id === storeId) ?? stores[0];
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            包裹取貨查詢
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            即將到期的包裹自動排在最上方，取貨末三碼與證件提醒一目了然
          </p>
        </div>

        <button
          type="button"
          onClick={onAddDemoParcel}
          className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#D81B60]" />
          模擬新包裹到店
        </button>
      </div>

      {/* Segmented Control */}
      <div
        className="grid grid-cols-2 p-1.5 rounded-2xl bg-slate-200/70 max-w-md"
        role="tablist"
        aria-label="包裹狀態切換"
      >
        <button
          type="button"
          role="tab"
          aria-selected={segment === 'pending'}
          onClick={() => setSegment('pending')}
          className={`min-h-[44px] rounded-xl text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
            segment === 'pending'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          待領取 ({pendingParcels.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={segment === 'picked_up'}
          onClick={() => setSegment('picked_up')}
          className={`min-h-[44px] rounded-xl text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
            segment === 'picked_up'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          已領取紀錄 ({pickedUpParcels.length})
        </button>
      </div>

      {/* Parcel List */}
      {visibleParcels.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/90 py-16 px-6 text-center space-y-2">
          <PackageCheck className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-base font-bold text-slate-900">
            {segment === 'pending' ? '太棒了，目前沒有待領取的包裹' : '目前尚無已領取紀錄'}
          </p>
          <p className="text-sm text-slate-500">
            {segment === 'pending'
              ? '可點選右上角「模擬新包裹到店」測試提醒排序功能'
              : '當您在門市完成取貨並標記已領取後，紀錄將保留於此'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleParcels.map((parcel) => {
            const isUrgent = parcel.status === 'pending' && parcel.daysLeft <= 1;
            const store = findStore(parcel.storeId);

            return (
              <article
                key={parcel.id}
                className="rounded-2xl bg-white border border-slate-200/90 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  {/* Card Header: Courier + Explicit Status */}
                  <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-100">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        {parcel.courier}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono">
                        {parcel.platform} · 單號 {parcel.trackingCode}
                      </p>
                    </div>

                    {parcel.status === 'pending' ? (
                      isUrgent ? (
                        <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C2410C] shrink-0">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          <span>明日到期</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#15803D] shrink-0">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>已到店</span>
                        </div>
                      )
                    ) : (
                      <span className="text-xs font-medium text-slate-500 shrink-0">
                        {parcel.pickedUpAt}
                      </span>
                    )}
                  </div>

                  {/* Structured Staff-Asked Information Grid */}
                  <dl className="pt-4 space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500 shrink-0">取貨門市</dt>
                      <dd className="flex items-center gap-2 font-semibold text-slate-900">
                        <span>{parcel.storeName}</span>
                        <button
                          type="button"
                          onClick={() => onNavigateToStore(store)}
                          className="min-h-[36px] px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Navigation className="h-3.5 w-3.5 text-[#D81B60]" />
                          導航
                        </button>
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500 shrink-0">手機末三碼</dt>
                      <dd className="font-mono text-2xl font-extrabold text-slate-900 tracking-widest tabular-nums">
                        {parcel.phoneLastThree}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500 shrink-0">應付金額</dt>
                      <dd className="text-right">
                        {parcel.amountDue === 0 ? (
                          <div className="inline-flex items-center gap-1.5 font-bold text-[#C2410C]">
                            <IdCard className="h-4 w-4 shrink-0" />
                            <span>$0（已付款 · 需帶證件）</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 font-bold text-slate-900 tabular-nums">
                            <CreditCard className="h-4 w-4 text-slate-500 shrink-0" />
                            <span>${parcel.amountDue}（貨到付款）</span>
                          </div>
                        )}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500 shrink-0">取貨期限</dt>
                      <dd
                        className={`inline-flex items-center gap-1.5 font-semibold tabular-nums ${
                          isUrgent ? 'text-[#C2410C]' : 'text-slate-800'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        <span>{parcel.deadlineLabel}</span>
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Actions */}
                <div className="pt-3.5 border-t border-slate-100 flex items-center gap-2.5">
                  {parcel.status === 'pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setActiveHandoffParcel(parcel)}
                        className="flex-1 min-h-[46px] rounded-xl bg-[#D81B60] hover:bg-[#B5154E] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
                        給店員看
                      </button>
                      <button
                        type="button"
                        onClick={() => onMarkPickedUp(parcel.id)}
                        className="flex-1 min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                        標記已領取
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRestoreParcel(parcel.id)}
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      移回待領取（原型測試）
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Counter Handoff Large-Text Modal */}
      {activeHandoffParcel && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="櫃檯取貨放大畫面"
          onClick={() => setActiveHandoffParcel(null)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {activeHandoffParcel.courier} · 取貨資訊
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeHandoffParcel.storeName} · 請直接出示給門市人員
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveHandoffParcel(null)}
                aria-label="關閉取貨畫面"
                className="min-h-[44px] min-w-[44px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center space-y-2">
              <div className="text-xs font-semibold text-slate-500">手機末三碼</div>
              <div className="font-mono text-5xl font-extrabold text-slate-900 tracking-[0.2em] tabular-nums">
                {activeHandoffParcel.phoneLastThree}
              </div>
              <div
                className={`pt-2 text-sm font-bold ${
                  activeHandoffParcel.amountDue === 0 ? 'text-[#C2410C]' : 'text-slate-800'
                }`}
              >
                {activeHandoffParcel.amountDue === 0
                  ? '$0 已付款 · 請同時出示身分證件'
                  : `貨到付款金額 $${activeHandoffParcel.amountDue}`}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <BarcodeSvg
                value={activeHandoffParcel.trackingCode}
                height={68}
                label={`包裹單號條碼 ${activeHandoffParcel.trackingCode}`}
              />
              <div className="mt-2 text-center font-mono text-sm font-semibold text-slate-700 tracking-wider">
                {activeHandoffParcel.trackingCode}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onMarkPickedUp(activeHandoffParcel.id);
                setActiveHandoffParcel(null);
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-base font-bold transition-colors cursor-pointer"
            >
              確認完成取貨
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
