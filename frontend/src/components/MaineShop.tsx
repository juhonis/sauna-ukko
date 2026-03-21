import { useGameStore } from '../store/useGameStore';
import { VILLAGE_MAP_CONFIG } from '../constants/game';

export function MaineShop() {
  const { 
    maine, 
    specialBuildings,
    addMaine,
    purchaseSaunaUpgrade
  } = useGameStore();

  // Calculate current land expansion cost (starts at 1,000, scales 10x)
  const spa = specialBuildings.find(sb => sb.blueprintKey === 'THE_SPA');
  const landExpansionCount = spa?.upgrades?.landExpansionCount || 0;
  const landExpansionCost = 1000 * Math.pow(10, landExpansionCount);
  
  // Check if massage therapy is purchased
  const hasMassageTherapy = spa?.upgrades?.hasMassageTherapy || false;
  const massageTherapyCost = 5000;

  // Calculate global löyly multiplier from Maine
  const loylyMultiplier = (maine * 0.1).toFixed(1);

  const handleLandExpansion = () => {
    if (maine >= landExpansionCost && spa) {
      addMaine(-landExpansionCost);
      // Use purchaseSaunaUpgrade to handle the upgrade
      purchaseSaunaUpgrade(spa.id, 'landExpansion', 0);
    }
  };

  const handleMassageTherapy = () => {
    if (maine >= massageTherapyCost && spa && !hasMassageTherapy) {
      addMaine(-massageTherapyCost);
      purchaseSaunaUpgrade(spa.id, 'massageTherapy', 0);
    }
  };

  return (
    <div className="w-full min-h-full flex flex-col items-center justify-center space-y-4 p-4">
      {/* Header with Maine display */}
      <div className="w-full flex justify-between items-center border-b border-stone-800 pb-2">
        <h2 className="text-lg font-black text-amber-50 uppercase tracking-tighter">
          Village Office
        </h2>
        <div className="text-right">
          <p className="text-xs text-stone-400">Maine (Reputation)</p>
          <p className="text-2xl font-black text-cyan-400">{Math.floor(maine)}</p>
        </div>
      </div>

      {/* Market Reach Info */}
      <div className="w-full bg-stone-950/50 border border-cyan-900/50 rounded p-3">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-sm font-black text-cyan-400 uppercase">Market Reach</h3>
            <p className="text-[10px] text-stone-500">
              +0.1% Löyly generation per Maine held
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-black text-cyan-400">+{loylyMultiplier}%</p>
            <p className="text-[9px] text-stone-600">Global Multiplier</p>
          </div>
        </div>
      </div>

      {/* Upgrades Grid */}
      <div className="w-full grid grid-cols-1 gap-3">
        {/* Land Expansion */}
        <button
          onClick={handleLandExpansion}
          disabled={maine < landExpansionCost}
          className={`p-4 rounded border text-left transition-all ${
            maine >= landExpansionCost
              ? 'bg-stone-900 border-stone-700 hover:border-cyan-600'
              : 'bg-stone-950/50 border-stone-800 opacity-50 cursor-not-allowed'
          }`}
        >
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-sm font-black text-amber-200 uppercase">Land Expansion</h3>
              <p className="text-[10px] text-stone-500">
                Expand village grid by +5 columns
              </p>
            </div>
            <span className="text-2xl">🏗️</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-stone-600">
              Current: {VILLAGE_MAP_CONFIG.COLS} cols × {VILLAGE_MAP_CONFIG.ROWS} rows
            </span>
            <span className={`text-sm font-black ${
              maine >= landExpansionCost ? 'text-cyan-400' : 'text-red-500'
            }`}>
              {landExpansionCost.toLocaleString()} Maine
            </span>
          </div>
          {landExpansionCount > 0 && (
            <p className="text-[9px] text-stone-600 mt-1">
              Expansions purchased: {landExpansionCount}
            </p>
          )}
        </button>

        {/* Massage Therapy */}
        <button
          onClick={handleMassageTherapy}
          disabled={maine < massageTherapyCost || hasMassageTherapy}
          className={`p-4 rounded border text-left transition-all ${
            hasMassageTherapy
              ? 'bg-stone-900/50 border-stone-800 opacity-50'
              : maine >= massageTherapyCost
                ? 'bg-stone-900 border-stone-700 hover:border-cyan-600'
                : 'bg-stone-950/50 border-stone-800 opacity-50 cursor-not-allowed'
          }`}
        >
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-sm font-black text-amber-200 uppercase">Massage Therapy</h3>
              <p className="text-[10px] text-stone-500">
                Reduce Spa health drain from 2 HP/tick to 1 HP/tick
              </p>
            </div>
            <span className="text-2xl">💆</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-stone-600">
              {hasMassageTherapy ? 'Purchased' : 'Not purchased'}
            </span>
            {hasMassageTherapy ? (
              <span className="text-sm font-black text-emerald-400">OWNED</span>
            ) : (
              <span className={`text-sm font-black ${
                maine >= massageTherapyCost ? 'text-cyan-400' : 'text-red-500'
              }`}>
                {massageTherapyCost.toLocaleString()} Maine
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Instructions */}
      <div className="text-center py-2 bg-stone-950/30 border border-stone-800/50 rounded">
        <p className="text-[9px] text-stone-500">
          Maine is generated by Ukkos relaxing at The Spa. Higher Social stat = more Maine!
        </p>
      </div>
    </div>
  );
}
