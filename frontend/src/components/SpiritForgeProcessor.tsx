import { useEffect, useState } from "react";
import { useGameStore } from "../store/useGameStore";
import { UkkoAvatar } from "./UkkoAvatar";

interface ProcessingUkko {
	id: string;
	startTime: number;
}

interface SpiritForgeProcessorProps {
	forgeId: string;
	slotCount: number;
}

export function SpiritForgeProcessor({
	forgeId,
	slotCount,
}: SpiritForgeProcessorProps) {
	const { ukkos, specialBuildings, addHenki, removeUkko } = useGameStore();
	const [processingUkkos, setProcessingUkkos] = useState<ProcessingUkko[]>(
		[],
	);

	// Get the Spirit Forge and ukkos in it
	const spiritForge = specialBuildings.find((sb) => sb.id === forgeId);
	const ukkosInForge = ukkos.filter((u) => u.locationId === forgeId);

	useEffect(() => {
		if (!spiritForge) return;

		// Check for new dead ukkos that should start processing
		const deadUkkosInForge = ukkosInForge.filter(
			(u) =>
				u.status === "dead" &&
				!processingUkkos.some((p) => p.id === u.id),
		);

		// Check for ukkos that finished processing (5 seconds elapsed)
		const now = Date.now();
		const completedUkkos = processingUkkos.filter((p) => {
			const elapsed = now - p.startTime;
			return elapsed >= 5000; // 5 seconds
		});

		// Process completed ukkos
		completedUkkos.forEach((completed) => {
			const ukko = ukkos.find((u) => u.id === completed.id);
			if (ukko && ukko.status === "dead") {
				addHenki(1);
				removeUkko(ukko.id);
			}
		});

		// Remove completed from processing list
		if (completedUkkos.length > 0) {
			setProcessingUkkos((prev) =>
				prev.filter((p) => !completedUkkos.some((c) => c.id === p.id)),
			);
		}

		// Add new dead ukkos to processing (if slots available)
		const availableSlots = slotCount - processingUkkos.length;
		if (deadUkkosInForge.length > 0 && availableSlots > 0) {
			const newUkkos = deadUkkosInForge
				.slice(0, availableSlots)
				.map((u) => ({ id: u.id, startTime: now }));

			if (newUkkos.length > 0) {
				setProcessingUkkos((prev) => [...prev, ...newUkkos]);
			}
		}
	}, [
		ukkosInForge,
		processingUkkos,
		spiritForge,
		addHenki,
		removeUkko,
		slotCount,
		ukkos,
	]);

	if (!spiritForge || processingUkkos.length === 0) return null;

	return (
		<div className="absolute inset-0 pointer-events-none z-30">
			{/* Processing indicators */}
			{processingUkkos.map((processing, index) => {
				const ukko = ukkos.find((u) => u.id === processing.id);
				if (!ukko) return null;

				const elapsed = Date.now() - processing.startTime;
				const progress = Math.min((elapsed / 5000) * 100, 100);
				const slotIndex = ukko.hotSlotIndex ?? index;

				// Position based on slot index (2x2 grid for Spirit Forge)
				const col = slotIndex % 2;
				const row = Math.floor(slotIndex / 2);
				const left = `${25 + col * 50}%`;
				const top = `${25 + row * 50}%`;

				return (
					<div
						key={processing.id}
						className="absolute transform -translate-x-1/2 -translate-y-1/2"
						style={{ left, top }}
					>
						{/* Avatar */}
						<div className="relative">
							<UkkoAvatar
								appearance={ukko.appearance}
								status="dead"
								size={3}
							/>
							{/* Fire animation around avatar */}
							<div
								className="absolute inset-[-4px] animate-spin"
								style={{ animationDuration: "1s" }}
							>
								<div className="absolute -top-1 left-1/2 -translate-x-1/2 text-purple-500 text-lg animate-pulse">
									🔥
								</div>
								<div
									className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-purple-500 text-lg animate-pulse"
									style={{ animationDelay: "0.2s" }}
								>
									🔥
								</div>
								<div
									className="absolute left-[-4px] top-1/2 -translate-y-1/2 text-purple-500 text-lg animate-pulse"
									style={{ animationDelay: "0.4s" }}
								>
									🔥
								</div>
								<div
									className="absolute right-[-4px] top-1/2 -translate-y-1/2 text-purple-500 text-lg animate-pulse"
									style={{ animationDelay: "0.6s" }}
								>
									🔥
								</div>
							</div>
							{/* Progress bar */}
							<div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-10 h-1 bg-stone-800 rounded-full overflow-hidden border border-stone-700">
								<div
									className="h-full bg-gradient-to-r from-purple-600 to-amber-500 transition-all"
									style={{ width: `${progress}%` }}
								/>
							</div>
							{/* "Forging" text */}
							<div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
								<span className="text-[7px] font-black text-purple-400 uppercase tracking-wider animate-pulse">
									Forging...
								</span>
							</div>
						</div>
					</div>
				);
			})}
		</div>
	);
}
