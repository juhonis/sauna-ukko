import { useState, useRef, useCallback, useEffect, memo } from "react";
import { useDroppable } from "@dnd-kit/core";
import { useGameStore } from "../store/useGameStore";
import { Yard } from "./Yard";
import {
	SAUNA_BLUEPRINTS,
	SPECIAL_BUILDING_BLUEPRINTS,
} from "../types/saunaBlueprints";
import { SaunaBuilding } from "./SaunaBulding/SaunaBuilding";
import { VILLAGE_MAP_CONFIG } from "../constants/game";
import { SpiritUuniProcessor } from "./SpiritUuniProcessor";
import { SpaProcessor } from "./SpaProcessor";

interface VillageMapProps {
	isDragging?: boolean;
}

const HOVER_DELAY_MS = 300; // 300ms delay before auto-selecting

// Droppable wrapper component for buildings
interface DroppableBuildingProps {
	id: string;
	hasAvailableSlot: boolean;
	isDragging: boolean;
	children: React.ReactNode;
	className?: string;
	style?: React.CSSProperties;
	onClick?: (e: React.MouseEvent) => void;
	onHoverChange?: (isOver: boolean) => void;
	registerBuildingPosition: (
		id: string,
		rect: { left: number; top: number; width: number; height: number },
	) => void;
	unregisterBuildingPosition: (id: string) => void;
}

const DroppableBuilding = memo(function DroppableBuilding({
	id,
	hasAvailableSlot,
	isDragging,
	children,
	className = "",
	style,
	onClick,
	onHoverChange,
	registerBuildingPosition,
	unregisterBuildingPosition,
}: DroppableBuildingProps) {
	const { setNodeRef, isOver } = useDroppable({
		id,
		disabled: !isDragging,
	});

	// Report hover state changes back to parent
	useEffect(() => {
		if (isDragging) {
			onHoverChange?.(isOver);
		}
	}, [isOver, isDragging, onHoverChange]);

	const isOverClass = isOver
		? hasAvailableSlot
			? "ring-2 ring-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.5)] scale-[1.02]"
			: "ring-2 ring-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]"
		: "";

	// Memoized combined ref handler for droppable + position registration
	const combinedRef = useCallback(
		(node: HTMLDivElement | null) => {
			// Set droppable ref
			setNodeRef(node);

			// Register building position for hover detection
			if (node) {
				const rect = node.getBoundingClientRect();
				const parentRect = node.parentElement?.getBoundingClientRect();
				if (parentRect) {
					registerBuildingPosition(id, {
						left: rect.left - parentRect.left,
						top: rect.top - parentRect.top,
						width: rect.width,
						height: rect.height,
					});
				}
			} else {
				unregisterBuildingPosition(id);
			}
		},
		[id, setNodeRef, registerBuildingPosition, unregisterBuildingPosition],
	);

	return (
		<div
			ref={combinedRef}
			className={`${className} ${isOverClass} transition-all duration-150`}
			style={style}
			onClick={onClick}
		>
			{children}
			{isOver && !hasAvailableSlot && (
				<div className="absolute inset-0 flex items-center justify-center pointer-events-none">
					<span className="bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded shadow-xl animate-pulse">
						FULL
					</span>
				</div>
			)}
		</div>
	);
});

