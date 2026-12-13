import React, { useState } from 'react';
import { Crosshair, Minus, Plus } from 'lucide-react';
import type { StoreLocation } from '../types';

interface StoreMapProps {
  stores: StoreLocation[];
  selectedStoreId: string;
  onSelectStore: (storeId: string) => void;
}

export const StoreMap: React.FC<StoreMapProps> = ({
  stores,
  selectedStoreId,
  onSelectStore,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const userPos = { x: 245, y: 185 };

  const handleZoomIn = () => setZoom((z) => Math.min(1.4, Number((z + 0.2).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.2).toFixed(2))));
  const handleRecenter = () => {
    setZoom(1);
    if (stores.length > 0) {
      onSelectStore(stores[0].id);
    }
  };

  return (
    <div className="relative rounded-2xl border border-slate-200/90 bg-[#EDF1F5] overflow-hidden select-none">
      {/* Map Controls */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="放大地圖"
          className="h-10 w-10 rounded-xl bg-white/95 border border-slate-200 text-slate-700 hover:text-[#D81B60] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="縮小地圖"
          className="h-10 w-10 rounded-xl bg-white/95 border border-slate-200 text-slate-700 hover:text-[#D81B60] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="回到我的位置與最近門市"
          className="h-10 w-10 rounded-xl bg-white/95 border border-slate-200 text-slate-700 hover:text-[#D81B60] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <Crosshair className="h-4 w-4" />
        </button>
      </div>

      {/* Location caption */}
      <div className="absolute bottom-3 left-3 z-10 rounded-lg bg-white/92 backdrop-blur-xs border border-slate-200/80 px-3 py-1.5 text-xs font-medium text-slate-700">
        新北市蘆洲區 · 目前定位周邊
      </div>

      {/* Interactive Vector Neighborhood Map */}
      <div className="h-[250px] sm:h-[290px] lg:h-[340px] w-full overflow-hidden">
        <svg
          viewBox="0 0 600 340"
          className="h-full w-full transition-transform duration-200 origin-center"
          style={{ transform: `scale(${zoom})` }}
          role="img"
          aria-label="蘆洲區鄰近美廉社門市互動地圖"
        >
          {/* Base city blocks */}
          <rect width="600" height="340" fill="#EDF1F5" />

          {/* Parks / green blocks */}
          <rect x="64" y="54" width="96" height="72" rx="10" fill="#DCEEE2" />
          <text x="112" y="94" textAnchor="middle" fill="#4B7A5B" fontSize="11" fontWeight="600">
            忠義公園
          </text>
          <rect x="466" y="218" width="90" height="66" rx="10" fill="#DCEEE2" />
          <text x="511" y="255" textAnchor="middle" fill="#4B7A5B" fontSize="11" fontWeight="600">
            柳堤公園
          </text>

          {/* Subtle urban building footprints */}
          <g fill="#E2E8F0">
            <rect x="194" y="64" width="68" height="40" rx="4" />
            <rect x="294" y="62" width="76" height="38" rx="4" />
            <rect x="192" y="216" width="84" height="44" rx="4" />
            <rect x="310" y="186" width="72" height="38" rx="4" />
            <rect x="74" y="156" width="64" height="50" rx="4" />
          </g>

          {/* Major Roads */}
          <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
            {/* 中正路 */}
            <path d="M 30 124 Q 260 116 580 102" strokeWidth="14" />
            {/* 長安街 */}
            <path d="M 30 184 Q 280 172 580 178" strokeWidth="13" />
            {/* 光華路 */}
            <path d="M 90 264 Q 320 250 580 232" strokeWidth="10" />
            {/* 永樂街 */}
            <path d="M 164 20 L 146 320" strokeWidth="10" />
            {/* 中華街 */}
            <path d="M 278 20 L 296 320" strokeWidth="11" />
            {/* 復興路 */}
            <path d="M 426 20 L 444 320" strokeWidth="12" />
            {/* 三民路 */}
            <path d="M 526 20 L 508 320" strokeWidth="11" />
          </g>

          {/* Road center hairlines */}
          <g stroke="#D9E2EC" strokeWidth="1" fill="none">
            <path d="M 30 124 Q 260 116 580 102" />
            <path d="M 30 184 Q 280 172 580 178" />
            <path d="M 278 20 L 296 320" />
            <path d="M 426 20 L 444 320" />
          </g>

          {/* Street labels */}
          <g fill="#64748B" fontSize="11" fontWeight="600">
            <text x="342" y="114">中正路</text>
            <text x="190" y="177">長安街</text>
            <text x="330" y="246">光華路</text>
            <text x="452" y="76">復興路</text>
            <text x="104" y="294">永樂街</text>
          </g>

          {/* MRT Landmark */}
          <g transform="translate(502, 54)">
            <rect x="-38" y="-12" width="76" height="24" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
            <text x="0" y="4" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="600">
              捷運三民高中
            </text>
          </g>

          {/* Walking radius ring around user */}
          <circle
            cx={userPos.x}
            cy={userPos.y}
            r="68"
            fill="#2563EB"
            fillOpacity="0.06"
            stroke="#2563EB"
            strokeOpacity="0.22"
            strokeDasharray="4 4"
            strokeWidth="1.2"
          />

          {/* User location marker */}
          <g transform={`translate(${userPos.x}, ${userPos.y})`}>
            <circle r="13" fill="#2563EB" fillOpacity="0.18" />
            <circle r="7" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x="0" y="22" textAnchor="middle" fill="#1D4ED8" fontSize="11" fontWeight="700">
              我的位置
            </text>
          </g>

          {/* Store Pins */}
          {stores.map((store) => {
            const isSelected = store.id === selectedStoreId;
            const pinColor = !store.isOpen
              ? '#64748B'
              : isSelected
              ? '#D81B60'
              : '#1E293B';

            return (
              <g
                key={store.id}
                transform={`translate(${store.mapX}, ${store.mapY})`}
                onClick={() => onSelectStore(store.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`選擇門市 ${store.name}，距離 ${store.distanceLabel}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStore(store.id);
                  }
                }}
              >
                {/* Invisible enlarged touch target */}
                <circle r="24" fill="transparent" />

                {/* Pin shadow */}
                <ellipse cx="0" cy="3" rx={isSelected ? 10 : 7} ry="3.5" fill="#0F172A" fillOpacity="0.18" />

                {/* Pin teardrop */}
                <path
                  d={
                    isSelected
                      ? 'M 0 0 C -10 -12 -15 -20 -15 -27 A 15 15 0 1 1 15 -27 C 15 -20 10 -12 0 0 Z'
                      : 'M 0 0 C -8 -10 -12 -16 -12 -22 A 12 12 0 1 1 12 -22 C 12 -16 8 -10 0 0 Z'
                  }
                  fill={pinColor}
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                />
                <circle
                  cx="0"
                  cy={isSelected ? -27 : -22}
                  r={isSelected ? 5 : 4}
                  fill="#FFFFFF"
                />

                {/* Clean label below/above selected pin */}
                <g transform={`translate(0, ${isSelected ? -48 : -39})`}>
                  <rect
                    x={isSelected ? -48 : -40}
                    y="-12"
                    width={isSelected ? 96 : 80}
                    height="22"
                    rx="6"
                    fill={isSelected ? '#D81B60' : '#FFFFFF'}
                    stroke={isSelected ? '#B5154E' : '#CBD5E1'}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : '#1E293B'}
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    {store.name.replace('蘆洲', '')} {store.distanceLabel}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
