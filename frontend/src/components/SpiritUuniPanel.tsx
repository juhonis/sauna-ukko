import { type Sauna } from "../types/game";

interface SpiritUuniPanelProps {
	sauna: Sauna;
}

export function SpiritUuniPanel({ sauna }: SpiritUuniPanelProps) {
	return (
		<div className="absolute left-12 top-6 z-30 w-56">
			<div className="bg-stone-900/95 border border-purple-800/50 rounded-lg p-3 shadow-xl">
				{/* Header */}
				<div className="flex items-center gap-2 mb-3 border-b border-stone-800 pb-2">
					<span className="text-lg">⚒️</span>
					<h3 className="text-[11px] font-black text-purple-200 uppercase tracking-wider">
						Spirit Uuni
					</h3>
				</div>

				{/* Description */}
				<div className="space-y-3">
					<p className="text-[10px] leading-relaxed text-stone-300 font-medium">
						A mystical furnace burning at a constant{" "}
						<span className="text-orange-400 font-bold">
							1,000°C
						</span>
						.
					</p>

					<div className="p-2 bg-purple-950/30 border border-purple-800/30 rounded space-y-2">
						<p className="text-[9px] text-purple-200 font-bold uppercase tracking-tight">
							The Forging Ritual:
						</p>
						<p className="text-[10px] text-stone-400 leading-snug">
							Drag dead ukkos here for them to release{" "}
							<span className="text-amber-400 font-bold">
								Sisu
							</span>{" "}
							and gain{" "}
							<span className="text-cyan-400 font-bold">
								Henki
							</span>
							.
						</p>
					</div>

					<div className="flex items-center gap-2 px-2 py-1.5 bg-stone-950/50 rounded border border-stone-800">
						<span className="text-xs">✨</span>
						<p className="text-[9px] text-stone-500 uppercase font-black tracking-widest">
							+1 Henki per Soul
						</p>
					</div>
				</div>

				{/* Footer/Status */}
				<div className="mt-4 pt-2 border-t border-stone-800 text-center">
					<span className="inline-flex items-center gap-1.5 px-2 py-1 bg-stone-950 rounded-full text-[8px] font-black text-purple-500 uppercase border border-purple-900/30">
						<span className="w-1 h-1 bg-purple-500 rounded-full animate-pulse" />
						Awaiting Offerings
					</span>
				</div>
			</div>
		</div>
	);
}
