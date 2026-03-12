import { useGameStore } from '../store/useGameStore';
import { SAUNA_BLUEPRINTS } from '../types/saunaBlueprints';

export function Sidebar() {
    const { loyly, buildingBlueprint, setBuildingBlueprint } = useGameStore();

    return (
        <aside className="h-full w-14 border-r border-stone-800 flex flex-col items-center justify-center py-4 space-y-4 bg-stone-900/30">
            <div className="flex flex-col items-center justify-center flex-1 space-y-4">
                {Object.entries(SAUNA_BLUEPRINTS).map(([key, bp]) => {
                const canAfford = loyly >= bp.cost;
                const isActive = buildingBlueprint === key;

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