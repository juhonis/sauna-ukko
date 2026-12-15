import {
	calculateLoylyDistribution,
	getMaineMultiplier,
	getRemainingSteam,
} from "../engine/calculations";
import { useGameStore } from "../store/useGameStore";
import { type Sauna, type Ukko } from "../types/game";

interface SaunaStatsPanelProps {
	sauna: Sauna;
	ukkos: Ukko[];
}

export function SaunaStatsPanel({ sauna, ukkos }: SaunaStatsPanelProps) {
	const multiplier = useGameStore((state) => getMaineMultiplier(state.maine));
	const activeUkkos = ukkos.filter(
		(u) => u.locationId === sauna.id && u.status === "in_sauna",
	);
	const totalUkkoPower = activeUkkos.reduce(
		(acc, u) => acc + (1 + u.wisdom * 0.03),
		0,
	);
	const avgSocial =
		activeUkkos.length > 0
			? activeUkkos.reduce((acc, u) => acc + u.social, 0) /
				activeUkkos.length
			: 0;

	let socialMult = 1.0;
	if (avgSocial > 7) socialMult = 1.2;
	else if (avgSocial < 3) socialMult = 0.8;

	const heatMult = sauna.currentTemp / 50;
	const tickLoyly = calculateLoylyDistribution(
		sauna,
		activeUkkos,
		"tick",
	).totalLoyly;
	const burstLoyly = calculateLoylyDistribution(
		sauna,
		activeUkkos,
		"throw",
	).totalLoyly;

	const stats = [
		{
			label: "Throw now",
			value: (burstLoyly * multiplier).toFixed(1),
			unit: "Löyly",
			color: "text-amber-400",
		},
		{
			label: "Next steam tick",
			value: (tickLoyly * multiplier).toFixed(1),
			unit: "Löyly",
			color: "text-amber-300",
		},
		{
			label: "Steam left",
			value: getRemainingSteam(sauna),
			unit: "s",
			color: "text-cyan-400",
		},
		{
			label: "Ukkos",
			value: activeUkkos.length,
			unit: "Active",
			color: "text-stone-300",
		},
		{
			label: "Power",
			value: totalUkkoPower.toFixed(1),
			unit: "Total",
			color: "text-purple-400",
		},
		{
			label: "Social",
			value: avgSocial.toFixed(1),
			unit: `(${socialMult}x)`,
			color:
				avgSocial > 7
					? "text-green-400"
					: avgSocial < 3
						? "text-red-400"
						: "text-stone-400",
		},
		{
			label: "Heat",
			value: heatMult.toFixed(1),
			unit: "x",
			color:
				heatMult > 1.5
					? "text-red-400"
					: heatMult > 1
						? "text-orange-400"
						: "text-stone-400",
		},
	];

	return (
		<div className="w-40 flex-shrink-0 bg-stone-950/90 border-2 border-stone-800 rounded-lg p-3 flex flex-col">
			<h3 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-3 border-b border-stone-800 pb-2 text-center">
				Stats
			</h3>

			<div className="space-y-2 flex-1">
				{stats.map((stat) => (
					<div key={stat.label} className="flex flex-col">
						<span className="text-[8px] uppercase text-stone-600 font-bold tracking-wider">
							{stat.label}
						</span>
						<div className="flex items-baseline gap-1">
							<span
								className={`text-sm font-black ${stat.color}`}
							>
								{stat.value}
							</span>
							{stat.unit && (
								<span className="text-[8px] text-stone-500 uppercase">
									{stat.unit}
								</span>
							)}
						</div>
					</div>
				))}
			</div>

			{/* Status Indicator */}
			<div className="mt-3 pt-2 border-t border-stone-800">
				<div
					className={`text-[9px] font-black uppercase tracking-wider text-center py-1 rounded ${
						sauna.loylyTicksLeft > 0
							? "bg-amber-900/30 text-amber-400 border border-amber-700/50"
							: "bg-stone-900 text-stone-600"
					}`}
				>
					{sauna.loylyTicksLeft > 0 ? "🔥 Steaming" : "❄️ Idle"}
				</div>
			</div>
		</div>
	);
}
