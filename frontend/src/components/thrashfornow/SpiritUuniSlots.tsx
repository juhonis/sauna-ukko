import { useDroppable } from "@dnd-kit/core";

interface SpiritUuniSlotsProps {
	uuniId: string;
	slotCount: number;
	cellSize: number;
	gap: number;
}

export function SpiritUuniSlots({
	uuniId,
	slotCount,
	cellSize,
	gap,
}: SpiritUuniSlotsProps) {
	// Create slots for Spirit Uuni
	return (
		<>
			{Array.from({ length: slotCount }).map((_, slotIndex) => (
				<SpiritUuniSlot
					key={slotIndex}
					uuniId={uuniId}
					slotIndex={slotIndex}
					cellSize={cellSize}
					gap={gap}
					totalSlots={slotCount}
				/>
			))}
		</>
	);
}

interface SpiritUuniSlotProps {
	uuniId: string;
	slotIndex: number;
	cellSize: number;
	gap: number;
	totalSlots: number;
}

function SpiritUuniSlot({
	uuniId,
	slotIndex,
	cellSize,
	gap,
	totalSlots,
}: SpiritUuniSlotProps) {
	const { setNodeRef, isOver } = useDroppable({
		id: `sauna:${uuniId}:hot:${slotIndex}`,
	});

	// Position slots in a grid within the 2x2 Spirit Uuni
	const cols = 2;
	const rows = Math.ceil(totalSlots / cols);
	const col = slotIndex % cols;
	const row = Math.floor(slotIndex / cols);

	// Calculate position as percentage within the building
	const leftPercent = 25 + col * 50;
	const topPercent = 25 + row * 50;

	return (
		<div
			ref={setNodeRef}
			className={`absolute rounded-sm transition-all cursor-pointer ${
				isOver
					? "bg-purple-500/40 border-2 border-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.6)]"
					: "border border-purple-500/30 hover:bg-purple-500/20 hover:border-purple-400/50"
			}`}
			style={{
				width: `${cellSize * 0.6}px`,
				height: `${cellSize * 0.6}px`,
				left: `${leftPercent}%`,
				top: `${topPercent}%`,
				transform: "translate(-50%, -50%)",
				zIndex: 25,
			}}
			title={`Slot ${slotIndex + 1}`}
		/>
	);
}
