import { useGameStore } from "../store/useGameStore";
import {
	SAUNA_BLUEPRINTS,
	getAdjustedSaunaCost,
} from "../types/saunaBlueprints";
import { SaunaBuilding } from "./SaunaBulding/SaunaBuilding";

export function SaunaShop() {
	const {
		loyly,
		saunas,
		buildingBlueprint,
		setBuildingBlueprint,
		henkiTier,
	} = useGameStore();

	const handleSaunaClick = (blueprintKey: string) => {
		const bp = SAUNA_BLUEPRINTS[blueprintKey];
		if (!bp) return;

		const adjustedCost = getAdjustedSaunaCost(bp.cost, henkiTier);

		// Toggle selection
		if (buildingBlueprint === blueprintKey) {
			setBuildingBlueprint(null);
		} else if (loyly >= adjustedCost) {
			setBuildingBlueprint(blueprintKey);
		}
	};

	const canAfford = (baseCost: number) =>
		loyly >= getAdjustedSaunaCost(baseCost, henkiTier);

	return (
		<div className="scale-90">
			<div className="w-full min-h-full flex flex-col items-center justify-center">
				<div className="space-y-2">
					{/* Header */}
					<div className="flex justify-between items-center">
						<p className="text-xs text-stone-400">
							Löyly:{" "}
							<span className="text-amber-100 font-black">
								{Math.floor(loyly)}
							</span>
						</p>
						<p className="text-[12px] text-stone-500 uppercase">
							Saunas: {saunas.length}
						</p>
					</div>

					{/* Sauna Grid - 2 rows */}
					<div className="grid grid-cols-4 gap-2">
						{Object.entries(SAUNA_BLUEPRINTS).map(([key, bp]) => {
							const adjustedCost = getAdjustedSaunaCost(
								bp.cost,
								henkiTier,
							);
							const affordable = canAfford(bp.cost);
							const isSelected = buildingBlueprint === key;

							return (
								<button
									key={key}
									onClick={() => handleSaunaClick(key)}
									disabled={!affordable}
									className={`relative p-1.5 rounded border transition-all text-left ${
										isSelected
											? "bg-amber-900/30 border-amber-500 ring-1 ring-amber-500/50"
											: affordable
												? "bg-stone-900 border-stone-700 hover:border-stone-600"
												: "bg-stone-950/50 border-stone-800 opacity-50 cursor-not-allowed"
									}`}
								>
									{/* Mini Visual - Even Smaller */}
									<div className="aspect-[2/1] h-15 bg-black/40 rounded border border-stone-800 overflow-hidden relative">
										<div className="absolute inset-0.5">
											<SaunaBuilding
												visual={bp.visual}
												isHot={false}
												isSelected={false}
											/>
										</div>
									</div>

									{/* Name & Icon - Larger Font */}
									<div className="flex items-center gap-1 mb-0.5">
										<span className="text-base">
											{bp.icon}
										</span>
										<h3 className="font-black text-[11px] text-stone-200 uppercase truncate flex-1 leading-tight">
											{bp.name} {bp.visual.width}x
											{bp.visual.height}
										</h3>
									</div>
									<div className="flex items-center gap-3">
										{/* Cost - Larger Font */}
										<p
											className={`text-[12px] font-black ${affordable ? "text-amber-400" : "text-red-500"}`}
										>
											{adjustedCost.toLocaleString()}{" "}
											Löyly
											{henkiTier > 0 && (
												<span className="text-[9px] text-purple-400 ml-1">
													×{[1, 5, 10, 20][henkiTier]}
												</span>
											)}
										</p>

										{/* Quick Stats - Larger Font */}
										<div className="flex gap-1.5 mt-1 text-[12px] text-white-500">
											<span>{bp.baseSlots}👤</span>
											<span>
												Max Temp:{" "}
												{bp.baseMaxTemp +
													[0, 50, 100, 150][
														henkiTier
													]}
												°
											</span>
										</div>

										{/* Selected Indicator */}
										{isSelected && (
											<div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center shadow-lg">
												<span className="text-[10px] text-white font-black">
													✓
												</span>
											</div>
										)}
									</div>
								</button>
							);
						})}
					</div>

					{/* Instructions */}
					{buildingBlueprint && (
						<div className="text-center py-2 bg-amber-900/20 border border-amber-800/50 rounded">
							<p className="text-[10px] text-amber-400 font-bold">
								Click on the Village Map to place your sauna
							</p>
							<p className="text-[8px] text-stone-500 mt-0.5">
								Press ESC or click here to cancel
							</p>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
