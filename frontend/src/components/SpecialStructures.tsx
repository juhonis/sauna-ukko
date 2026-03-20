import { useGameStore } from '../store/useGameStore';
import { SPECIAL_BUILDING_BLUEPRINTS } from '../types/saunaBlueprints';
import { SaunaBuilding } from './SaunaBulding/SaunaBuilding';

export function SpecialStructures() {
	const { loyly, specialBuildings, buildingBlueprint, setBuildingBlueprint } = useGameStore();

	const handleBuildingClick = (blueprintKey: string) => {
		// Toggle selection
		if (buildingBlueprint === blueprintKey) {
			setBuildingBlueprint(null);
		} else {
            const bp = SPECIAL_BUILDING_BLUEPRINTS[blueprintKey];
            if (bp && loyly >= bp.cost) {
                setBuildingBlueprint(blueprintKey);
            }
		}
	};

	const canAfford = (cost: number) => loyly >= cost;

	return (
		<div className='scale-90'>
			<div className="w-full min-h-full flex flex-col items-center justify-center space-y-4">
				<div className="w-full space-y-2">
					{/* Header */}
					<div className="flex justify-between items-center border-b border-stone-800 pb-1">
						<p className="text-xs text-stone-400">
							Löyly: <span className="text-amber-100 font-black">{Math.floor(loyly)}</span>
						</p>
						<p className="text-[10px] text-stone-500 uppercase font-black">
							Special Units: {specialBuildings.length}
						</p>
					</div>

                    {/* Special Buildings Grid */}
                    <div className="grid grid-cols-3 gap-2">
                        {Object.entries(SPECIAL_BUILDING_BLUEPRINTS).map(([key, bp]) => {
                            const affordable = canAfford(bp.cost);
                            const isSelected = buildingBlueprint === key;
                            const alreadyBuilt = specialBuildings.some(sb => sb.blueprintKey === key);

                            return (
                                <button
                                    key={key}
                                    onClick={() => handleBuildingClick(key)}
                                    disabled={!affordable || alreadyBuilt}
                                    className={`relative p-3 rounded border transition-all text-left ${
                                        isSelected
                                            ? 'bg-purple-900/30 border-purple-500 ring-1 ring-purple-500/50'
                                            : (affordable && !alreadyBuilt)
                                                ? 'bg-stone-900 border-stone-700 hover:border-stone-600'
                                                : 'bg-stone-950/50 border-stone-800 opacity-50 cursor-not-allowed'
                                    }`}
                                >
                                    <div className="aspect-[2/1] bg-black/40 rounded border border-stone-800 overflow-hidden relative mb-1">
                                        <div className="absolute inset-0.5">
                                            <SaunaBuilding
                                                visual={bp.visual}
                                                isHot={true}
                                                isSelected={false}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <span className="text-base">{bp.icon}</span>
                                        <h3 className="font-black text-[11px] text-stone-200 uppercase truncate flex-1 leading-tight">
                                            {bp.name}
                                        </h3>
                                    </div>
                                    <p className="text-[12px] text-stone-500 mb-1  leading-tight">
                                        {bp.description}
                                    </p>
                                    
                                    <p className={`text-[9px] font-black ${alreadyBuilt ? 'text-stone-600' : affordable ? 'text-purple-400' : 'text-red-500'}`}>
                                        {alreadyBuilt ? 'BUILT' : bp.cost === 0 ? 'FREE' : bp.cost.toLocaleString()}
                                    </p>

                                    {isSelected && (
                                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-purple-500 rounded-full flex items-center justify-center shadow-lg z-10">
                                            <span className="text-[7px] text-white font-black">✓</span>
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>

					{/* Instructions */}
					{buildingBlueprint && SPECIAL_BUILDING_BLUEPRINTS[buildingBlueprint] && (
						<div className="text-center py-1 bg-purple-900/10 border border-purple-800/30 rounded animate-pulse">
							<p className="text-[8px] text-purple-400 font-bold uppercase tracking-widest">
								Place Special Building on Map
							</p>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
