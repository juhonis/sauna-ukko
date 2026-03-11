import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { Yard } from './Yard';
import { SAUNA_BLUEPRINTS } from '../types/saunaBlueprints';

export function VillageMap() {
    const { saunas, selectedSaunaId, selectSauna, buildingBlueprint, purchaseSauna } = useGameStore();

    // Track where the mouse is
    const [hoverPos, setHoverPos] = useState<{ x: number, y: number } | null>(null);

    // 15x15 grid
    const gridSize = 15;
    const cellSize = 24; // This matches w-6 (24px)
    const gap = 2;      // This matches gap-0.5 (2px)

    // --- GHOST VALIDATION LOGIC ---
    const getGhostStatus = () => {
        if (!buildingBlueprint || !hoverPos) return { isValid: false, bp: null };
        
        const bp = SAUNA_BLUEPRINTS[buildingBlueprint];
        const { x, y } = hoverPos;

        // 1. Check Bounds
        if (x + bp.width > gridSize || y + bp.height > gridSize) {
            return { isValid: false, bp };
        }

        // 2. Check Collisions with existing saunas
        const isBlocked = saunas.some(s => {
            return (
                x < s.gridX + s.width &&
                x + bp.width > s.gridX &&
                y < s.gridY + s.height &&
                y + bp.height > s.gridY
            );
        });

        return { isValid: !isBlocked, bp };
    };

    const { isValid, bp } = getGhostStatus();

    return (
        <div className="flex h-full gap-2">
            {/* Grid Container */}
            <div className="flex-1 bg-stone-950/50 rounded-lg border border-stone-800 p-1 overflow-auto relative custom-scrollbar">
                
                {/* 1. The Interactive Background Layer */}
                <div 
                    className="grid gap-0.5 relative" 
                    style={{ 
                        gridTemplateColumns: `repeat(${gridSize}, ${cellSize}px)`,
                        width: 'fit-content'
                    }}
                >
                    {/* 1. Background Grid & Hover Tracking */}
                    {Array.from({ length: gridSize * gridSize }).map((_, i) => {
                        const x = i % gridSize;
                        const y = Math.floor(i / gridSize);
                        return (
                            <div 
                                key={`bg-${i}`}
                                className="w-6 h-6 rounded-sm border border-stone-800/10 transition-all"
                                onMouseEnter={() => setHoverPos({ x, y })}
                                onClick={() => buildingBlueprint && purchaseSauna(buildingBlueprint, x, y)}
                            />
                        );
                    })}

                    {/* 2. THE BUILDING GHOST */}
                    {buildingBlueprint && hoverPos && bp && (
                        <div 
                            className={`absolute pointer-events-none z-20 border-2 transition-all duration-75 flex items-center justify-center
                                ${isValid 
                                    ? 'border-emerald-500 bg-emerald-500/20' 
                                    : 'border-red-500 bg-red-500/40'
                                }
                            `}
                            style={{
                                width: `${(bp.width * cellSize) + ((bp.width - 1) * gap)}px`,
                                height: `${(bp.height * cellSize) + ((bp.height - 1) * gap)}px`,
                                left: `${hoverPos.x * (cellSize + gap)}px`,
                                top: `${hoverPos.y * (cellSize + gap)}px`,
                            }}
                        >
                            <span className="text-lg opacity-50">
                                {bp.type === 'Electric' ? '⚡' : bp.type === 'Wood' ? '🔥' : '💨'}
                            </span>
                            {!isValid && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-white text-xs font-black drop-shadow-md">BLOCKED</span>
                                </div>
                            )}
                        </div>
                    )}
                    
                    {/* 2. The Sauna Overlay Layer */}
                    {saunas.map((sauna) => {
                        // Calculate dimensions based on width/height in cells
                        const widthPx = (sauna.width * cellSize) + ((sauna.width - 1) * gap);
                        const heightPx = (sauna.height * cellSize) + ((sauna.height - 1) * gap);
                        const leftPx = sauna.gridX * (cellSize + gap);
                        const topPx = sauna.gridY * (cellSize + gap);

                        const isSelected = selectedSaunaId === sauna.id;

                        return (
                            <div 
                                key={sauna.id}
                                className={`absolute rounded-sm border transition-all flex flex-col items-center justify-center group z-10
                                    ${isSelected 
                                        ? 'border-amber-500 bg-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.3)]' 
                                        : 'border-stone-600 bg-stone-900 hover:border-stone-400 cursor-pointer'
                                    }
                                `}
                                style={{
                                    width: `${widthPx}px`,
                                    height: `${heightPx}px`,
                                    left: `${leftPx}px`,
                                    top: `${topPx}px`,
                                }}
                                onClick={(e) => {
                                    e.stopPropagation(); // Prevent clicking the background cell
                                    selectSauna(sauna.id);
                                }}
                            >
                                <span className={sauna.width > 1 ? 'text-lg' : 'text-sm'}>
                                    {sauna.type === 'Electric' ? '⚡' : sauna.type === 'Wood' ? '🔥' : '💨'}
                                </span>

                                {/* Mini Heat Bar */}
                                <div className="absolute bottom-1 left-1 right-1 h-0.5 bg-stone-950 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-orange-500 transition-all duration-1000" 
                                        style={{ width: `${(sauna.currentTemp / 200) * 100}%` }} 
                                    />
                                </div>

                                {/* Hover Tooltip */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-stone-900 border border-stone-700 rounded text-[8px] font-black uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-30 shadow-2xl">
                                    {sauna.name} ({Math.floor(sauna.currentTemp)}°C)
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Vertical Yard on the right */}
            <div className="w-50 flex-shrink-0 border-l border-stone-800 pl-2">
                <Yard />
            </div>
        </div>
    );
}