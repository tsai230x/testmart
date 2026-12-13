import React, { useMemo, useState } from 'react';
import {
  Check,
  ClipboardList,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { DEAL_CATEGORIES, PROMO_PERIOD } from '../data/mockData';
import type { DealCategory, DealItem, ShoppingListEntry } from '../types';
import { ProductVisual } from './ProductVisual';

interface DealsViewProps {
  deals: DealItem[];
  shoppingList: ShoppingListEntry[];
  onToggleShoppingItem: (dealId: string) => void;
  onUpdateQuantity: (dealId: string, delta: number) => void;
  onToggleChecked: (dealId: string) => void;
  onClearChecked: () => void;
}

export const DealsView: React.FC<DealsViewProps> = ({
  deals,
  shoppingList,
  onToggleShoppingItem,
  onUpdateQuantity,
  onToggleChecked,
  onClearChecked,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<DealCategory>('all');
  const [listDrawerOpen, setListDrawerOpen] = useState(false);

  const listMap = useMemo(() => {
    const map = new Map<string, ShoppingListEntry>();
    shoppingList.forEach((entry) => map.set(entry.dealId, entry));
    return map;
  }, [shoppingList]);

  const filteredDeals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals.filter((deal) => {
      if (category !== 'all' && deal.category !== category) return false;
      if (!q) return true;
      return (
        deal.name.toLowerCase().includes(q) ||
        deal.brand.toLowerCase().includes(q) ||
        deal.spec.toLowerCase().includes(q) ||
        deal.promoLabel.toLowerCase().includes(q)
      );
    });
  }, [deals, category, query]);

  const listDetails = useMemo(() => {
    return shoppingList
      .map((entry) => {
        const deal = deals.find((d) => d.id === entry.dealId);
        return deal ? { entry, deal } : null;
      })
      .filter((x): x is { entry: ShoppingListEntry; deal: DealItem } => x !== null);
  }, [shoppingList, deals]);

  const summary = useMemo(() => {
    let totalSale = 0;
    let totalSaved = 0;
    let totalItems = 0;
    let checkedCount = 0;
    for (const { entry, deal } of listDetails) {
      totalSale += deal.salePrice * entry.quantity;
      totalSaved += Math.max(0, deal.originalPrice - deal.salePrice) * entry.quantity;
      totalItems += entry.quantity;
      if (entry.checked) checkedCount += 1;
    }
    return { totalSale, totalSaved, totalItems, checkedCount };
  }, [listDetails]);

  return (
    <div className="space-y-5">
      {/* Header Row: Title + Promo Period + Shopping List Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            本週優惠商品
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            活動期間 {PROMO_PERIOD} · 找到想買的特價品，先記進採買單，到店照單拿取
          </p>
        </div>

        <button
          type="button"
          onClick={() => setListDrawerOpen(true)}
          className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-300 hover:border-[#D81B60] text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ClipboardList className="h-4 w-4 text-[#D81B60]" />
          <span>我的採買單</span>
          <span className="font-mono font-bold text-[#D81B60] tabular-nums">
            ({summary.totalItems})
          </span>
        </button>
      </div>

      {/* Search Bar & Category Filter Row */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="h-5 w-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋商品名稱、品牌（例如：鮮乳、衛生紙、咖啡）"
            aria-label="搜尋優惠商品"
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

        {/* Category Interactive Filter Buttons */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          role="tablist"
          aria-label="優惠商品分類"
        >
          {DEAL_CATEGORIES.map((cat) => {
            const active = category === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.key)}
                className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D81B60] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-0.5">
        <span>共顯示 {filteredDeals.length} 項特價商品</span>
        {summary.totalSaved > 0 && (
          <span className="font-semibold text-[#15803D] tabular-nums">
            採買單預計省下 ${summary.totalSaved}
          </span>
        )}
      </div>

      {/* Product Grid */}
      {filteredDeals.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/90 py-14 px-6 text-center">
          <p className="text-base font-bold text-slate-900">找不到符合「{query}」的優惠商品</p>
          <p className="mt-1 text-sm text-slate-500">試試搜尋其他關鍵字，或切換回全部優惠瀏覽</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="mt-4 min-h-[44px] px-5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            重設篩選條件
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {filteredDeals.map((deal) => {
            const entry = listMap.get(deal.id);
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
                    <h2 className="mt-1 text-base font-bold text-slate-900 leading-snug">
                      {deal.name}
                    </h2>

                    <div className="mt-2.5 flex items-baseline gap-2 flex-wrap">
                      <span className="text-2xl font-extrabold text-[#D81B60] tabular-nums">
                        ${deal.salePrice}
                      </span>
                      <span className="text-xs text-slate-400 line-through tabular-nums">
                        原價 ${deal.originalPrice}
                      </span>
                    </div>

                    <div className="mt-1 text-xs font-semibold text-[#B5154E]">
                      {deal.promoLabel}
                    </div>

                    {deal.note && (
                      <p className="mt-1.5 text-xs text-slate-500 leading-relaxed line-clamp-2">
                        {deal.note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4">
                  {entry ? (
                    <div className="flex items-center justify-between gap-1 rounded-xl border border-[#D81B60]/30 bg-[#FDF2F6] p-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(deal.id, -1)}
                        aria-label={`減少 ${deal.name} 數量`}
                        className="h-10 w-10 rounded-lg bg-white text-[#B5154E] hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-sm font-bold text-[#B5154E] tabular-nums">
                        採買單 {entry.quantity} 件
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(deal.id, 1)}
                        aria-label={`增加 ${deal.name} 數量`}
                        className="h-10 w-10 rounded-lg bg-white text-[#B5154E] hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleShoppingItem(deal.id)}
                      className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      採買單
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Shopping List Drawer / Bottom Sheet */}
      {listDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-end bg-slate-950/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="我的採買單"
          onClick={() => setListDrawerOpen(false)}
        >
          <div
            className="w-full sm:max-w-md h-[84vh] sm:h-full rounded-t-3xl sm:rounded-none bg-white flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 sm:hidden" />

            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">我的採買清單</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  進門市照著拿取並勾選，不需複雜線上結帳
                </p>
              </div>
              <button
                type="button"
                onClick={() => setListDrawerOpen(false)}
                aria-label="關閉採買清單"
                className="min-h-[44px] min-w-[44px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-slate-100">
              {listDetails.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <ClipboardList className="h-10 w-10 text-slate-300 mx-auto" />
                  <p className="text-base font-bold text-slate-800">採買單目前是空的</p>
                  <p className="text-sm text-slate-500">
                    在優惠頁點選「+ 採買單」，即可整理本次要買的商品
                  </p>
                </div>
              ) : (
                listDetails.map(({ entry, deal }) => (
                  <div
                    key={deal.id}
                    className="py-3.5 flex items-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleChecked(deal.id)}
                      aria-label={entry.checked ? `取消勾選 ${deal.name}` : `標記已拿取 ${deal.name}`}
                      className={`h-7 w-7 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        entry.checked
                          ? 'bg-[#15803D] border-[#15803D] text-white'
                          : 'border-slate-300 bg-white hover:border-[#D81B60]'
                      }`}
                    >
                      {entry.checked && <Check className="h-4 w-4 stroke-[3]" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div
                        className={`text-base font-semibold truncate ${
                          entry.checked ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {deal.brand} {deal.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {deal.spec} · 單價 ${deal.salePrice} · {deal.promoLabel}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(deal.id, -1)}
                        aria-label={`減少 ${deal.name}`}
                        className="h-9 w-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-bold text-slate-900 tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(deal.id, 1)}
                        aria-label={`增加 ${deal.name}`}
                        className="h-9 w-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {listDetails.length > 0 && (
              <div className="px-5 py-4 border-t border-slate-200 bg-slate-50 space-y-3 pb-safe">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">
                    預估總金額（共 {summary.totalItems} 件）
                  </span>
                  <span className="text-xl font-extrabold text-[#D81B60] tabular-nums">
                    ${summary.totalSale}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#15803D] font-semibold">
                  <span>本次優惠共省下</span>
                  <span className="tabular-nums">${summary.totalSaved}</span>
                </div>

                {summary.checkedCount > 0 && (
                  <button
                    type="button"
                    onClick={onClearChecked}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    清除已勾選的 {summary.checkedCount} 項商品
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
