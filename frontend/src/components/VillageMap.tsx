import { useGameStore } from '../store/useGameStore';
import { Yard } from './Yard';
import { SAUNA_BLUEPRINTS } from '../types/saunaBlueprints';

export function VillageMap() {
    const { saunas, selectedSaunaId, selectSauna, buildingBlueprint, purchaseSauna } = useGameStore();

    // 15x15 grid
    const gridSize = 15;
    const cellSize = 24; // This matches w-6 (24px)
    const gap = 2;      // This matches gap-0.5 (2px)

    const handleCellClick = (x: number, y: number) => {
        if (buildingBlueprint) {
            purchaseSauna(buildingBlueprint, x, y);
        }
    };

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
                    {Array.from({ length: gridSize * gridSize }).map((_, i) => {
                        const x = i % gridSize;
                        const y = Math.floor(i / gridSize);
                        
                        return (
                            <div 
                                key={`bg-${i}`}
                                className={`w-6 h-6 rounded-sm border border-stone-800/20 transition-all
                                    ${buildingBlueprint ? 'hover:bg-amber-500/10 cursor-crosshair' : ''}
                                `}
                                onClick={() => handleCellClick(x, y)}
                            />
                        );
                    })}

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