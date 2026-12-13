import React, { useMemo } from 'react';

/**
 * Real Code 39 barcode encoding table (official standard used by Taiwan MOF
 * e-Invoice mobile carrier barcodes like /AB12345 as well as numeric member IDs).
 * Each character encodes 9 elements (alternating bar/space): 'w' = wide (3u), 'n' = narrow (1u).
 */
const CODE39_MAP: Record<string, string> = {
  '0': 'nnnwwnwnn',
  '1': 'wnnwnnnnw',
  '2': 'nnwwnnnnw',
  '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn',
  '6': 'nnwwwnnnn',
  '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn',
  '9': 'nnwwnnwnn',
  A: 'wnnnnwnnw',
  B: 'nnwnnwnnw',
  C: 'wnwnnwnnn',
  D: 'nnnnwwnnw',
  E: 'wnnnwwnnn',
  F: 'nnwnwwnnn',
  G: 'nnnnnwwnw',
  H: 'wnnnnwwnn',
  I: 'nnwnnwwnn',
  J: 'nnnnwwwnn',
  K: 'wnnnnnnww',
  L: 'nnwnnnnww',
  M: 'wnwnnnnwn',
  N: 'nnnnwnnww',
  O: 'wnnnwnnwn',
  P: 'nnwnwnnwn',
  Q: 'nnnnnnwww',
  R: 'wnnnnnwwn',
  S: 'nnwnnnwwn',
  T: 'nnnnwnwwn',
  U: 'wwnnnnnnw',
  V: 'nwwnnnnnw',
  W: 'wwwnnnnnn',
  X: 'nwnnwnnnw',
  Y: 'wwnnwnnnn',
  Z: 'nwwnwnnnn',
  '-': 'nwnnnnwnw',
  '.': 'wwnnnnwnn',
  ' ': 'nwwnnnwnn',
  $: 'nwnwnwnnn',
  '/': 'nwnwnnnwn',
  '+': 'nwnnnwnwn',
  '%': 'nnnwnwnwn',
  '*': 'nwnnwnwnn',
};

interface BarcodeSvgProps {
  value: string;
  height?: number;
  label: string;
  className?: string;
}

export const BarcodeSvg: React.FC<BarcodeSvgProps> = ({
  value,
  height = 68,
  label,
  className = '',
}) => {
  const { bars, totalWidth } = useMemo(() => {
    const cleaned = value.toUpperCase().replace(/[^0-9A-Z\-.$ /+%]/g, '');
    const encoded = `*${cleaned || '000000'}*`;
    const narrow = 2;
    const wide = 5;
    const quietZone = 16;

    let cursor = quietZone;
    const rects: { x: number; width: number }[] = [];

    for (let i = 0; i < encoded.length; i++) {
      const pattern = CODE39_MAP[encoded[i]] ?? CODE39_MAP['0'];
      for (let j = 0; j < pattern.length; j++) {
        const w = pattern[j] === 'w' ? wide : narrow;
        if (j % 2 === 0) {
          rects.push({ x: cursor, width: w });
        }
        cursor += w;
      }
      // Inter-character narrow gap
      cursor += narrow;
    }

    return {
      bars: rects,
      totalWidth: cursor + quietZone,
    };
  }, [value]);

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${totalWidth} ${height}`}
      preserveAspectRatio="none"
      className={`block w-full select-none ${className}`}
      style={{ height: `${height}px` }}
    >
      <rect x={0} y={0} width={totalWidth} height={height} fill="#FFFFFF" />
      {bars.map((bar, idx) => (
        <rect
          key={idx}
          x={bar.x}
          y={0}
          width={bar.width}
          height={height}
          fill="#0F172A"
        />
      ))}
    </svg>
  );
};
