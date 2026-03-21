import { type Sauna } from '../types/game';
import { useGameStore } from '../store/useGameStore';
import { UPGRADE_DEFS, calculateUpgradeCost } from '../types/saunaUpgrades';

const HENKI_MULTIPLIERS = [1, 5, 10, 20];

interface SaunaUpgradePanelProps {
    sauna: Sauna;
    onClose: () => void;
}

export function SaunaUpgradePanel({ sauna, onClose }: SaunaUpgradePanelProps) {
  const { loyly, purchaseSaunaUpgrade, burnSauna, henkiTier } = useGameStore();

	// Check if all upgrades are maxed
	const allUpgradesMaxed = (
		sauna.slots >= sauna.maxSlots &&
		sauna.coolingSlots >= sauna.maxCoolingSlots &&
		sauna.upgrades.stoneQuality >= sauna.maxStoneQuality &&
		sauna.upgrades.insulationLevel >= sauna.maxInsulationLevel &&
		sauna.upgrades.hasAutoBucket &&
		sauna.upgrades.hasAutoRest
	);

	const canAffordBurn = loyly >= 10000;

	const handleBurnSauna = () => {
		if (window.confirm('Are you sure? This will burn down the sauna and kill all Ukkos inside! This cannot be undone.')) {
			burnSauna(sauna.id);
			onClose();
		}
	};

    return (
        <>
            {/* Backdrop to catch clicks outside the panel */}
            <div 
                className="absolute inset-0 z-40 bg-black/10 cursor-pointer" 
                onClick={onClose} 
            />
            
    <div
      className="absolute inset-y-0 left-0 w-80 z-50 bg-stone-950 p-4 flex flex-col border-r-2 border-amber-700/50 overflow-y-auto shadow-[10px_0_30px_rgba(0,0,0,0.9)] animate-in slide-in-from-left duration-300 antialiased"
      onClick={(e) => e.stopPropagation()}
    >
			<div className="flex justify-between items-center mb-4 border-b-2 border-stone-800 pb-3">
				<div>
					<h2 className="text-xl font-black text-amber-400 uppercase tracking-tight">Upgrades</h2>
					<p className="text-xs text-stone-400 font-bold uppercase tracking-widest mt-1">
						Löyly: <span className="text-amber-100 font-black">{Math.floor(loyly)}</span>
					</p>
				</div>
				<button
					disabled={!allUpgradesMaxed || !canAffordBurn}
					onClick={handleBurnSauna}
					className={`px-3 py-2 rounded text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2
						${!allUpgradesMaxed || !canAffordBurn
							? 'bg-stone-900 border-2 border-stone-800 text-stone-600 cursor-not-allowed'
							: 'bg-red-900/80 hover:bg-red-700 border-2 border-red-600 text-red-100 shadow-lg active:scale-95'
						}
					`}
				>
					<span className="text-lg">🔥</span>
					<span>{!allUpgradesMaxed ? 'Max All First' : !canAffordBurn ? '10K Löyly' : 'Burn Sauna'}</span>
				</button>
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
                        case 'autoRest':
                            alreadyOwned = sauna.upgrades.hasAutoRest;
                            isMaxed = alreadyOwned || sauna.coolingSlots === 0;
                            break;
                    }

    const currentUpgradeLevel = (def.id === 'bench' || def.id === 'porch')
      ? (def.id === 'bench' ? sauna.upgrades.benchLevel : sauna.upgrades.porchLevel)
      : (def.id === 'stone' ? sauna.upgrades.stoneQuality : (def.id === 'insulation' ? sauna.upgrades.insulationLevel : 0));

    const cost = calculateUpgradeCost(def, currentUpgradeLevel, henkiTier);
    const canAfford = loyly >= cost;
    const levelMet = !def.levelRequirement || sauna.level >= def.levelRequirement;

                    return (
          <div key={def.id} className={`p-4 rounded-lg border-2 transition-all ${isMaxed ? 'bg-stone-900/80 border-stone-800 opacity-70' : 'bg-stone-900 border-amber-800/50'}`}>
            <div className="flex gap-4">
              <div className="text-3xl bg-black/60 w-14 h-14 flex items-center justify-center rounded-lg border-2 border-stone-700">
                {def.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-black text-amber-100 text-base truncate uppercase tracking-wide">{def.name}</h3>
                  {def.id !== 'autoBucket' && def.id !== 'autoRest' && (
                    <span className="text-sm font-black text-amber-500">
                      {current} / {max}
                    </span>
                  )}
                </div>
                <p className="text-sm text-stone-300 mb-3 leading-relaxed">{def.description}</p>

                {!levelMet && !isMaxed && (
                  <div className="text-sm font-black text-red-400 mb-2 uppercase tracking-wide">
                    Requires Level {def.levelRequirement}
                  </div>
                )}

                {def.id === 'autoRest' && sauna.coolingSlots === 0 && !alreadyOwned && (
                  <div className="text-sm font-black text-red-400 mb-2 uppercase tracking-wide">
                    Requires Cooling Porch
                  </div>
                )}

                <div className="flex gap-3 items-center">
                  <button
                    disabled={isMaxed || !canAfford || !levelMet}
                    onClick={() => purchaseSaunaUpgrade(sauna.id, def.id, cost)}
                    className={`flex-1 py-2 px-4 rounded text-sm font-black uppercase tracking-widest transition-all
                      ${isMaxed
                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        : (!canAfford || !levelMet)
                        ? 'bg-stone-900 border-2 border-stone-800 text-stone-600'
                        : 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg active:scale-95'
                    }`}
                  >
{def.id === 'autoRest' && sauna.coolingSlots === 0 && !alreadyOwned
              ? 'No Cooling'
              : (isMaxed ? 'Maxed' : (
                <span className="flex items-center justify-center gap-1">
                  <span>Buy: {Math.floor(cost)}</span>
                  {henkiTier > 0 && (
                    <span className="text-[9px] text-purple-200">×{HENKI_MULTIPLIERS[henkiTier]}</span>
                  )}
                </span>
              ))}
                  </button>

                  {def.id !== 'autoBucket' && def.id !== 'autoRest' && !isMaxed && (
                    <div className="w-20 h-2 bg-black/60 rounded-full overflow-hidden border border-stone-700">
                      <div
                        className="h-full bg-amber-500 transition-all duration-500"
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
