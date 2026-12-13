export type TabKey = 'home' | 'deals' | 'parcels' | 'stores';

export type DealCategory = 'all' | 'fresh' | 'drinks' | 'daily' | 'coffee' | 'pantry';

export type StoreService = 'parcel' | 'coffee' | 'fresh';

export interface MemberProfile {
  phone: string; // e.g. '0912345678'
  carrierCode: string; // e.g. '/AB12345' or '' if unbound
  points: number;
}

export interface DealItem {
  id: string;
  name: string;
  brand: string;
  spec: string;
  category: Exclude<DealCategory, 'all'>;
  salePrice: number;
  originalPrice: number;
  promoLabel: string;
  image?: string;
  artType?: 'rice' | 'detergent';
  featured?: boolean;
  note?: string;
}

export interface ShoppingListEntry {
  dealId: string;
  quantity: number;
  checked: boolean;
}

export interface ParcelItem {
  id: string;
  courier: string;
  platform: string;
  storeId: string;
  storeName: string;
  phoneLastThree: string;
  amountDue: number;
  requiresId: boolean;
  deadlineLabel: string;
  daysLeft: number; // 1 = tomorrow (urgent), etc.
  trackingCode: string;
  status: 'pending' | 'picked_up';
  pickedUpAt?: string;
}

export interface StoreLocation {
  id: string;
  name: string;
  distanceMeters: number;
  distanceLabel: string;
  walkMinutes: number;
  isOpen: boolean;
  hours: string;
  address: string;
  phone: string;
  services: StoreService[];
  lat: number;
  lng: number;
  mapX: number; // SVG map coordinate 0..600
  mapY: number; // SVG map coordinate 0..340
}
