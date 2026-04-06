
import React, { useState } from 'react';
import { HIT_ZONE_INDICES, STOP_SIGN_IMAGE } from './constants';

interface RecursiveGridProps {
  depth: number;
  globalX: number; // 0 to 1 (normalized left coordinate)
  globalY: number; // 0 to 1 (normalized top coordinate)
  size: number;   // fractional size of this grid relative to the original image (e.g. 1.0, 0.25, 0.0625...)
  rootIndex?: number; // top-level tile index for verification
  onSelectionChange?: (selected: boolean, tileId: string) => void;
}

export const RecursiveGrid: React.FC<RecursiveGridProps> = ({ depth, globalX, globalY, size, rootIndex, onSelectionChange }) => {
  const [nestedTiles, setNestedTiles] = useState<Record<number, boolean>>({});
  const [selectedTiles, setSelectedTiles] = useState<Record<number, boolean>>({});

  const handleTileClick = (index: number) => {
    // Allow diving only up to depth 1 (0 -> 1 -> 2 stops diving)
    // After 2 levels of division, tiles can only be selected
    if (HIT_ZONE_INDICES.includes(index) && depth < 1) {
      setNestedTiles(prev => ({ ...prev, [index]: true }));
    } else {
      const topLevelIndex = rootIndex ?? index; // server expects the top-level tile index
      const tileId = `${topLevelIndex}`;
      const newSelected = !selectedTiles[index];
      setSelectedTiles(prev => ({ ...prev, [index]: newSelected }));
      if (onSelectionChange) {
        onSelectionChange(newSelected, tileId);
      }
    }
  };

  return (
    <div className="grid grid-cols-4 grid-rows-4 gap-0.5 p-0.5 bg-white aspect-square w-full h-full">
      {Array.from({ length: 16 }).map((_, i) => {
        const row = Math.floor(i / 4);
        const col = i % 4;

        const subSize = size / 4;
        const subGlobalX = globalX + col * subSize;
        const subGlobalY = globalY + row * subSize;

        if (nestedTiles[i]) {
          return (
            <div key={i} className="w-full h-full overflow-hidden">
              <RecursiveGrid
                depth={depth + 1}
                globalX={subGlobalX}
                globalY={subGlobalY}
                size={subSize}
                rootIndex={rootIndex ?? i}
                onSelectionChange={onSelectionChange}
              />
            </div>
          );
        }

        // Percentage background-position calculation for perfect alignment:
        // Position percentage P = (offset / (total_image_size - viewport_size)) * 100
        // In normalized units: P = (subGlobalX / (1 - subSize)) * 100
        const denom = 1 - subSize;
        const bgPosX = denom === 0 ? 0 : (subGlobalX / denom) * 100;
        const bgPosY = denom === 0 ? 0 : (subGlobalY / denom) * 100;
        const bgSize = (1 / subSize) * 100;

        return (
          <button
            key={i}
            onClick={() => handleTileClick(i)}
            className={`relative group overflow-hidden transition-all duration-75 outline-none ${selectedTiles[i] ? 'scale-[0.85] opacity-90 border-4 border-[#4a90e2] z-10' : ''
              }`}
            style={{
              backgroundImage: `url(${STOP_SIGN_IMAGE})`,
              backgroundSize: `${bgSize}% ${bgSize}%`,
              backgroundPosition: `${bgPosX}% ${bgPosY}%`,
            }}
          >
            {/* Visual feedback overlay */}
            <div className={`absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity ${selectedTiles[i] ? 'opacity-30' : ''}`} />

            {/* reCAPTCHA style selection checkmark */}
            {selectedTiles[i] && (
              <div className="absolute top-0.5 left-0.5 bg-[#4a90e2] text-white rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current stroke-white stroke-2">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};
