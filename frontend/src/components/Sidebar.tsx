import { useGameStore } from '../store/useGameStore';
import { SAUNA_BLUEPRINTS } from '../types/saunaBlueprints';

export function Sidebar() {
    const { loyly, buildingBlueprint, setBuildingBlueprint, saunas } = useGameStore();

    const showFirstSaunaTooltip = saunas.length === 0 && loyly >= 100;

    return (
        <aside className="h-full w-14 border-r border-stone-800 flex flex-col items-center justify-center py-4 space-y-4 bg-stone-900/30 relative">
            <div className="flex flex-col items-center justify-center flex-1 space-y-4">
                {Object.entries(SAUNA_BLUEPRINTS).map(([key, bp], index) => {
                const canAfford = loyly >= bp.cost;
                const isActive = buildingBlueprint === key;
                const isFirst = index === 0;

                return (
                    <div key={key} className="group relative">
                        <button
                            disabled={!canAfford}
                            onClick={() => setBuildingBlueprint(isActive ? null : key)}
                            className={`text-2xl w-10 h-10 flex items-center justify-center rounded transition-all
                                ${isActive 
                                    ? 'bg-amber-600 scale-110 shadow-[0_0_15px_rgba(245,158,11,0.4)]' 
                                    : canAfford 
                                        ? 'bg-stone-800 hover:bg-stone-700 opacity-100' 
                                        : 'bg-stone-900 opacity-20 grayscale cursor-not-allowed'
                                }
                            `}
                        >
                            {bp.icon}
                        </button>

                        {/* First sauna tooltip - shows for first button when no saunas owned */}
                        {isFirst && showFirstSaunaTooltip && (
                            <div className="absolute left-full top-0 ml-2 z-50">
                                <div className="relative flex items-center">
                                    <div className="px-3 py-2 bg-amber-600 border-2 border-amber-400 rounded shadow-xl animate-pulse">
                                        <p className="text-[10px] font-black text-white uppercase whitespace-nowrap">
                                            Buy your first sauna!
                                        </p>
                                    </div>
                                    <div className="w-2 h-2 bg-amber-500 rotate-45 transform -translate-x-1" />
                                </div>
                            </div>
                        )}

                        {/* Hover Tooltip */}
                        <div className="absolute left-full ml-3 px-3 py-2 bg-stone-900 border border-stone-700 rounded shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity whitespace-nowrap">
                            <h4 className="text-[10px] font-black text-amber-50 uppercase">{bp.name}</h4>
                            <div className="flex items-center gap-1 mt-1">
                                <span className={`text-[10px] font-bold ${canAfford ? 'text-orange-400' : 'text-red-500'}`}>
                                    Cost: {bp.cost.toLocaleString()} 💨
                                </span>
                            </div>
                            {!canAfford && (
                                <div className="text-[8px] font-black text-red-600 uppercase mt-1">Not enough Löyly!</div>
                            )}
                        </div>
                    </div>
                );
            })}
            </div>
            
            
            <div className="text-[8px] font-black text-stone-700 tracking-tighter">v0.3</div>
        </aside>
    );
}