export function VillageMap({ isDragging = false }: VillageMapProps) {
	const {
		saunas,
		specialBuildings,
		ukkos,
		selectedSaunaId,
		selectSauna,
		buildingBlueprint,
		purchaseSauna,
		purchaseSpecialBuilding,
		villageGridCols,
	} = useGameStore();

	// Track where the mouse is
	const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(
		null,
	);

	// Refs for hover selection logic
	const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const activeHoverIdRef = useRef<string | null>(null);

	// Ref for the grid container
	const containerRef = useRef<HTMLDivElement>(null);

	// Track building positions for hit detection
	const buildingPositionsRef = useRef<
		Map<
			string,
			{ left: number; top: number; width: number; height: number }
		>
	>(new Map());

	const registerBuildingPosition = useCallback(
		(
			id: string,
			rect: { left: number; top: number; width: number; height: number },
		) => {
			buildingPositionsRef.current.set(id, rect);
		},
		[],
	);

	const unregisterBuildingPosition = useCallback((id: string) => {
		buildingPositionsRef.current.delete(id);
	}, []);

	const gridHeight = VILLAGE_MAP_CONFIG.ROWS;
	const gridWidth = villageGridCols;
	const cellSize = 36;
	const gap = 18;

	// Clear timeout when dragging stops
	useEffect(() => {
		if (!isDragging) {
			if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
			hoverTimeoutRef.current = null;
			activeHoverIdRef.current = null;
		}
	}, [isDragging]);

	// --- HOVER SELECTION HANDLER ---
	const handleBuildingHoverChange = useCallback(
		(buildingId: string, isOver: boolean) => {
			// If we stopped hovering this building, clear its timeout
			if (!isOver) {
				if (activeHoverIdRef.current === buildingId) {
					if (hoverTimeoutRef.current)
						clearTimeout(hoverTimeoutRef.current);
					hoverTimeoutRef.current = null;
					activeHoverIdRef.current = null;
				}
				return;
			}

			// If we started hovering a new building
			if (isOver) {
				const currentSelectedId =
					useGameStore.getState().selectedSaunaId;
				if (buildingId === currentSelectedId) return;

				// Clear existing timeout
				if (hoverTimeoutRef.current)
					clearTimeout(hoverTimeoutRef.current);

				activeHoverIdRef.current = buildingId;
				hoverTimeoutRef.current = setTimeout(() => {
					if (activeHoverIdRef.current === buildingId) {
						console.log(
							`[VillageMap] Auto-selecting ${buildingId}`,
						);
						selectSauna(buildingId);
					}
				}, HOVER_DELAY_MS);
			}
		},
		[selectSauna],
	);

	// --- GHOST VALIDATION LOGIC ---
	const getGhostStatus = () => {
		if (!buildingBlueprint || !hoverPos)
			return { isValid: false, bp: null };

		const bp = (SAUNA_BLUEPRINTS[buildingBlueprint] ||
			SPECIAL_BUILDING_BLUEPRINTS[buildingBlueprint]) as any;
		if (!bp) return { isValid: false, bp: null };

		const { x, y } = hoverPos;

		if (
			x + bp.visual.width > gridWidth ||
			y + bp.visual.height > gridHeight
		) {
			return { isValid: false, bp };
		}

		const isBlocked = [...saunas, ...specialBuildings].some((s) => {
			return (
				x < s.gridX + s.visual.width &&
				x + bp.visual.width > s.gridX &&
				y < s.gridY + s.visual.height &&
				y + bp.visual.height > s.gridY
			);
		});

		if (SPECIAL_BUILDING_BLUEPRINTS[buildingBlueprint]) {
			const alreadyExists = specialBuildings.some(
				(sb) => sb.blueprintKey === buildingBlueprint,
			);
			if (alreadyExists) return { isValid: false, bp };
		}

		return { isValid: !isBlocked, bp };
	};

	const { isValid, bp } = getGhostStatus();

	const handleCellClick = (x: number, y: number) => {
		if (!buildingBlueprint) return;
		if (SPECIAL_BUILDING_BLUEPRINTS[buildingBlueprint]) {
			purchaseSpecialBuilding(buildingBlueprint, x, y);
		} else {
			purchaseSauna(buildingBlueprint, x, y);
		}
	};

	return (
		<div className="flex h-full gap-2">
			<div className="flex-1 bg-stone-950/80 rounded-lg border-2 border-stone-700 p-2 overflow-auto relative custom-scrollbar flex items-center justify-center">
				<div
					ref={containerRef}
					className="grid relative"
					style={{
						gridTemplateColumns: `repeat(${gridWidth}, ${cellSize}px)`,
						gap: `${gap}px`,
						width: "fit-content",
					}}
				>
					{Array.from({ length: gridHeight * gridWidth }).map(
						(_, i) => {
							const x = i % gridWidth;
							const y = Math.floor(i / gridWidth);
							return (
								<div
									key={`bg-${i}`}
									className="rounded-sm bg-stone-900/60 border border-stone-700/40 hover:bg-stone-800 hover:border-amber-500/30 transition-all cursor-pointer"
									style={{
										width: cellSize,
										height: cellSize,
									}}
									onMouseEnter={() => setHoverPos({ x, y })}
									onClick={() => handleCellClick(x, y)}
								/>
							);
						},
					)}

					{buildingBlueprint && hoverPos && bp && (
						<div
							className={`absolute pointer-events-none z-20 transition-all duration-75
                                ${isValid ? "opacity-60" : "opacity-40 grayscale sepia-[1] hue-rotate-[-50deg] saturate-[5]"}
                            `}
							style={{
								width: `${bp.visual.width * cellSize + (bp.visual.width - 1) * gap}px`,
								height: `${bp.visual.height * cellSize + (bp.visual.height - 1) * gap}px`,
								left: `${hoverPos.x * (cellSize + gap)}px`,
								top: `${hoverPos.y * (cellSize + gap)}px`,
							}}
						>
							<SaunaBuilding
								visual={bp.visual}
								isHot={false}
								isSelected={false}
							/>
							{!isValid && (
								<div className="absolute inset-0 flex items-center justify-center">
									<span className="bg-red-600 text-white text-[7px] font-black px-1 rounded-sm shadow-xl">
										BLOCKED
									</span>
								</div>
							)}
						</div>
					)}

					{saunas.map((sauna) => {
						const widthPx =
							sauna.visual.width * cellSize +
							(sauna.visual.width - 1) * gap;
						const heightPx =
							sauna.visual.height * cellSize +
							(sauna.visual.height - 1) * gap;
						const leftPx = sauna.gridX * (cellSize + gap);
						const topPx = sauna.gridY * (cellSize + gap);

						const isSelected = selectedSaunaId === sauna.id;
						const ukkosInSauna = ukkos.filter(
							(u) => u.locationId === sauna.id,
						);
						const takenHotSlots = ukkosInSauna.filter(
							(u) =>
								u.hotSlotIndex !== null &&
								(u.status === "in_sauna" ||
									u.status === "fainted" ||
									u.status === "dead"),
						).length;
						const hasFainted = ukkosInSauna.some(
							(u) => u.status === "fainted",
						);
						const hasDead = ukkosInSauna.some(
							(u) => u.status === "dead",
						);

						const occupiedHotSlots = new Set(
							ukkosInSauna
								.filter((u) => u.hotSlotIndex !== null)
								.map((u) => u.hotSlotIndex!),
						);
						const hasAvailableSlot =
							occupiedHotSlots.size < sauna.slots;

						return (
							<DroppableBuilding
								key={sauna.id}
								id={`villagemap-sauna:${sauna.id}`}
								hasAvailableSlot={hasAvailableSlot}
								isDragging={isDragging}
								className={`absolute transition-all group z-10 pointer-events-auto
          ${isSelected ? "z-20" : "hover:brightness-110 cursor-pointer"}
          `}
								style={{
									width: `${widthPx}px`,
									height: `${heightPx}px`,
									left: `${leftPx}px`,
									top: `${topPx}px`,
								}}
								onClick={(e) => {
									e.stopPropagation();
									selectSauna(sauna.id);
								}}
								onHoverChange={(isOver) =>
									handleBuildingHoverChange(sauna.id, isOver)
								}
								registerBuildingPosition={
									registerBuildingPosition
								}
								unregisterBuildingPosition={
									unregisterBuildingPosition
								}
							>
								<SaunaBuilding
									visual={sauna.visual}
									isHot={
										sauna.currentTemp > 60 ||
										sauna.loylyTicksLeft > 0
									}
									isSelected={isSelected}
								/>

								<div className="absolute -bottom-4 right-0 flex flex-col-reverse items-end p-1.5">
									<span className="text-[10px] font-black bg-stone-900/90 px-2 py-0.5 rounded border border-stone-700 text-stone-200">
										{sauna.currentTemp.toFixed(1)}°{" "}
										{takenHotSlots}/{sauna.slots}
									</span>
									{hasFainted && (
										<span className="text-[12px] font-bold text-red-500 animate-pulse">
											⚠
										</span>
									)}
									{hasDead && (
										<span className="text-[12px]">💀</span>
									)}
								</div>

								{isSelected && (
									<div className="absolute inset-[-1px] border-2 border-amber-500 rounded-sm shadow-[0_0_15px_rgba(245,158,11,0.4)] pointer-events-none animate-pulse" />
								)}

								<div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-stone-900 border border-stone-700 rounded text-[8px] font-black uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-30 shadow-2xl transition-opacity">
									{sauna.name} (
									{Math.floor(sauna.currentTemp)}°C)
								</div>
							</DroppableBuilding>
						);
					})}

					{specialBuildings.map((building) => {
						const widthPx =
							building.visual.width * cellSize +
							(building.visual.width - 1) * gap;
						const heightPx =
							building.visual.height * cellSize +
							(building.visual.height - 1) * gap;
						const leftPx = building.gridX * (cellSize + gap);
						const topPx = building.gridY * (cellSize + gap);
						const isSelected = selectedSaunaId === building.id;

						const ukkosInBuilding = ukkos.filter(
							(u) => u.locationId === building.id,
						);

						let hasAvailableSlot = false;
						if (building.blueprintKey === "THE_HERITAGE_HUT") {
							const hutState = building.heritageHutState || {
								parentMaleId: null,
								parentFemaleId: null,
							};
							const maleOccupied = ukkosInBuilding.some(
								(u) =>
									u.id === hutState.parentMaleId &&
									u.status !== "dead",
							);
							const femaleOccupied = ukkosInBuilding.some(
								(u) =>
									u.id === hutState.parentFemaleId &&
									u.status !== "dead",
							);
							hasAvailableSlot = !maleOccupied || !femaleOccupied;
						} else {
							const occupiedHotSlots = new Set(
								ukkosInBuilding
									.filter((u) => u.hotSlotIndex !== null)
									.map((u) => u.hotSlotIndex!),
							);
							hasAvailableSlot =
								occupiedHotSlots.size < building.slots;
						}

						return (
							<DroppableBuilding
								key={building.id}
								id={`villagemap-sauna:${building.id}`}
								hasAvailableSlot={hasAvailableSlot}
								isDragging={isDragging}
								className={`absolute transition-all group z-10 pointer-events-auto
            ${isSelected ? "z-20" : "hover:brightness-110 cursor-pointer"}
            `}
								style={{
									width: `${widthPx}px`,
									height: `${heightPx}px`,
									left: `${leftPx}px`,
									top: `${topPx}px`,
								}}
								onClick={(e) => {
									e.stopPropagation();
									selectSauna(building.id);
								}}
								onHoverChange={(isOver) =>
									handleBuildingHoverChange(
										building.id,
										isOver,
									)
								}
								registerBuildingPosition={
									registerBuildingPosition
								}
								unregisterBuildingPosition={
									unregisterBuildingPosition
								}
							>
								<SaunaBuilding
									visual={building.visual}
									isHot={
										building.blueprintKey === "SPIRIT_UUNI"
									}
									isSelected={isSelected}
								/>
								{building.blueprintKey === "SPIRIT_UUNI" && (
									<>
										<SpiritUuniProcessor
											uuniId={building.id}
											slotCount={building.slots}
										/>
									</>
								)}
								{building.blueprintKey === "THE_SPA" && (
									<>
										<SpaProcessor
											spaId={building.id}
											hotSlotCount={building.slots}
											coolingSlotCount={
												building.coolingSlots
											}
										/>
									</>
								)}
								<div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-stone-950/90 border border-stone-700 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest text-amber-500 whitespace-nowrap pointer-events-none">
									{building.icon} {building.name}
								</div>

								{isSelected && (
									<div className="absolute inset-[-1px] border-2 border-amber-500 rounded-sm shadow-[0_0_15px_rgba(245,158,11,0.4)] pointer-events-none animate-pulse" />
								)}
							</DroppableBuilding>
						);
					})}
				</div>
			</div>

			<div className="w-70 flex-shrink-0 border-l border-stone-800 pl-2">
				<Yard />
			</div>
		</div>
	);
}
