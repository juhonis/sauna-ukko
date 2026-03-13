import { useMemo } from 'react';
import { SAUNA_LAYOUTS, SMOKE_CONFIG } from '../engine/saunaVisualData';

export function SaunaBuilding({ visualId, isHot, isSelected }: { visualId: string, isHot: boolean, isSelected: boolean }) {
    const grid = SAUNA_LAYOUTS[visualId];
    const smokePuffs = SMOKE_CONFIG[visualId] || [];

    if (!grid) return null;

    return (
        <div className="relative w-full h-full pointer-events-none" style={{ imageRendering: 'pixelated' }}>
            {/* Smoke Puffs */}
            {isHot && smokePuffs.map((s, i) => (
                <div key={i} className="absolute animate-sauna-smoke" 
                     style={{ left: s.x, top: s.y, animationDelay: `${s.d}s` }}>
                    <div className="w-2 h-2 bg-stone-400/40 rounded-full blur-[1px]" />
                </div>
            ))}

            {/* Pixel Grid */}
            <div className="flex flex-col w-full h-full">
                {grid.map((row, ri) => (
                    <div key={ri} className="flex flex-1">
                        {row.map((color, ci) => (
                            <div key={ci} className="flex-1" style={{ backgroundColor: color || 'transparent' }} />
                        ))}
                    </div>
                ))}
            </div>

            {/* Internal Heat Glow */}
            {isHot && (
                <div className="absolute inset-0 bg-radial-gradient from-orange-500/10 to-transparent animate-pulse" />
            )}
        </div>
    );
}