import React, { useState } from 'react';
import { Package } from 'lucide-react';
import type { DealItem } from '../types';

interface ProductVisualProps {
  deal: DealItem;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({ deal, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (deal.image && !imgError) {
    return (
      <div className={`relative aspect-[4/3] w-full overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={deal.image}
          alt={`${deal.brand} ${deal.name} ${deal.spec}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (deal.artType === 'rice') {
    return (
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden bg-[#F5F2EB] flex items-center justify-center ${className}`}
        aria-label={`${deal.brand} ${deal.name}`}
      >
        <svg viewBox="0 0 240 180" className="h-full w-full" role="img" aria-label={deal.name}>
          <rect width="240" height="180" fill="#F5F2EB" />
          <ellipse cx="120" cy="148" rx="64" ry="11" fill="#E4DDD0" />
          {/* Kraft rice bag */}
          <path
            d="M78 44 C78 36 86 32 96 32 L144 32 C154 32 162 36 162 44 L168 134 C168 142 160 148 150 148 L90 148 C80 148 72 142 72 134 Z"
            fill="#E2C89F"
            stroke="#C7A777"
            strokeWidth="2"
          />
          <rect x="86" y="54" width="68" height="62" rx="6" fill="#FFFFFF" />
          <line x1="86" y1="38" x2="154" y2="38" stroke="#B69362" strokeWidth="2" strokeDasharray="4 3" />
          {/* Golden rice ear emblem */}
          <path
            d="M120 102 C120 84 126 70 136 62"
            fill="none"
            stroke="#B45309"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <ellipse cx="122" cy="78" rx="4.5" ry="2.2" transform="rotate(-35 122 78)" fill="#D97706" />
          <ellipse cx="128" cy="72" rx="4.5" ry="2.2" transform="rotate(-35 128 72)" fill="#D97706" />
          <ellipse cx="116" cy="85" rx="4.5" ry="2.2" transform="rotate(-35 116 85)" fill="#D97706" />
          <ellipse cx="131" cy="83" rx="4.5" ry="2.2" transform="rotate(20 131 83)" fill="#D97706" />
          <ellipse cx="125" cy="90" rx="4.5" ry="2.2" transform="rotate(20 125 90)" fill="#D97706" />
          <text
            x="120"
            y="134"
            textAnchor="middle"
            fill="#785A32"
            fontSize="11"
            fontWeight="700"
            letterSpacing="1"
          >
            池上良質米 2KG
          </text>
        </svg>
      </div>
    );
  }

  if (deal.artType === 'detergent') {
    return (
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden bg-[#EEF5F7] flex items-center justify-center ${className}`}
        aria-label={`${deal.brand} ${deal.name}`}
      >
        <svg viewBox="0 0 240 180" className="h-full w-full" role="img" aria-label={deal.name}>
          <rect width="240" height="180" fill="#EEF5F7" />
          <ellipse cx="120" cy="149" rx="60" ry="10" fill="#D5E5EA" />
          {/* Eco refill pouch */}
          <path
            d="M84 44 L156 44 L166 136 C167 143 161 148 154 148 L86 148 C79 148 73 143 74 136 Z"
            fill="#FFFFFF"
            stroke="#94C5D3"
            strokeWidth="2"
          />
          {/* Pour spout cap */}
          <rect x="132" y="28" width="16" height="16" rx="3" fill="#0F766E" />
          <rect x="129" y="26" width="22" height="6" rx="2" fill="#115E59" />
          {/* Clean botanical wave */}
          <path
            d="M78 104 Q102 92 124 104 T162 100 L165 136 C166 142 160 147 154 147 L86 147 C80 147 74 142 75 136 Z"
            fill="#CCFBF1"
          />
          <circle cx="110" cy="76" r="14" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2" />
          <path
            d="M104 82 C106 72 114 68 118 68 C117 75 112 81 104 82 Z"
            fill="#0D9488"
          />
          <text
            x="120"
            y="129"
            textAnchor="middle"
            fill="#115E59"
            fontSize="11"
            fontWeight="700"
            letterSpacing="0.5"
          >
            濃縮洗衣精 1800ml
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden bg-slate-100 flex flex-col items-center justify-center gap-2 text-slate-400 ${className}`}
    >
      <Package className="h-8 w-8" />
      <span className="text-xs font-medium text-slate-500">{deal.name}</span>
    </div>
  );
};
