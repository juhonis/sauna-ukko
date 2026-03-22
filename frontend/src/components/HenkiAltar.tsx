import { useGameStore } from "../store/useGameStore";

const HENKI_TIERS = [
	{
		level: 0,
		name: "Tier 0",
		tempBonus: 0,
		costMultiplier: 1,
		description: "Starting point",
	},
	{
		level: 1,
		name: "Tier I",
		tempBonus: 50,
		costMultiplier: 5,
		description: "Awakened spirits",
	},
	{
		level: 2,
		name: "Tier II",
		tempBonus: 100,
		costMultiplier: 10,
		description: "Ascended power",
	},
	{
		level: 3,
		name: "Tier III",
		tempBonus: 150,
		costMultiplier: 20,
		description: "Eternal flame",
	},
];

const UPGRADE_COST = 500;

export function HenkiAltar() {
	const { henki, henkiTier, upgradeHenkiTier } = useGameStore();

	const currentTier = HENKI_TIERS[henkiTier];
	const nextTier = HENKI_TIERS[henkiTier + 1];
	const canUpgrade = henkiTier < 3 && henki >= UPGRADE_COST;
	const isMaxTier = henkiTier >= 3;

	return (
		<div className="mb-4 p-3 bg-gradient-to-br from-purple-950/50 via-stone-900/80 to-purple-950/50 border border-purple-800/40 rounded-lg shadow-lg shadow-purple-900/20">
			{/* Header */}
			<div className="flex items-center justify-between mb-3">
				<div className="flex items-center gap-2">
					<span className="text-lg">👻</span>
					<div>
						<h3 className="text-[11px] font-black text-purple-300 uppercase tracking-wider">
							Henki Altar
						</h3>
						<p className="text-[9px] text-purple-400/70">
							{currentTier.description}
						</p>
					</div>
				</div>
				<div className="text-right">
					<p className="text-[10px] text-purple-300">
						<span className="text-purple-400">Henki:</span>{" "}
						<span className="font-black">{Math.floor(henki)}</span>
					</p>
					<p className="text-[9px] text-purple-400/70">
						Current: {currentTier.name}
					</p>
				</div>
			</div>

			{/* Tier Progress */}
			<div className="flex items-center gap-1 mb-3">
				{HENKI_TIERS.map((tier, index) => (
					<div
						key={tier.level}
						className={`flex-1 h-1.5 rounded-full transition-all ${
							index <= henkiTier
								? "bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]"
								: "bg-stone-800"
						}`}
					/>
				))}
			</div>

			{/* Current Bonuses */}
			<div className="grid grid-cols-2 gap-2 mb-3 text-[10px]">
				<div className="bg-stone-950/60 rounded px-2 py-1.5 border border-purple-900/30">
					<p className="text-purple-400/70 mb-0.5">Temp Bonus</p>
					<p className="text-purple-200 font-black">
						+{currentTier.tempBonus}°C
					</p>
				</div>
				<div className="bg-stone-950/60 rounded px-2 py-1.5 border border-purple-900/30">
					<p className="text-purple-400/70 mb-0.5">Cost Multiplier</p>
					<p className="text-purple-200 font-black">
						×{currentTier.costMultiplier}
					</p>
				</div>
			</div>

			{/* Upgrade Button */}
			{!isMaxTier ? (
				<button
					onClick={upgradeHenkiTier}
					disabled={!canUpgrade}
					className={`w-full py-2 px-3 rounded border transition-all text-[11px] font-black uppercase tracking-wider ${
						canUpgrade
							? "bg-purple-900/40 border-purple-600 text-purple-200 hover:bg-purple-900/60 hover:border-purple-500 hover:shadow-[0_0_12px_rgba(168,85,247,0.3)]"
							: "bg-stone-900/50 border-stone-800 text-stone-600 cursor-not-allowed"
					}`}
				>
					{canUpgrade ? (
						<span className="flex items-center justify-center gap-2">
							<span>Upgrade to {nextTier.name}</span>
							<span className="text-purple-400">•</span>
							<span>{UPGRADE_COST} Henki</span>
						</span>
					) : (
						<span>Need {UPGRADE_COST} Henki</span>
					)}
				</button>
			) : (
				<div className="w-full py-2 px-3 rounded border border-purple-800/50 bg-purple-950/30 text-center">
					<span className="text-[11px] font-black text-purple-400 uppercase tracking-wider">
						✨ Maximum Ascension Reached ✨
					</span>
				</div>
			)}

			{/* Next Tier Preview */}
			{nextTier && (
				<div className="mt-3 pt-3 border-t border-purple-900/30">
					<p className="text-[9px] text-purple-400/70 uppercase tracking-wider mb-1">
						Next: {nextTier.name}
					</p>
					<div className="flex gap-3 text-[10px]">
						<span className="text-purple-300">
							Temp:{" "}
							<span className="text-purple-200 font-bold">
								+{nextTier.tempBonus}°C
							</span>
						</span>
						<span className="text-purple-300">
							Costs:{" "}
							<span className="text-purple-200 font-bold">
								×{nextTier.costMultiplier}
							</span>
						</span>
					</div>
				</div>
			)}
		</div>
	);
}
