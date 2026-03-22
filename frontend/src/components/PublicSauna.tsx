import { useState, useEffect } from "react";
import { useGameStore } from "../store/useGameStore";
import { UkkoAvatar } from "./UkkoAvatar";
import {
	DRAFT_COSTS,
	DRAFT_PRESTIGE_COST,
	ROMAN_NUMERALS,
} from "../constants/game";

export function PublicSauna() {
	const {
		draftBoard,
		refreshDraft,
		claimDraftUkko,
		sisu,
		freeVolunteerRolls,
		draftPrestigeLevel,
		upgradeDraftPrestige,
		hasDiscoveredPrestige,
		discoverPrestige,
	} = useGameStore();

	const [showPrestigeConfirm, setShowPrestigeConfirm] = useState(false);

	const rarityColors = {
		Common: "text-stone-400",
		Rare: "text-blue-400",
		Epic: "text-purple-400",
		Legendary: "text-amber-500 font-black tracking-widest animate-pulse",
	};

	// Calculate prestiged costs
	const getPrestigedCost = (baseCost: number) => {
		return Math.floor(baseCost * Math.pow(5, draftPrestigeLevel));
	};

	const costs = {
		Volunteer: getPrestigedCost(DRAFT_COSTS.Volunteer),
		Hero: getPrestigedCost(DRAFT_COSTS.Hero),
		Legend: getPrestigedCost(DRAFT_COSTS.Legend),
		Grandmaster: getPrestigedCost(DRAFT_COSTS.Grandmaster),
	};

	// Get tier name with Roman numeral
	const getTierName = (tier: string) => {
		const numeral =
			ROMAN_NUMERALS[draftPrestigeLevel] || `(${draftPrestigeLevel})`;
		if (draftPrestigeLevel === 0) return tier;
		return `${tier} ${numeral}`;
	};

	// Calculate prestige cost
	const prestigeCost = DRAFT_PRESTIGE_COST * Math.pow(5, draftPrestigeLevel);
	const canPrestige = sisu >= prestigeCost;

	// Discovery logic: once sisu hits 1,000 (Grandmaster cost), it stays visible forever
	useEffect(() => {
		if (sisu >= 1000 && !hasDiscoveredPrestige) {
			discoverPrestige();
		}
	}, [sisu, hasDiscoveredPrestige, discoverPrestige]);

	const isPrestigeVisible = hasDiscoveredPrestige || draftPrestigeLevel > 0;

	const handlePrestige = () => {
		if (!canPrestige) return;
		setShowPrestigeConfirm(true);
	};

	const confirmPrestige = () => {
		upgradeDraftPrestige();
		setShowPrestigeConfirm(false);
	};

	return (
		<div className="scale-90">
			<section className="flex flex-col justify-start w-full box-border bg-stone-900/50 p-6 rounded-xl border-0 border-stone-800 shadow-inner">
				{/* Header with Prestige Info */}
				<div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-1 pb-4 border-0 border-stone-800">
					<div className="flex flex items-start gap-4">
						<div className="flex flex-col items-center">
							<h2 className="text-2xl font-black text-amber-50 uppercase tracking-tighter">
								Public Sauna Board
							</h2>
							{draftPrestigeLevel > 0 && (
								<p className="text-sm text-amber-400 font-bold mt-1">
									Prestige Level{" "}
									{ROMAN_NUMERALS[draftPrestigeLevel]}
									<span className="text-stone-500 ml-2">
										(+{draftPrestigeLevel * 25}% Stats)
									</span>
								</p>
							)}
						</div>
						{/* Prestige Button */}
						{isPrestigeVisible && (
							<div className="group relative cursor-help">
								<button
									onClick={handlePrestige}
									disabled={!canPrestige}
									className={`px-4 py-2 text-[10px] font-black uppercase rounded transition-all border shadow-[0_2px_0_rgba(0,0,0,0.3)] active:translate-y-[2px] active:shadow-none flex flex-col items-center
										${
											canPrestige
												? "bg-purple-900 hover:bg-purple-800 text-purple-100 border-purple-700"
												: "bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed"
										}
									`}
								>
									<div className="flex items-center gap-1">
										<span>Prestige</span>
										<span className="text-[8px] opacity-80">
											{prestigeCost.toLocaleString()} Sisu
										</span>
									</div>
								</button>
								{/* Prestige Tooltip */}
								<div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-64 px-3 py-2 bg-stone-900 border border-purple-700 rounded text-[11px] font-bold text-stone-300 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl leading-tight text-center">
									{draftPrestigeLevel === 0 
										? "Unlocks Akkas (Females) and provides +25% Heat Res & HP to all future recruits." 
										: `Increases recruitment stat bonus to +${(draftPrestigeLevel + 1) * 25}%. Costs increase 5x.`}
								</div>
							</div>
						)}
					</div>

					{/* Draft Tier Buttons */}
					<div className="flex gap-2 flex-wrap mb-6">
						{/* Refresh Draft Buttons */}
						<button
							onClick={() => refreshDraft("Volunteer")}
							disabled={
								freeVolunteerRolls === 0 &&
								sisu < costs.Volunteer
							}
							className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all shadow-[0_2px_0_rgb(41,37,36)] active:translate-y-[2px] active:shadow-none ${
								freeVolunteerRolls > 0 ||
								sisu >= costs.Volunteer
									? "bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700"
									: "bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed"
							}`}
						>
							{getTierName("Volunteer")}{" "}
							{freeVolunteerRolls > 0
								? `(${freeVolunteerRolls} Free)`
								: `(${costs.Volunteer})`}
						</button>
						<button
							onClick={() => refreshDraft("Hero")}
							disabled={sisu < costs.Hero}
							className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all border shadow-[0_2px_0_rgba(0,0,0,0.3)] active:translate-y-[2px] active:shadow-none 
								${
									sisu >= costs.Hero
										? "bg-amber-800 hover:bg-amber-700 text-amber-100 border-amber-900"
										: "bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed"
								}
							`}
						>
							{getTierName("Hero")} ({costs.Hero})
						</button>
						<button
							onClick={() => refreshDraft("Legend")}
							disabled={sisu < costs.Legend}
							className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all border shadow-[0_2px_0_rgba(0,0,0,0.3)] active:translate-y-[2px] active:shadow-none 
								${
									sisu >= costs.Legend
										? "bg-purple-900 hover:bg-purple-800 text-purple-100 border-purple-700"
										: "bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed"
								}
							`}
						>
							{getTierName("Legend")} ({costs.Legend})
						</button>
						<button
							onClick={() => refreshDraft("Grandmaster")}
							disabled={sisu < costs.Grandmaster}
							className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all border shadow-[0_2px_0_rgba(0,0,0,0.3)] active:translate-y-[2px] active:shadow-none 
								${
									sisu >= costs.Grandmaster
										? "bg-amber-700 hover:bg-amber-600 text-amber-100 border-amber-500"
										: "bg-stone-800 text-stone-600 border-stone-900 opacity-50 cursor-not-allowed"
								}
							`}
						>
							{getTierName("Grandmaster")} ({costs.Grandmaster})
						</button>
					</div>
				</div>

				{/* Draft Board */}
				<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 min-w-0">
					{draftBoard.length > 0 ? (
						draftBoard.map((ukko, i) => (
							<div
								key={ukko.id}
								className="group relative p-4 bg-stone-950/80 border-2 border-stone-800 rounded-lg overflow-hidden transition-all hover:border-stone-600 hover:bg-stone-900"
							>
								<div className="relative z-10 flex flex-col h-full">
									{/* Header: Name, Gender, Rarity, Archetype */}
									<div className="mb-3 border-b border-stone-800 pb-2">
										<div className="flex items-center gap-2">
											<h4 className="font-black text-lg text-amber-50 leading-tight uppercase tracking-tighter truncate flex-1">
												{ukko.name}
											</h4>
											<span className="text-lg">
												{ukko.gender === "female"
													? "♀"
													: "♂"}
											</span>
										</div>
										<div className="flex justify-between items-center mt-1">
											<p
												className={`text-[9px] uppercase font-bold tracking-widest ${rarityColors[ukko.rarity]}`}
											>
												{ukko.rarity}
											</p>
											<p className="text-[9px] uppercase font-bold text-stone-500 tracking-widest">
												{ukko.archetype}
											</p>
										</div>
									</div>

									{/* Main Content: Avatar + Stats */}
									<div className="flex gap-3 mb-4 flex-1 min-h-0 min-w-0">
										{/* Left: Avatar */}
										<div className="flex-shrink-0">
											<UkkoAvatar
												appearance={ukko.appearance}
												status="idle"
												size={4}
												className="pointer-events-auto"
											/>
										</div>

										{/* Right: Traits + Stats */}
										<div className="flex-1 min-w-0 space-y-2">
											{/* Traits */}
											{ukko.traits.length > 0 && (
												<div className="space-y-0.5">
													<p className="text-[8px] uppercase font-bold text-stone-600 tracking-widest">
														Traits
													</p>
													<div className="flex flex-wrap gap-1">
														{ukko.traits.map(
															(trait) => (
																<span
																	key={trait}
																	className="px-1.5 py-0.5 bg-stone-800 text-stone-400 text-[8px] font-bold uppercase rounded"
																>
																	{trait}
																</span>
															),
														)}
													</div>
												</div>
											)}

											{/* Stats Grid */}
											<div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] font-bold text-stone-500 uppercase tracking-tight">
												<div className="flex justify-between">
													<span>Heat Res</span>
													<span className="text-stone-300">
														{(
															ukko.heatResist *
															100
														).toFixed(0)}
														%
													</span>
												</div>
												<div className="flex justify-between">
													<span>Social</span>
													<span className="text-stone-300">
														{ukko.social}
													</span>
												</div>
												<div className="flex justify-between">
													<span>Alcohol</span>
													<span className="text-stone-300">
														{ukko.alcoholTolerance.toFixed(
															0,
														)}
													</span>
												</div>
												<div className="flex justify-between">
													<span>Wisdom</span>
													<span className="text-stone-300">
														{ukko.wisdom}
													</span>
												</div>
												<div className="flex justify-between">
													<span>Health</span>
													<span className="text-stone-300">
														{Math.floor(
															ukko.maxHealth,
														)}
													</span>
												</div>
												<div className="flex justify-between">
													<span>Stamina</span>
													<span className="text-stone-300">
														{Math.floor(
															ukko.maxStamina,
														)}
													</span>
												</div>
											</div>
										</div>
									</div>

									{/* Recruit Button */}
									<button
										onClick={() => claimDraftUkko(i)}
										className="w-full py-2 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-black uppercase rounded transition-all shadow-[0_3px_0_rgb(6,78,59)] active:translate-y-[2px] active:shadow-none"
									>
										RECRUIT
									</button>
								</div>

								{/* Decorative Icon */}
								<span className="absolute -bottom-2 -right-2 text-4xl opacity-5 transform rotate-12 group-hover:rotate-0 transition-transform duration-500">
									🧖
								</span>
							</div>
						))
					) : (
						<div className="col-span-3 py-12 min-h-[280px] text-center border-2 border-dashed border-stone-800 rounded-xl bg-stone-950/30 flex flex-col items-center justify-center">
							<p className="text-stone-600 font-black uppercase tracking-widest text-sm mb-1">
								Board is empty
							</p>
							<p className="text-stone-700 text-[10px] uppercase font-bold">
								Refresh to see visiting Ukkos.
							</p>
						</div>
					)}
				</div>

				{/* Prestige Confirmation Modal */}
				{showPrestigeConfirm && (
					<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
						<div className="bg-stone-900 border-2 border-purple-700 rounded-lg p-6 max-w-md mx-4 shadow-2xl">
							<h3 className="text-xl font-black text-purple-400 uppercase mb-4">
								Prestige Draft?
							</h3>
							<p className="text-stone-300 mb-4 text-sm">
								This will upgrade all draft tiers to{" "}
								<strong>
									Level{" "}
									{ROMAN_NUMERALS[draftPrestigeLevel + 1]}
								</strong>
								.
							</p>
							<ul className="text-stone-400 text-xs mb-6 space-y-1">
								<li>
									• Cost:{" "}
									<strong className="text-purple-400">
										{prestigeCost.toLocaleString()} Sisu
									</strong>
								</li>
								<li>• Draft costs will increase ×5</li>
								<li>
									• All future Ukkos get{" "}
									<strong className="text-amber-400">
										+25% HEAT RES and HP
									</strong>
								</li>
								<li>• This cannot be undone</li>
							</ul>
							<div className="flex gap-3">
								<button
									onClick={() =>
										setShowPrestigeConfirm(false)
									}
									className="flex-1 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-black uppercase rounded transition-colors"
								>
									Cancel
								</button>
								<button
									onClick={confirmPrestige}
									className="flex-1 py-2 bg-purple-700 hover:bg-purple-600 text-white text-xs font-black uppercase rounded transition-colors"
								>
									Prestige
								</button>
							</div>
						</div>
					</div>
				)}
			</section>
		</div>
	);
}
