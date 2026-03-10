import { useGameStore } from '../store/useGameStore';
import { Yard } from './Yard';

export function VillageMap() {
    const { saunas, selectedSaunaId, selectSauna } = useGameStore();

    // 15x15 grid
    const gridSize = 15;
    const cells = Array.from({ length: gridSize * gridSize });

    return (
        <div className="flex h-full gap-2">
            {/* The Grid */}
            <div className="flex-1 bg-stone-950/50 rounded-lg border border-stone-800 p-1 overflow-auto relative custom-scrollbar">
                <div 
                    className="grid gap-0.5" 
                    style={{ 
                        gridTemplateColumns: `repeat(${gridSize}, minmax(24px, 1fr))`,
                        width: 'fit-content'
                    }}
                >
                    {cells.map((_, i) => {
                        const x = i % gridSize;
                        const y = Math.floor(i / gridSize);
                        const sauna = saunas.find(s => s.gridX === x && s.gridY === y);

                        return (
                            <div 
                                key={i}
                                className={`w-6 h-6 rounded-sm border transition-all flex items-center justify-center relative group
                                    ${sauna 
                                        ? (selectedSaunaId === sauna.id ? 'border-amber-500 bg-amber-500/10' : 'border-stone-700 bg-stone-900 hover:border-stone-500 cursor-pointer') 
                                        : 'border-stone-800/20 hover:bg-stone-800/10'
                                    }
                                `}
                                onClick={() => sauna && selectSauna(sauna.id)}
                            >
                                {sauna && (
                                    <>
                                        <span className="text-sm">🧖</span>
                                        {/* Heat indicator */}
                                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-stone-950 rounded-full overflow-hidden mx-0.5 mb-0.5">
                                            <div 
                                                className="h-full bg-orange-500" 
                                                style={{ width: `${(sauna.currentTemp / 200) * 100}%` }} 
                                            />
                                        </div>
                                        {/* Tooltip on hover */}
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-stone-900 border border-stone-700 rounded text-[10px] font-black uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-20 shadow-xl transition-opacity">
                                            {sauna.name} ({Math.floor(sauna.currentTemp)}°C)
                                        </div>
                                    </>
                                )}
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
