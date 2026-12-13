import React, { useMemo, useState } from 'react';
import {
  Clock,
  Coffee,
  Navigation,
  Package,
  Phone,
  Search,
  Sprout,
  X,
} from 'lucide-react';
import { SERVICE_LABELS } from '../data/mockData';
import type { StoreLocation, StoreService } from '../types';
import { StoreMap } from './StoreMap';

interface StoresViewProps {
  stores: StoreLocation[];
  selectedStoreId: string;
  onSelectStore: (storeId: string) => void;
  onNavigateToStore: (store: StoreLocation) => void;
  onCallStore: (store: StoreLocation) => void;
}

export const StoresView: React.FC<StoresViewProps> = ({
  stores,
  selectedStoreId,
  onSelectStore,
  onNavigateToStore,
  onCallStore,
}) => {
  const [query, setQuery] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [serviceFilters, setServiceFilters] = useState<StoreService[]>([]);

  const toggleService = (service: StoreService) => {
    setServiceFilters((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service],
    );
  };

  const filteredStores = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stores.filter((store) => {
      if (onlyOpen && !store.isOpen) return false;
      if (serviceFilters.some((sf) => !store.services.includes(sf))) return false;
      if (!q) return true;
      return (
        store.name.toLowerCase().includes(q) ||
        store.address.toLowerCase().includes(q)
      );
    });
  }, [stores, query, onlyOpen, serviceFilters]);

  const effectiveSelectedId = useMemo(() => {
    if (filteredStores.some((s) => s.id === selectedStoreId)) return selectedStoreId;
    return filteredStores[0]?.id ?? '';
  }, [filteredStores, selectedStoreId]);

  return (
    <div className="space-y-5">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          鄰近門市查詢
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          點選地圖地標或篩選服務條件，一鍵導航或致電門市確認庫存
        </p>
      </div>

      {/* Search & Quick Filter Buttons */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="h-5 w-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋地區、路名或門市名稱（例如：長安、中正路）"
            aria-label="搜尋鄰近門市"
            className="w-full min-h-[48px] rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#D81B60] focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清除搜尋字詞"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            aria-pressed={onlyOpen}
            onClick={() => setOnlyOpen((v) => !v)}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyOpen
                ? 'bg-[#15803D] text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Clock className="h-4 w-4" />
            營業中
          </button>

          <button
            type="button"
            aria-pressed={serviceFilters.includes('parcel')}
            onClick={() => toggleService('parcel')}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              serviceFilters.includes('parcel')
                ? 'bg-[#D81B60] text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Package className="h-4 w-4" />
            可領包裹
          </button>

          <button
            type="button"
            aria-pressed={serviceFilters.includes('coffee')}
            onClick={() => toggleService('coffee')}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              serviceFilters.includes('coffee')
                ? 'bg-[#D81B60] text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Coffee className="h-4 w-4" />
            現煮咖啡
          </button>

          <button
            type="button"
            aria-pressed={serviceFilters.includes('fresh')}
            onClick={() => toggleService('fresh')}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              serviceFilters.includes('fresh')
                ? 'bg-[#D81B60] text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Sprout className="h-4 w-4" />
            生鮮蔬果
          </button>
        </div>
      </div>

      {/* Dual View: Interactive Map + Store List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-2">
          <StoreMap
            stores={filteredStores}
            selectedStoreId={effectiveSelectedId}
            onSelectStore={onSelectStore}
          />
          <p className="text-xs text-slate-500 px-1">
            共找到 {filteredStores.length} 間鄰近門市 · 點擊地圖標記可同步檢視門市詳情
          </p>
        </div>

        <div className="lg:col-span-6 space-y-3.5">
          {filteredStores.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200/90 py-14 px-6 text-center">
              <p className="text-base font-bold text-slate-900">沒有符合條件的門市</p>
              <p className="mt-1 text-sm text-slate-500">請調整篩選服務或清除關鍵字再試一次</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setOnlyOpen(false);
                  setServiceFilters([]);
                }}
                className="mt-4 min-h-[44px] px-5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
              >
                顯示全部鄰近門市
              </button>
            </div>
          ) : (
            filteredStores.map((store) => {
              const isSelected = store.id === effectiveSelectedId;
              return (
                <article
                  key={store.id}
                  onClick={() => onSelectStore(store.id)}
                  className={`rounded-2xl bg-white border p-5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#D81B60] ring-2 ring-[#D81B60]/12'
                      : 'border-slate-200/90 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        {store.name}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">{store.address}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-base font-bold text-slate-900 tabular-nums">
                        {store.distanceLabel}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        步行約 {store.walkMinutes} 分鐘
                      </div>
                    </div>
                  </div>

                  {/* Status + Unboxed Services */}
                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                    <div
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        store.isOpen ? 'text-[#15803D]' : 'text-slate-500'
                      }`}
                    >
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>
                        {store.isOpen ? '營業中' : '休息中'} · {store.hours}
                      </span>
                    </div>

                    <div className="text-xs font-medium text-slate-600">
                      {store.services.map((s) => SERVICE_LABELS[s]).join(' · ')}
                    </div>
                  </div>

                  {/* Primary Practical Actions: Navigate & Call */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateToStore(store);
                      }}
                      className="min-h-[46px] rounded-xl bg-[#D81B60] hover:bg-[#B5154E] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Navigation className="h-4 w-4" />
                      導航前往
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCallStore(store);
                      }}
                      className="min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Phone className="h-4 w-4 text-slate-600" />
                      撥打電話
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
