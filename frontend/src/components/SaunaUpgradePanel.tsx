import { type Sauna } from '../types/game';
import { useGameStore } from '../store/useGameStore';
import { UPGRADE_DEFS, calculateUpgradeCost } from '../types/saunaUpgrades';

interface SaunaUpgradePanelProps {
    sauna: Sauna;
    onClose: () => void;
}

export function SaunaUpgradePanel({ sauna, onClose }: SaunaUpgradePanelProps) {
    const { loyly, purchaseSaunaUpgrade } = useGameStore();

    return (
        <>
            {/* Backdrop to catch clicks outside the panel */}
            <div 
                className="absolute inset-0 z-40 bg-black/10 cursor-pointer" 
                onClick={onClose} 
            />
            
            <div 
                className="absolute inset-y-0 left-0 w-72 z-50 bg-stone-950/98 backdrop-blur-md p-4 flex flex-col border-r border-amber-900/40 overflow-y-auto shadow-[10px_0_30px_rgba(0,0,0,0.8)] animate-in slide-in-from-left duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4 border-b border-stone-800 pb-2">
                    <div>
                        <h2 className="text-lg font-black text-amber-500 uppercase tracking-tighter">Upgrades</h2>
                        <p className="text-[9px] text-stone-500 font-bold uppercase tracking-widest">
                            Löyly: <span className="text-amber-200">{Math.floor(loyly)}</span>
                        </p>
                    </div>
                </div>

                <div className="space-y-4">
                {UPGRADE_DEFS.map((def) => {
                    let current = 0;
                    let max = 0;
                    let isMaxed = false;
                    let alreadyOwned = false;

                    switch (def.id) {
                        case 'bench':
                            current = sauna.slots;
                            max = sauna.maxSlots;
                            isMaxed = current >= max;
                            break;
                        case 'porch':
                            current = sauna.coolingSlots;
                            max = sauna.maxCoolingSlots;
                            isMaxed = current >= max;
                            break;
                        case 'stone':
                            current = sauna.upgrades.stoneQuality;
                            max = sauna.maxStoneQuality;
                            isMaxed = current >= max;
                            break;
                        case 'insulation':
                            current = sauna.upgrades.insulationLevel;
                            max = sauna.maxInsulationLevel;
                            isMaxed = current >= max;
                            break;
                        case 'autoBucket':
                            alreadyOwned = sauna.upgrades.hasAutoBucket;
                            isMaxed = alreadyOwned;
                            break;
                    }

                    const currentUpgradeLevel = (def.id === 'bench' || def.id === 'porch') 
                        ? (def.id === 'bench' ? sauna.upgrades.benchLevel : sauna.upgrades.porchLevel)
                        : (def.id === 'stone' ? sauna.upgrades.stoneQuality : (def.id === 'insulation' ? sauna.upgrades.insulationLevel : 0));

                    const cost = calculateUpgradeCost(def, currentUpgradeLevel);
                    const canAfford = loyly >= cost;
                    const levelMet = !def.levelRequirement || sauna.level >= def.levelRequirement;

                    return (
                        <div key={def.id} className={`p-3 rounded-lg border transition-all ${isMaxed ? 'bg-stone-900/50 border-stone-800 opacity-60' : 'bg-stone-900 border-amber-900/30'}`}>
                            <div className="flex gap-3">
                                <div className="text-2xl bg-black/40 w-12 h-12 flex items-center justify-center rounded-lg border border-stone-800">
                                    {def.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className="font-bold text-amber-100 text-sm truncate uppercase">{def.name}</h3>
                                        {def.id !== 'autoBucket' && (
                                            <span className="text-[10px] font-black text-stone-500">
                                                {current} / {max}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-[10px] text-stone-400 mb-3 leading-tight uppercase font-medium">{def.description}</p>
                                    
                                    {!levelMet && !isMaxed && (
                                        <div className="text-[10px] font-black text-red-500/80 mb-2 uppercase italic">
                                            Requires Level {def.levelRequirement}
                                        </div>
                                    )}

                                    <div className="flex gap-2 items-center">
                                        <button
                                            disabled={isMaxed || !canAfford || !levelMet}
                                            onClick={() => purchaseSaunaUpgrade(sauna.id, def.id, cost)}
                                            className={`flex-1 py-1.5 px-3 rounded text-[10px] font-black uppercase tracking-widest transition-all
                                                ${isMaxed 
                                                    ? 'bg-stone-800 text-stone-500 cursor-not-allowed' 
                                                    : (!canAfford || !levelMet)
                                                        ? 'bg-stone-900 border border-stone-800 text-stone-600'
                                                        : 'bg-amber-700 hover:bg-amber-600 text-white shadow-lg active:scale-95'
                                                }`}
                                        >
                                            {isMaxed ? 'Maxed' : `Buy: ${Math.floor(cost)}`}
                                        </button>
                                        
                                        {def.id !== 'autoBucket' && !isMaxed && (
                                             <div className="w-16 h-1.5 bg-black/40 rounded-full overflow-hidden border border-stone-800">
                                                <div 
                                                    className="h-full bg-amber-600 transition-all duration-500" 
                                                    style={{ width: `${(current / max) * 100}%` }} 
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
        </>
    );
}
