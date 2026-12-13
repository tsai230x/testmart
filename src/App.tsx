import React, { useEffect, useMemo, useState } from 'react';
import {
  Home,
  MapPin,
  Package,
  ScanBarcode,
  Tag,
} from 'lucide-react';
import { DealsView } from './components/DealsView';
import { HomeView } from './components/HomeView';
import { ParcelsView } from './components/ParcelsView';
import { QuickBarcodeModal } from './components/QuickBarcodeModal';
import { StoreActionModal } from './components/StoreActionModal';
import { StoresView } from './components/StoresView';
import {
  DEFAULT_MEMBER,
  INITIAL_DEALS,
  INITIAL_PARCELS,
  INITIAL_STORES,
} from './data/mockData';
import type {
  MemberProfile,
  ParcelItem,
  ShoppingListEntry,
  StoreLocation,
  TabKey,
} from './types';

const STORAGE_KEYS = {
  member: 'simplemart_member_v1',
  shoppingList: 'simplemart_shopping_list_v1',
  parcels: 'simplemart_parcels_v1',
};

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface ToastMessage {
  id: number;
  text: string;
  undoParcelId?: string;
}

const NAV_ITEMS: { key: TabKey; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'home', label: '首頁結帳', shortLabel: '首頁', icon: Home },
  { key: 'deals', label: '優惠商品', shortLabel: '優惠', icon: Tag },
  { key: 'parcels', label: '待領包裹', shortLabel: '包裹', icon: Package },
  { key: 'stores', label: '鄰近門市', shortLabel: '門市', icon: MapPin },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [member, setMember] = useState<MemberProfile>(() =>
    loadState(STORAGE_KEYS.member, DEFAULT_MEMBER),
  );
  const [shoppingList, setShoppingList] = useState<ShoppingListEntry[]>(() =>
    loadState(STORAGE_KEYS.shoppingList, [
      { dealId: 'deal-milk', quantity: 1, checked: false },
    ]),
  );
  const [parcels, setParcels] = useState<ParcelItem[]>(() =>
    loadState(STORAGE_KEYS.parcels, INITIAL_PARCELS),
  );

  const [highBrightness, setHighBrightness] = useState(true);
  const [quickBarcodeOpen, setQuickBarcodeOpen] = useState(false);
  const [selectedStoreId, setSelectedStoreId] = useState<string>(INITIAL_STORES[0].id);
  const [storeAction, setStoreAction] = useState<{
    type: 'navigate' | 'call';
    store: StoreLocation;
  } | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.member, JSON.stringify(member));
    } catch {
      // ignore storage quota errors
    }
  }, [member]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.shoppingList, JSON.stringify(shoppingList));
    } catch {
      // ignore storage quota errors
    }
  }, [shoppingList]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.parcels, JSON.stringify(parcels));
    } catch {
      // ignore storage quota errors
    }
  }, [parcels]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (text: string, undoParcelId?: string) => {
    setToast({ id: Date.now(), text, undoParcelId });
  };

  const handleUpdateMember = (next: Partial<MemberProfile>) => {
    setMember((prev) => ({ ...prev, ...next }));
    if (next.carrierCode !== undefined) {
      showToast(next.carrierCode ? `已綁定發票載具 ${next.carrierCode}` : '已解除發票載具綁定');
    } else if (next.phone !== undefined) {
      showToast('已更新會員手機號碼');
    }
  };

  const handleToggleShoppingItem = (dealId: string) => {
    const deal = INITIAL_DEALS.find((d) => d.id === dealId);
    setShoppingList((prev) => {
      const exists = prev.some((item) => item.dealId === dealId);
      if (exists) {
        if (deal) showToast(`已從採買單移除「${deal.name}」`);
        return prev.filter((item) => item.dealId !== dealId);
      }
      if (deal) showToast(`已加入採買單：${deal.name}`);
      return [...prev, { dealId, quantity: 1, checked: false }];
    });
  };

  const handleUpdateQuantity = (dealId: string, delta: number) => {
    setShoppingList((prev) =>
      prev
        .map((item) =>
          item.dealId === dealId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleToggleChecked = (dealId: string) => {
    setShoppingList((prev) =>
      prev.map((item) =>
        item.dealId === dealId ? { ...item, checked: !item.checked } : item,
      ),
    );
  };

  const handleClearChecked = () => {
    setShoppingList((prev) => prev.filter((item) => !item.checked));
    showToast('已清除完成的採買項目');
  };

  const handleMarkPickedUp = (parcelId: string) => {
    const now = new Date();
    const stamp = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(
      now.getDate(),
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')} 已領取`;

    setParcels((prev) =>
      prev.map((p) =>
        p.id === parcelId ? { ...p, status: 'picked_up', pickedUpAt: stamp } : p,
      ),
    );
    showToast('已標記包裹完成領取', parcelId);
  };

  const handleRestoreParcel = (parcelId: string) => {
    setParcels((prev) =>
      prev.map((p) =>
        p.id === parcelId ? { ...p, status: 'pending', pickedUpAt: undefined } : p,
      ),
    );
    setToast(null);
  };

  const handleAddDemoParcel = () => {
    const num = Math.floor(10000 + Math.random() * 89999);
    const isCod = num % 2 === 0;
    const newParcel: ParcelItem = {
      id: `parcel-${Date.now()}`,
      courier: isCod ? '一般電商包裹' : '蝦皮店到店',
      platform: isCod ? 'PChome 24h' : '蝦皮購物',
      storeId: 'store-changan',
      storeName: '蘆洲長安店',
      phoneLastThree: member.phone.slice(-3) || '678',
      amountDue: isCod ? 245 : 0,
      requiresId: !isCod,
      deadlineLabel: '12/16 23:59 前',
      daysLeft: 3,
      trackingCode: `SM2612${num}`,
      status: 'pending',
    };
    setParcels((prev) => [newParcel, ...prev]);
    showToast('已新增 1 件模擬到店包裹（蘆洲長安店）');
  };

  const pendingParcels = useMemo(
    () =>
      parcels
        .filter((p) => p.status === 'pending')
        .sort((a, b) => a.daysLeft - b.daysLeft),
    [parcels],
  );

  const featuredDeals = useMemo(
    () => INITIAL_DEALS.filter((d) => d.featured),
    [],
  );

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      {/* Sticky Top Header (Strict 3-zone contract on desktop, compact bar on mobile) */}
      <header className="sticky top-0 z-30 h-14 lg:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="mx-auto max-w-6xl h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleTabChange('home')}
            className="text-lg font-extrabold tracking-tight text-[#D81B60] whitespace-nowrap shrink-0 cursor-pointer"
          >
            美廉社 Simple Mart
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links (Desktop) */}
          <nav
            aria-label="主要功能導覽"
            className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleTabChange(item.key)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#D81B60]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>
                    {item.label}
                    {item.key === 'parcels' && pendingParcels.length > 0
                      ? ` (${pendingParcels.length})`
                      : ''}
                  </span>
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[19px] h-[2.5px] bg-[#D81B60] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (Cross-Page Quick Barcode) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setQuickBarcodeOpen(true)}
              className="min-h-[40px] px-3.5 sm:px-4 rounded-xl bg-[#D81B60] hover:bg-[#B5154E] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ScanBarcode className="h-4 w-4" />
              <span>快捷條碼</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-5 pb-24 lg:pb-12">
        {activeTab === 'home' && (
          <HomeView
            member={member}
            onUpdateMember={handleUpdateMember}
            highBrightness={highBrightness}
            onToggleBrightness={() => setHighBrightness((v) => !v)}
            pendingParcels={pendingParcels}
            nearestStore={INITIAL_STORES[0]}
            featuredDeals={featuredDeals}
            shoppingList={shoppingList}
            onToggleShoppingItem={handleToggleShoppingItem}
            onNavigateTab={handleTabChange}
            onNavigateToStore={(store) => setStoreAction({ type: 'navigate', store })}
          />
        )}

        {activeTab === 'deals' && (
          <DealsView
            deals={INITIAL_DEALS}
            shoppingList={shoppingList}
            onToggleShoppingItem={handleToggleShoppingItem}
            onUpdateQuantity={handleUpdateQuantity}
            onToggleChecked={handleToggleChecked}
            onClearChecked={handleClearChecked}
          />
        )}

        {activeTab === 'parcels' && (
          <ParcelsView
            parcels={parcels}
            stores={INITIAL_STORES}
            onMarkPickedUp={handleMarkPickedUp}
            onRestoreParcel={handleRestoreParcel}
            onAddDemoParcel={handleAddDemoParcel}
            onNavigateToStore={(store) => setStoreAction({ type: 'navigate', store })}
          />
        )}

        {activeTab === 'stores' && (
          <StoresView
            stores={INITIAL_STORES}
            selectedStoreId={selectedStoreId}
            onSelectStore={setSelectedStoreId}
            onNavigateToStore={(store) => setStoreAction({ type: 'navigate', store })}
            onCallStore={(store) => setStoreAction({ type: 'call', store })}
          />
        )}
      </main>

      {/* Subtle Desktop Footer */}
      <footer className="hidden lg:block border-t border-slate-200/80 bg-white py-5">
        <div className="mx-auto max-w-6xl px-6 flex items-center justify-between text-xs text-slate-500">
          <span>美廉社 Simple Mart · 社區生活 APP 互動原型</span>
          <span>支援會員條碼、發票載具、本週優惠採買單、包裹提醒與鄰近門市查詢</span>
        </div>
      </footer>

      {/* Fixed Mobile Bottom Navigation Bar (4 Core Tabs) */}
      <nav
        aria-label="行動版底部導覽"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            const showCount = item.key === 'parcels' && pendingParcels.length > 0;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleTabChange(item.key)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[#D81B60]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <div className="relative">
                  <Icon className="h-[22px] w-[22px]" />
                  {showCount && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C2410C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {pendingParcels.length}
                    </span>
                  )}
                </div>
                <span className={`text-[11px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Cross-Page Quick Checkout Barcode Modal */}
      <QuickBarcodeModal
        open={quickBarcodeOpen}
        onClose={() => setQuickBarcodeOpen(false)}
        member={member}
        onUpdateMember={handleUpdateMember}
        highBrightness={highBrightness}
        onToggleBrightness={() => setHighBrightness((v) => !v)}
      />

      {/* Store Navigate / Dial Modal */}
      <StoreActionModal
        action={storeAction}
        onClose={() => setStoreAction(null)}
      />

      {/* Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 bottom-20 lg:bottom-6 z-50 rounded-xl bg-slate-900 text-white px-4 py-3 text-sm font-medium shadow-lg flex items-center gap-3 max-w-[92vw]"
        >
          <span>{toast.text}</span>
          {toast.undoParcelId && (
            <button
              type="button"
              onClick={() => handleRestoreParcel(toast.undoParcelId!)}
              className="text-amber-300 hover:text-amber-200 font-bold underline underline-offset-2 whitespace-nowrap cursor-pointer"
            >
              復原
            </button>
          )}
        </div>
      )}
    </div>
  );
}
