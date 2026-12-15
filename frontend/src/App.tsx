import { useState, useEffect } from "react";
import {
	DndContext,
	type DragEndEvent,
	type DragStartEvent,
	useSensor,
	useSensors,
	PointerSensor,
	DragOverlay,
	defaultDropAnimationSideEffects,
	type DropAnimation,
} from "@dnd-kit/core";
import { useGameStore } from "./store/useGameStore";
import { type Ukko } from "./types/game";
import { HUD } from "./components/HUD";
import { SaunaCard } from "./components/SaunaCard";
import { VillageMap } from "./components/VillageMap";
import { UkkoRoster } from "./components/UkkoRoster";
import { DraggableUkko } from "./components/DraggableUkko";
import { YARD_CONFIG, VILLAGE_MAP_CONFIG } from "./constants/game";
import CommerceHub from "./components/CommerceHub";

//prettier
//npx prettier . --write

const dropAnimation: DropAnimation = {
	sideEffects: defaultDropAnimationSideEffects({
		styles: {
			active: {
				opacity: "0.5",
			},
		},
	}),
};

function App() {
	// Hook to check if the storage has finished loading
	const hasHydrated = useGameStore((state) => state.hasHydrated);
	const {
		tick,
		villageGridCols,
		isPaused,
		setPaused,
		saunas,
		specialBuildings,
		selectedSaunaId,
		ukkos,
		updateUkko,
		updateSpecialBuilding,
		versionMismatch,
		setVersionMismatch,
	} = useGameStore();
	const [activeId, setActiveId] = useState<string | null>(null);

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: {
				distance: 8,
			},
		}),
	);

	useEffect(() => {
		if (isPaused) return;
		const interval = setInterval(() => {
			tick();
		}, 1000);

		return () => clearInterval(interval);
	}, [tick, isPaused]);

	// Pause with 'space'
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.code === "Space") {
				// Prevent scrolling when pressing space
				e.preventDefault();
				setPaused(!isPaused);
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isPaused, setPaused]);

	const handleDragStart = (event: DragStartEvent) => {
		setActiveId(event.active.id as string);
	};

	// Helper function to handle yard fallback when no sauna slot available
	const handleYardFallback = (ukkoId: string, ukko: Ukko) => {
		// Stubborn trait check for moving from hot seat
		const isCurrentlyInHotSeat =
			ukko.hotSlotIndex !== null && ukko.status === "in_sauna";
		if (ukko.traits.includes("Stubborn") && isCurrentlyInHotSeat) {
			console.log(
				`[DND] Prevented yard drop: ${ukko.name} is Stubborn and in hot seat.`,
			);
			return;
		}

		const totalCells = YARD_CONFIG.COLS * YARD_CONFIG.ROWS;
		const occupiedPositions = new Set(
			ukkos
				.filter((u) => u.yardPosition !== null)
				.map((u) => u.yardPosition!),
		);

		let yardPosition: number | null = null;
		for (let i = 0; i < totalCells; i++) {
			if (!occupiedPositions.has(i)) {
				yardPosition = i;
				break;
			}
		}

		if (yardPosition === null) {
			console.log(`[DND] Yard is full, cannot place ${ukko.name}.`);
			return;
		}

		const newStatus =
			ukko.status === "dead"
				? "dead"
				: ukko.currentStamina <= 0
					? "fainted"
					: "idle";
		console.log(`[DND] ${ukko.name} moved to yard (slot ${yardPosition})`);
		updateUkko(ukkoId, {
			status: newStatus,
			locationId: null,
			yardPosition,
			hotSlotIndex: null,
			coolSlotIndex: null,
		});
	};

	const handleDragEnd = (event: DragEndEvent) => {
		const { active, over } = event;
		setActiveId(null);

		if (!over) return;

		const ukkoId = active.id as string;
		const ukko = ukkos.find((u) => u.id === ukkoId);
		if (!ukko) return;

		const destination = over.id as string;

		// Handle drops on VillageMap buildings (villagemap-sauna:{id})
		if (destination.startsWith("villagemap-sauna:")) {
			const buildingId = destination.split(":")[1];
			const targetBuilding = [...saunas, ...specialBuildings].find(
				(s) => s.id === buildingId,
			);
			if (!targetBuilding) return;

			// Find first available hot slot
			const ukkosInBuilding = ukkos.filter(
				(u) => u.locationId === buildingId,
			);
			const occupiedHotSlots = new Set(
				ukkosInBuilding
					.filter((u) => u.hotSlotIndex !== null)
					.map((u) => u.hotSlotIndex!),
			);

			// Heritage Hut special handling
			if (targetBuilding.blueprintKey === "THE_HERITAGE_HUT") {
				const hutState = targetBuilding.heritageHutState || {
					parentMaleId: null,
					parentFemaleId: null,
					heirCreated: false,
				};

				// Check gender requirements
				const isMaleSlot = ukko.gender === "male";
				const isFemaleSlot = ukko.gender === "female";

				const maleOccupied = ukkosInBuilding.some(
					(u) =>
						u.id === hutState.parentMaleId && u.status !== "dead",
				);
				const femaleOccupied = ukkosInBuilding.some(
					(u) =>
						u.id === hutState.parentFemaleId && u.status !== "dead",
				);

				// Try to place in appropriate slot
				if (isMaleSlot && !maleOccupied) {
					const { updateSpecialBuilding } = useGameStore.getState();
					updateUkko(ukkoId, {
						status: ukko.status === "dead" ? "dead" : "in_sauna",
						locationId: buildingId,
						yardPosition: null,
						hotSlotIndex: 0,
						coolSlotIndex: null,
					});
					updateSpecialBuilding(buildingId, {
						heritageHutState: {
							...hutState,
							parentMaleId: ukkoId,
						},
					});
					return;
				}
				if (isFemaleSlot && !femaleOccupied) {
					const { updateSpecialBuilding } = useGameStore.getState();
					updateUkko(ukkoId, {
						status: ukko.status === "dead" ? "dead" : "in_sauna",
						locationId: buildingId,
						yardPosition: null,
						hotSlotIndex: 1,
						coolSlotIndex: null,
					});
					updateSpecialBuilding(buildingId, {
						heritageHutState: {
							...hutState,
							parentFemaleId: ukkoId,
						},
					});
					return;
				}
				// No available slot - fallback to yard
				return handleYardFallback(ukkoId, ukko);
			}

			// Soul-Bearer Cabin handling (VillageMap drop)
			if (targetBuilding.blueprintKey === "SOUL_BEARER_CABIN") {
				// Only allow living ukkos
				if (ukko.status === "dead") {
					console.log(
						`[DND] Prevented drop: Cannot place dead ukko as Soul-Bearer.`,
					);
					return;
				}

				// Check if slot is occupied
				if (occupiedHotSlots.has(0)) {
					console.log(
						`[DND] Prevented drop: Soul-Bearer Cabin slot is occupied.`,
					);
					return;
				}

				// Check if there's already a bearer
				const currentBearer = ukkosInBuilding.find(
					(u) => u.hotSlotIndex !== null && u.status !== "dead",
				);
				if (currentBearer) {
					console.log(
						`[DND] Prevented drop: Soul-Bearer Cabin already has a bearer.`,
					);
					return;
				}

				// Place ukko as bearer
				updateUkko(ukkoId, {
					status: "in_sauna",
					locationId: buildingId,
					yardPosition: null,
					hotSlotIndex: 0,
					coolSlotIndex: null,
				});

				// Update cabin state
				const { updateSpecialBuilding } = useGameStore.getState();
				const cabinState = targetBuilding.soulBearerCabinState || {
					bearerId: null,
					lastProcessTime: null,
					processedCount: 0,
				};
				updateSpecialBuilding(buildingId, {
					soulBearerCabinState: { ...cabinState, bearerId: ukkoId },
				});
				return;
			}

			// Regular saunas and other special buildings
			const maxSlots = targetBuilding.slots;
			let availableSlot: number | null = null;

			for (let i = 0; i < maxSlots; i++) {
				if (!occupiedHotSlots.has(i)) {
					availableSlot = i;
					break;
				}
			}

			if (availableSlot !== null) {
				// Stubborn trait check
				const isCurrentlyInHotSeat =
					ukko.hotSlotIndex !== null && ukko.status === "in_sauna";
				if (ukko.traits.includes("Stubborn") && isCurrentlyInHotSeat) {
					console.log(
						`[DND] Prevented drop: ${ukko.name} is Stubborn and in hot seat.`,
					);
					return;
				}

				const status = ukko.status === "dead" ? "dead" : "in_sauna";
				updateUkko(ukkoId, {
					status,
					locationId: buildingId,
					yardPosition: null,
					hotSlotIndex: availableSlot,
					coolSlotIndex: null,
				});
			} else {
				// No available slot - fallback to yard
				return handleYardFallback(ukkoId, ukko);
			}
			return;
		}

		// Destination format: "yard" OR "yard-cell:{index}" OR "sauna:{id}:hot" OR "sauna:{id}:cool"
		if (destination.startsWith("yard-cell:")) {
			const cellIndex = parseInt(destination.split(":")[1], 10);
			const isValidCell = cellIndex >= 0 && cellIndex < 20;

			if (!isValidCell) return;

			// Check if ukko is a locked parent in Heritage Hut FIRST
			const currentBuilding = [...saunas, ...specialBuildings].find(
				(s) => s.id === ukko.locationId,
			);
			if (currentBuilding?.blueprintKey === "THE_HERITAGE_HUT") {
				const hutState = currentBuilding.heritageHutState || {
					parentMaleId: null,
					parentFemaleId: null,
					heirCreated: false,
				};
				const isLockedParent =
					hutState.heirCreated &&
					(ukko.id === hutState.parentMaleId ||
						ukko.id === hutState.parentFemaleId) &&
					ukko.status !== "dead";
				if (isLockedParent) {
					console.log(
						`[DND] Prevented drop: Living parent is locked in Heritage Hut after heir creation.`,
					);
					return;
				}
			}

			// Check if ukko is being moved out of Soul-Bearer Cabin
			if (ukko.locationId) {
				const originBuilding = [...saunas, ...specialBuildings].find(
					(s) => s.id === ukko.locationId,
				);
				if (
					originBuilding?.blueprintKey === "SOUL_BEARER_CABIN" &&
					originBuilding.soulBearerCabinState?.bearerId === ukkoId
				) {
					const cabinState = originBuilding.soulBearerCabinState || {
						bearerId: null,
						lastProcessTime: null,
						processedCount: 0,
					};
					updateSpecialBuilding(originBuilding.id, {
						soulBearerCabinState: { ...cabinState, bearerId: null },
					});
				}
			}

			const isOccupied = ukkos.some(
				(u) => u.yardPosition === cellIndex && u.id !== ukkoId,
			);
			if (isOccupied) {
				console.log(
					`[DND] Prevented drop: Yard cell ${cellIndex} is occupied.`,
				);
				return;
			}

			const newStatus =
				ukko.status === "dead"
					? "dead"
					: ukko.currentStamina <= 0
						? "fainted"
						: "idle";
			console.log(`Ukko status updated ${newStatus}`);
			updateUkko(ukkoId, {
				status: newStatus,
				locationId: null,
				yardPosition: cellIndex,
				hotSlotIndex: null,
				coolSlotIndex: null,
			});
		} else if (destination === "yard") {
			// Stubborn trait: cannot be moved from hot seat unless fainted
			const isCurrentlyInHotSeat =
				ukko.hotSlotIndex !== null && ukko.status === "in_sauna";
			if (ukko.traits.includes("Stubborn") && isCurrentlyInHotSeat) {
				console.log(
					`[DND] Prevented drop: ${ukko.name} is Stubborn in hot seat.`,
				);
				return;
			}

			// Check if ukko is a locked parent in Heritage Hut
			const currentBuilding = [...saunas, ...specialBuildings].find(
				(s) => s.id === ukko.locationId,
			);
			if (currentBuilding?.blueprintKey === "THE_HERITAGE_HUT") {
				const hutState = currentBuilding.heritageHutState || {
					parentMaleId: null,
					parentFemaleId: null,
					heirCreated: false,
				};
				const isLockedParent =
					hutState.heirCreated &&
					(ukko.id === hutState.parentMaleId ||
						ukko.id === hutState.parentFemaleId) &&
					ukko.status !== "dead";
				if (isLockedParent) {
					console.log(
						`[DND] Prevented drop: Living parent is locked in Heritage Hut after heir creation.`,
					);
					return;
				}
			}

			// Check if ukko is being moved out of Soul-Bearer Cabin
			if (ukko.locationId) {
				const originBuilding = [...saunas, ...specialBuildings].find(
					(s) => s.id === ukko.locationId,
				);
				if (
					originBuilding?.blueprintKey === "SOUL_BEARER_CABIN" &&
					originBuilding.soulBearerCabinState?.bearerId === ukkoId
				) {
					const cabinState = originBuilding.soulBearerCabinState || {
						bearerId: null,
						lastProcessTime: null,
						processedCount: 0,
					};
					updateSpecialBuilding(originBuilding.id, {
						soulBearerCabinState: { ...cabinState, bearerId: null },
					});
				}
			}

			const totalCells = YARD_CONFIG.COLS * YARD_CONFIG.ROWS;

			const occupiedPositions = new Set(
				ukkos
					.filter((u) => u.yardPosition !== null)
					.map((u) => u.yardPosition!),
			);

			let yardPosition: number | null = null;
			for (let i = 0; i < totalCells; i++) {
				if (!occupiedPositions.has(i)) {
					yardPosition = i;
					break;
				}
			}

			if (yardPosition === null) {
				console.log(`[DND] Prevented drop: Yard is full.`);
				return;
			}

			const newStatus =
				ukko.status === "dead"
					? "dead"
					: ukko.currentStamina <= 0
						? "fainted"
						: "idle";
			console.log(`Ukko status updated ${newStatus}`);
			updateUkko(ukkoId, {
				status: newStatus,
				locationId: null,
				yardPosition,
				hotSlotIndex: null,
				coolSlotIndex: null,
			});
		} else if (destination.startsWith("sauna:")) {
			const parts = destination.split(":");
			const saunaId = parts[1];
			const type = parts[2];
			const slotIndex = parts[3] ? parseInt(parts[3], 10) : null;

			// Check if this is a special building (Spirit Uuni)
			const targetBuilding = [...saunas, ...specialBuildings].find(
				(s) => s.id === saunaId,
			);
			if (!targetBuilding || slotIndex === null) return;

			// Spirit Uuni handling
			if (targetBuilding.blueprintKey === "SPIRIT_UUNI") {
				const isHot = type === "hot";
				const maxSlots = isHot
					? targetBuilding.slots
					: targetBuilding.coolingSlots;

				// Validate slot index
				if (slotIndex < 0 || slotIndex >= maxSlots) {
					console.log(
						`[DND] Prevented drop: Invalid slot index ${slotIndex}.`,
					);
					return;
				}

				// Check if slot is occupied
				const isSlotOccupied = ukkos.some(
					(u) =>
						u.locationId === saunaId &&
						(isHot
							? u.hotSlotIndex === slotIndex
							: u.coolSlotIndex === slotIndex),
				);

				const isAlreadyInSlot =
					ukko.locationId === saunaId &&
					(isHot
						? ukko.hotSlotIndex === slotIndex
						: ukko.coolSlotIndex === slotIndex);

				if (isSlotOccupied && !isAlreadyInSlot) {
					console.log(
						`[DND] Prevented drop: Slot ${slotIndex} in Spirit Uuni is occupied.`,
					);
					return;
				}

				// Place ukko in Spirit Uuni
				// Preserve dead status - don't revive dead ukkos
				const status =
					ukko.status === "dead"
						? "dead"
						: isHot
							? "in_sauna"
							: "cooling_off";
				const slotUpdate = isHot
					? { hotSlotIndex: slotIndex, coolSlotIndex: null }
					: { coolSlotIndex: slotIndex, hotSlotIndex: null };
				updateUkko(ukkoId, {
					status,
					locationId: saunaId,
					yardPosition: null,
					...slotUpdate,
				});
				return;
			}

			// Heritage Hut handling
			if (targetBuilding.blueprintKey === "THE_HERITAGE_HUT") {
				const hut = targetBuilding;
				const hutState = hut.heritageHutState || {
					parentMaleId: null,
					parentFemaleId: null,
					heirCreated: false,
				};

				const isHot = type === "hot";
				const isCool = type === "cool";

				// Hot slots: Check gender requirements and parent assignment
				if (isHot) {
					// Check if slot is already occupied by a living parent
					const isSlotOccupied = ukkos.some(
						(u) =>
							u.locationId === saunaId &&
							u.hotSlotIndex === slotIndex &&
							u.status !== "dead",
					);

					if (isSlotOccupied) {
						console.log(
							`[DND] Prevented drop: Slot ${slotIndex} in Heritage Hut is occupied by a parent.`,
						);
						return;
					}

					// Check if this gender slot is already taken
					const isMaleSlot = slotIndex === 0;
					const isFemaleSlot = slotIndex === 1;

					if (isMaleSlot && hutState.parentMaleId) {
						const existingMale = ukkos.find(
							(u) =>
								u.id === hutState.parentMaleId &&
								u.status !== "dead",
						);
						if (existingMale) {
							console.log(
								`[DND] Prevented drop: Male parent slot already occupied.`,
							);
							return;
						}
					}

					if (isFemaleSlot && hutState.parentFemaleId) {
						const existingFemale = ukkos.find(
							(u) =>
								u.id === hutState.parentFemaleId &&
								u.status !== "dead",
						);
						if (existingFemale) {
							console.log(
								`[DND] Prevented drop: Female parent slot already occupied.`,
							);
							return;
						}
					}

					// Check gender matches slot
					if (isMaleSlot && ukko.gender !== "male") {
						console.log(
							`[DND] Prevented drop: Slot 0 requires Male Ukko.`,
						);
						return;
					}
					if (isFemaleSlot && ukko.gender !== "female") {
						console.log(
							`[DND] Prevented drop: Slot 1 requires Female Akka.`,
						);
						return;
					}

					// Place as parent - update both ukko AND hut state
					// Preserve dead status - don't revive dead ukkos
					const slotUpdate = isMaleSlot
						? { hotSlotIndex: 0, coolSlotIndex: null }
						: { hotSlotIndex: 1, coolSlotIndex: null };
					updateUkko(ukkoId, {
						status: ukko.status === "dead" ? "dead" : "in_sauna",
						locationId: saunaId,
						yardPosition: null,
						...slotUpdate,
					});

					// Update hut state to track parent IDs
					const { updateSpecialBuilding } = useGameStore.getState();
					updateSpecialBuilding(saunaId, {
						heritageHutState: {
							...hutState,
							parentMaleId: isMaleSlot
								? ukkoId
								: hutState.parentMaleId,
							parentFemaleId: isFemaleSlot
								? ukkoId
								: hutState.parentFemaleId,
						},
					});
					return;
				}

				// Cooling slot: Only for the heir (if one exists)
				if (isCool) {
					// Check if there's an heir in the hut
					const heirInHut = ukkos.some(
						(u) =>
							u.locationId === saunaId && u.coolSlotIndex === 0,
					);

					if (heirInHut) {
						console.log(
							`[DND] Prevented drop: Heir slot in Heritage Hut is occupied.`,
						);
						return;
					}

					// Allow placing ukko in cooling slot (for the heir)
					// Preserve dead status - don't revive dead ukkos
					updateUkko(ukkoId, {
						status: ukko.status === "dead" ? "dead" : "cooling_off",
						locationId: saunaId,
						yardPosition: null,
						hotSlotIndex: null,
						coolSlotIndex: 0,
					});
					return;
				}

				return;
			}

			// Soul-Bearer Cabin handling
			if (targetBuilding.blueprintKey === "SOUL_BEARER_CABIN") {
				const isHot = type === "hot";

				// Only allow hot slot drops (the bearer slot)
				if (!isHot) {
					console.log(
						`[DND] Prevented drop: Soul-Bearer Cabin only accepts hot slots.`,
					);
					return;
				}

				// Check if slot is already occupied
				const isSlotOccupied = ukkos.some(
					(u) =>
						u.locationId === saunaId &&
						u.hotSlotIndex === slotIndex,
				);

				if (isSlotOccupied) {
					console.log(
						`[DND] Prevented drop: Soul-Bearer Cabin slot is occupied.`,
					);
					return;
				}

				// Check if there's already a bearer (only 1 slot)
				const currentBearer = ukkos.find(
					(u) =>
						u.locationId === saunaId &&
						u.hotSlotIndex !== null &&
						u.status !== "dead",
				);
				if (currentBearer) {
					console.log(
						`[DND] Prevented drop: Soul-Bearer Cabin already has a bearer.`,
					);
					return;
				}

				// Check if dropping dead ukko (only living ukkos allowed as bearers)
				if (ukko.status === "dead") {
					console.log(
						`[DND] Prevented drop: Cannot place dead ukko as Soul-Bearer.`,
					);
					return;
				}

				// Place ukko as bearer and update cabin state
				updateUkko(ukkoId, {
					status: "in_sauna",
					locationId: saunaId,
					yardPosition: null,
					hotSlotIndex: slotIndex,
					coolSlotIndex: null,
				});

				// Initialize or update cabin state with bearer ID
				const { updateSpecialBuilding } = useGameStore.getState();
				const cabinState = targetBuilding.soulBearerCabinState || {
					bearerId: null,
					lastProcessTime: null,
					processedCount: 0,
				};
				updateSpecialBuilding(saunaId, {
					soulBearerCabinState: {
						...cabinState,
						bearerId: ukkoId,
					},
				});
				return;
			}

			// Regular sauna handling (includes special buildings like The Spa)
			const targetSauna = [...saunas, ...specialBuildings].find(
				(s) => s.id === saunaId,
			);
			if (!targetSauna) return;

			const isHot = type === "hot";
			const maxSlots = isHot
				? targetSauna.slots
				: targetSauna.coolingSlots;

			// Validate slot index is within bounds
			if (slotIndex < 0 || slotIndex >= maxSlots) {
				console.log(
					`[DND] Prevented drop: Invalid slot index ${slotIndex}.`,
				);
				return;
			}

			// Check if the specific slot is occupied
			const isSlotOccupied = ukkos.some(
				(u) =>
					u.locationId === saunaId &&
					(isHot
						? u.hotSlotIndex === slotIndex
						: u.coolSlotIndex === slotIndex),
			);

			// Prevent drop if slot is occupied (and ukko isn't already in this specific slot)
			const isAlreadyInSlot =
				ukko.locationId === saunaId &&
				(isHot
					? ukko.hotSlotIndex === slotIndex
					: ukko.coolSlotIndex === slotIndex);

			if (isSlotOccupied && !isAlreadyInSlot) {
				console.log(
					`[DND] Prevented drop: Slot ${slotIndex} in ${targetSauna.name} is occupied.`,
				);
				return;
			}

			// Stubborn trait: cannot be moved from hot seat unless fainted
			const isCurrentlyInHotSeat =
				ukko.hotSlotIndex !== null && ukko.status === "in_sauna";
			if (
				ukko.traits.includes("Stubborn") &&
				isCurrentlyInHotSeat &&
				!isAlreadyInSlot
			) {
				console.log(
					`[DND] Prevented drop: ${ukko.name} is Stubborn and in hot seat.`,
				);
				return;
			}

			// Preserve dead status - don't revive dead ukkos
			const status =
				ukko.status === "dead"
					? "dead"
					: isHot
						? "in_sauna"
						: "cooling_off";
			const slotUpdate = isHot
				? { hotSlotIndex: slotIndex, coolSlotIndex: null }
				: { coolSlotIndex: slotIndex, hotSlotIndex: null };
			updateUkko(ukkoId, {
				status,
				locationId: saunaId,
				yardPosition: null,
				...slotUpdate,
			});
		}
	};

	const handleDragCancel = () => setActiveId(null);

	const selectedSauna = [...saunas, ...specialBuildings].find(
		(s) => s.id === selectedSaunaId,
	);
	const activeUkko = activeId ? ukkos.find((u) => u.id === activeId) : null;

	if (!hasHydrated) {
		return (
			<div className="h-screen bg-stone-950 flex items-center justify-center text-amber-500">
				LOADING VILLAGE...
			</div>
		);
	}

	return (
		<div className="flex h-screen bg-stone-950 text-stone-100 font-mono overflow-hidden">
			{/* Main Content Area */}
			<div className="flex-1 flex flex-col min-w-0 overflow-hidden">
				<HUD />

				<DndContext
					sensors={sensors}
					onDragStart={handleDragStart}
					onDragEnd={handleDragEnd}
					onDragCancel={handleDragCancel}
				>
					<main
						className="flex-1 grid grid-cols-2 gap-2 min-h-0"
						style={{ gridTemplateRows: "53% 1fr" }}
					>
						{/* (Q1) SELECTED SAUNA */}
						<section className="bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 overflow-y-auto min-h-0 relative flex flex-col">
							{selectedSauna ? (
								<div className="flex-1 flex flex-col">
									<SaunaCard sauna={selectedSauna} />
								</div>
							) : (
								<div className="h-full flex flex-col items-center justify-center text-stone-700 text-center p-8">
									<span className="text-4xl mb-4 opacity-20">
										🧖‍♂️
									</span>
									<h3 className="font-black uppercase text-xs mb-1">
										No Sauna Selected
									</h3>
									<p className="text-[10px] uppercase font-bold opacity-50 max-w-[200px]">
										Select a sauna from the Village Map to
										manage its heat and Ukkos.
									</p>
								</div>
							)}
						</section>
						{/* (Q3) UKKO ROSTER */}
						<section className="bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 overflow-hidden min-h-0 flex flex-col">
							<div className="flex justify-between items-center mb-2 px-2 py-0.5 bg-stone-950/90 backdrop-blur rounded border border-stone-800 flex-shrink-0">
								<h2 className="text-[10px] font-black text-amber-50 uppercase tracking-tighter">
									Ukko Roster
								</h2>
							</div>
							<div className="flex-1 min-h-0 overflow-hidden flex flex-col">
								<UkkoRoster />
							</div>
						</section>

						{/* (Q2) THE VILLAGE MAP */}
						<section className="bg-stone-900/10 border border-stone-800/50 rounded-lg p-2 overflow-hidden flex flex-col min-h-0">
							<div className="flex justify-between items-center mb-2 px-2 py-0.5 bg-stone-950/90 backdrop-blur rounded border border-stone-800 flex-shrink-0">
								<h2 className="text-[10px] font-black text-amber-50 uppercase tracking-tighter">
									Village Map
								</h2>
								<span className="text-[9px] text-stone-500 uppercase font-bold">
									{villageGridCols}×{VILLAGE_MAP_CONFIG.ROWS} GRID
								</span>
							</div>
							<div className="flex-1 min-h-0">
								<VillageMap isDragging={!!activeId} />
							</div>
						</section>

						{/* (Q4) COMMERCE HUB */}
						<CommerceHub />
					</main>
					<DragOverlay
						dropAnimation={dropAnimation}
						className="pointer-events-none"
					>
						{activeUkko ? (
							<DraggableUkko ukko={activeUkko} isOverlay />
						) : null}
					</DragOverlay>
				</DndContext>
			</div>

			{/* Version Mismatch Modal */}
			{versionMismatch && (
				<div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] backdrop-blur-sm p-4">
					<div className="bg-stone-900 border-2 border-amber-600 rounded-lg p-8 max-w-md w-full shadow-2xl text-center relative overflow-hidden">
						{/* Decorative flame background for modal */}
						<div className="absolute -top-10 -right-10 text-9xl opacity-10 rotate-12 pointer-events-none">
							🔥
						</div>

						<div className="text-5xl mb-4">⚠️</div>
						<h3 className="text-2xl font-black text-amber-500 uppercase mb-4 tracking-tighter">
							Save Version Mismatch
						</h3>
						<p className="text-stone-300 mb-8 text-sm leading-relaxed font-bold uppercase">
							Your save data was from an older version of the game
							and has been reset to prevent crashes.
							<br />
							<br />
							Enjoy the fresh start in the village!
						</p>
						<button
							onClick={() => setVersionMismatch(false)}
							className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-white text-base font-black uppercase rounded transition-all shadow-[0_4px_0_rgb(146,64,14)] active:translate-y-[2px] active:shadow-none"
						>
							Got it, let's go!
						</button>
					</div>
				</div>
			)}

			{/* Background Decor */}
			<div className="fixed inset-0 pointer-events-none opacity-[0.02] overflow-hidden z-[-1]">
				<div className="absolute top-1/4 -left-20 text-[20rem] rotate-12 text-stone-100">
					🧖
				</div>
				<div className="absolute bottom-1/4 -right-20 text-[20rem] -rotate-12 text-stone-100">
					🔥
				</div>
			</div>
		</div>
	);
}

export default App;
