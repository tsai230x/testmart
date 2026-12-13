import React from 'react';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Clock,
  MapPin,
  Navigation,
  Package,
  Plus,
} from 'lucide-react';
import { PROMO_PERIOD, SERVICE_LABELS } from '../data/mockData';
import type {
  DealItem,
  MemberProfile,
  ParcelItem,
  ShoppingListEntry,
  StoreLocation,
  TabKey,
} from '../types';
import { DualBarcodeCard } from './DualBarcodeCard';
import { ProductVisual } from './ProductVisual';

interface HomeViewProps {
  member: MemberProfile;
  onUpdateMember: (next: Partial<MemberProfile>) => void;
  highBrightness: boolean;
  onToggleBrightness: () => void;
  pendingParcels: ParcelItem[];
  nearestStore: StoreLocation;
  featuredDeals: DealItem[];
  shoppingList: ShoppingListEntry[];
  onToggleShoppingItem: (dealId: string) => void;
  onNavigateTab: (tab: TabKey) => void;
  onNavigateToStore: (store: StoreLocation) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  member,
  onUpdateMember,
  highBrightness,
  onToggleBrightness,
  pendingParcels,
  nearestStore,
  featuredDeals,
  shoppingList,
  onToggleShoppingItem,
  onNavigateTab,
  onNavigateToStore,
}) => {
  const urgentParcel = pendingParcels.find((p) => p.daysLeft <= 1) ?? pendingParcels[0];
  const listIds = new Set(shoppingList.map((item) => item.dealId));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Primary Anchor Column: Member + Carrier Dual Barcodes */}
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <DualBarcodeCard
          member={member}
          onUpdateMember={onUpdateMember}
          highBrightness={highBrightness}
          onToggleBrightness={onToggleBrightness}
        />
      </div>

      {/* Right Column: Neighborhood Life Dashboard */}
      <div className="lg:col-span-7 space-y-6">
        {/* Card 1: Pending Parcels Alert */}
        <section
          aria-label="待領包裹提醒"
          className="rounded-2xl bg-white border border-slate-200/90 p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div
                className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                  pendingParcels.length > 0
                    ? urgentParcel && urgentParcel.daysLeft <= 1
                      ? 'bg-[#FFF7ED] text-[#C2410C]'
                      : 'bg-[#F0FDF4] text-[#15803D]'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Package className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900">
                  {pendingParcels.length > 0
                    ? `您有 ${pendingParcels.length} 件包裹已到店`
                    : '目前沒有待領取包裹'}
                </h3>
                {urgentParcel ? (
                  <p className="mt-1 text-sm text-slate-600 flex items-center gap-1.5 flex-wrap">
                    <span>{urgentParcel.storeName}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    {urgentParcel.daysLeft <= 1 ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#C2410C]">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        明日即將到期
                      </span>
                    ) : (
                      <span className="font-medium text-[#15803D]">
                        期限至 {urgentParcel.deadlineLabel}
                      </span>
                    )}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-slate-500">
                    電商包裹到店時將自動顯示取貨末三碼與期限提醒
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('parcels')}
              className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              查看
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Card 2: Nearest Store Status */}
        <section
          aria-label="最近門市"
          className="rounded-2xl bg-white border border-slate-200/90 p-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="h-11 w-11 rounded-xl bg-[#FDF2F6] text-[#D81B60] flex items-center justify-center shrink-0">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-slate-900">
                    最近門市：{nearestStore.name}
                  </h3>
                  <span className="text-sm font-semibold text-slate-500 tabular-nums">
                    {nearestStore.distanceLabel}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-sm flex-wrap">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    營業中 {nearestStore.hours}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-500">
                    {nearestStore.services.map((s) => SERVICE_LABELS[s]).join(' · ')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateToStore(nearestStore)}
                className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Navigation className="h-4 w-4 text-[#D81B60]" />
                導航
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('stores')}
                className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
              >
                更多門市
              </button>
            </div>
          </div>
        </section>

        {/* Section 3: Featured Weekly Deals */}
        <section aria-label="本週精選優惠" className="space-y-4">
          <div className="flex items-end justify-between gap-4 px-0.5">
            <div>
              <h3 className="text-lg font-bold text-slate-900">本週精選優惠</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                活動期間 {PROMO_PERIOD} · 點選可先加入採買單
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('deals')}
              className="min-h-[40px] px-2 text-sm font-semibold text-[#D81B60] hover:text-[#B5154E] inline-flex items-center gap-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              全部優惠
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
            {featuredDeals.map((deal) => {
              const added = listIds.has(deal.id);
              return (
                <article
                  key={deal.id}
                  className="group rounded-2xl bg-white border border-slate-200/90 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <ProductVisual deal={deal} />
                    <div className="p-3.5 sm:p-4">
                      <div className="text-xs text-slate-500 truncate">
                        {deal.brand} · {deal.spec}
                      </div>
                      <h4 className="mt-1 text-base font-bold text-slate-900 leading-snug line-clamp-1">
                        {deal.name}
                      </h4>
                      <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                        <span className="text-xl font-extrabold text-[#D81B60] tabular-nums">
                          ${deal.salePrice}
                        </span>
                        <span className="text-xs text-slate-400 line-through tabular-nums">
                          ${deal.originalPrice}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[#B5154E]">
                        {deal.promoLabel}
                      </div>
                    </div>
                  </div>

                  <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4">
                    <button
                      type="button"
                      onClick={() => onToggleShoppingItem(deal.id)}
                      className={`w-full min-h-[44px] rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        added
                          ? 'bg-[#FDF2F6] text-[#B5154E] border border-[#D81B60]/30 hover:bg-[#FCE7F0]'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="h-4 w-4" />
                          已加入採買單
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" />
                          加入採買單
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
