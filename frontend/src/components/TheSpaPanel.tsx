import { getSpaMaineRate } from "../engine/spa";
import { type Sauna, type Ukko } from "../types/game";

interface TheSpaPanelProps {
	sauna: Sauna;
	ukkos: Ukko[];
}

export function TheSpaPanel({ sauna, ukkos }: TheSpaPanelProps) {
	const ukkosInHeat = ukkos.filter(
		(u) => u.locationId === sauna.id && u.hotSlotIndex !== null,
	);
	const currentMaineRate = getSpaMaineRate(ukkosInHeat);

	return (
		<div className="absolute left-12 top-6 z-30 w-56">
			<div className="bg-stone-900/95 border border-cyan-800/50 rounded-lg p-3 shadow-xl">
				{/* Header */}
				<div className="flex items-center gap-2 mb-3 border-b border-stone-800 pb-2">
					<span className="text-lg">🧖‍♀️</span>
					<h3 className="text-[11px] font-black text-cyan-200 uppercase tracking-wider">
						The Spa
					</h3>
				</div>

				{/* Description */}
				<div className="space-y-3">
					<p className="text-[10px] leading-relaxed text-stone-300 font-medium">
						A luxurious wellness center where Ukkos generate{" "}
						<span className="text-cyan-400 font-black">Maine</span>{" "}
						through social interaction.
					</p>

					<div className="p-2 bg-cyan-950/30 border border-cyan-800/30 rounded space-y-2">
						<div className="flex justify-between items-center">
							<p className="text-[9px] text-cyan-200 font-bold uppercase tracking-tight">
								Maine Generation:
							</p>
							<span className="text-[10px] text-cyan-400 font-black">
								+{currentMaineRate.toFixed(1)}/s
							</span>
						</div>
						<p className="text-[9px] text-stone-400 leading-snug">
							Each active worker generates{" "}
							<span className="text-stone-300">Social / 10</span>{" "}
							Maine per tick, plus SocialMist bonuses.
						</p>
					</div>

					<div className="p-2 bg-stone-950/50 border border-stone-800 rounded space-y-1">
						<p className="text-[9px] text-stone-500 font-bold uppercase tracking-tight">
							Process Logic:
						</p>
						<p className="text-[10px] text-stone-400 leading-snug">
							1. Ukkos lose{" "}
							<span className="text-red-500 font-bold">
								{sauna.spaState?.hasMassageTherapy ? 1 : 2}{" "}
								HP/tick
							</span>{" "}
							in Hot Seats.
						</p>
						<p className="text-[10px] text-stone-400 leading-snug">
							2. At <span className="text-red-400">10 HP</span>,
							they stop working and wait for a cooling seat.
						</p>
						<p className="text-[10px] text-stone-400 leading-snug">
							3.{" "}
							<span className="text-cyan-400 font-bold">
								5s shared recovery
							</span>{" "}
							restores full HP. Workers regain{" "}
							{sauna.staminaRegen} stamina per tick on the bench
							before trait bonuses. Recovered workers swap with
							waiting workers.
						</p>
					</div>
				</div>

				{/* Footer/Status */}
				<div className="mt-4 pt-2 border-t border-stone-800 text-center">
					<span className="inline-flex items-center gap-1.5 px-2 py-1 bg-stone-950 rounded-full text-[8px] font-black text-cyan-500 uppercase border border-cyan-900/30">
						<span className="w-1 h-1 bg-cyan-500 rounded-full animate-pulse" />
						{currentMaineRate > 0
							? "Reputation Rising"
							: "No active workers"}
					</span>
				</div>
			</div>
		</div>
	);
}
