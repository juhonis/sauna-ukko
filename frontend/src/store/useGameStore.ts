import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import {
	type Ukko,
	type Sauna,
	type CoolingZone,
	type SpecialBuilding,
} from "../types/game";
import { runGameTick } from "../engine/tickEngine";
import { generateHeir } from "../engine/heirGenerator";
import { generateRandomUkko } from "../engine/ukkoGenerator";
import {
	createSaunaFromBlueprint,
	SAUNA_BLUEPRINTS,
	SPECIAL_BUILDING_BLUEPRINTS,
	getAdjustedSaunaCost,
} from "../types/saunaBlueprints";
import {
	calculateSisuReward,
	calculateLoylyDistribution,
} from "../engine/calculations";
import {
	YARD_CONFIG,
	DRAFT_COSTS,
	DRAFT_PRESTIGE_COST,
} from "../constants/game";

export interface GameState {
	// Currencies
	loyly: number;
	sisu: number;
	henki: number;
	maine: number; // Reputation currency from The Spa

	// Entities
	ukkos: Ukko[];
	saunas: Sauna[];
	specialBuildings: SpecialBuilding[];
	coolingZones: CoolingZone[];
	draftBoard: Ukko[];
	buriedUkkos: Ukko[];
	freeVolunteerRolls: number;
	selectedSaunaId: string | null;
	selectedUkkoId: string | null;
	buildingBlueprint: string | null;

	// Actions - Economy
	addLoyly: (amount: number) => void;
	addSisu: (amount: number) => void;
	addHenki: (amount: number) => void;
	addMaine: (amount: number) => void;

	// Actions - UI
	selectSauna: (id: string | null) => void;
	selectUkko: (id: string | null) => void;
	setBuildingBlueprint: (key: string | null) => void;

	// Actions - Ukkos
	//recruitUkko: (ukko: Partial<Ukko>) => void;
	updateUkko: (id: string, updates: Partial<Ukko>) => void;
	removeUkko: (id: string) => void;

	// Actions - Saunas
	purchaseSauna: (blueprintKey: string, x: number, y: number) => void;
	purchaseSpecialBuilding: (
		blueprintKey: string,
		x: number,
		y: number,
	) => void;
	moveSauna: (id: string, x: number, y: number) => void;
	updateSauna: (id: string, updates: Partial<Sauna>) => void;
	updateSpecialBuilding: (id: string, updates: Partial<Sauna>) => void;
	setSaunaHeat: (id: string, heat: number) => void;
	throwWater: (saunaId: string) => void;
	purchaseSaunaUpgrade: (
		saunaId: string,
		upgradeType: string,
		cost: number,
	) => void;
	toggleAutoBucket: (saunaId: string) => void;
	toggleAutoRest: (saunaId: string) => void;
	setAutoRestThreshold: (saunaId: string, threshold: number) => void;
	burnSauna: (saunaId: string) => void;

	// Actions - Drafting
	refreshDraft: (
		tier: "Volunteer" | "Hero" | "Legend" | "Grandmaster",
	) => void;
	claimDraftUkko: (index: number) => void;
	upgradeDraftPrestige: () => void;

	// The Loop
	tick: () => void;
	totalTicks: number; // For counting/visualizing ingame time (tickCount/12=year)
	isPaused: boolean;
	setPaused: (paused: boolean) => void;
	hasHydrated: boolean;
	setHasHydrated: (value: boolean) => void;
	hardReset: () => void;
	isResetting: boolean;
	versionMismatch: boolean;
	setVersionMismatch: (value: boolean) => void;

	// Löyly tracking
	loylyHistory: number[]; // Last 10 seconds (10 ticks)
	loylyPerSecond: number;
	pendingManualLoyly: number;

	// Maine multiplier tracking (for HUD display - rolling average)
	maineMultiplierHistory: number[]; // Last second (12 ticks) of multipliers
	maineMultiplierAverage: number; // Average multiplier over last second

	// Draft prestige
	draftPrestigeLevel: number;
	hasDiscoveredPrestige: boolean;
	discoverPrestige: () => void;

	// Henki Altar
	henkiTier: number;
	upgradeHenkiTier: () => void;

	// Village Grid Expansion
	villageGridCols: number;
	expandVillageGrid: () => void;

	// Heritage Hut Breeding
	breedHeritageHutParents: (hutId: string) => void;
}

export const useGameStore = create<GameState>()(
	persist(
		(set, get) => ({
			loyly: 100,
			sisu: 0,
			henki: 0,
			maine: 0,
			ukkos: [],
			saunas: [],
			specialBuildings: [],
			coolingZones: [
				{
					id: "basic-shower",
					name: "Cold Shower",
					type: "shower",
					slots: 2,
					staminaRegen: 10,
					healthRegen: 1,
				},
			],
			// Henki Altar
			henkiTier: 0,

			// Village Grid
			villageGridCols: 12, // Starting columns, can expand via Maine

			draftBoard: [
				generateRandomUkko("Volunteer"),
				generateRandomUkko("Volunteer"),
				generateRandomUkko("Volunteer"),
			],
			buriedUkkos: [],
			freeVolunteerRolls: 3,
			selectedSaunaId: "initial-sauna",
			selectedUkkoId: null,
			buildingBlueprint: null,

			// Löyly tracking (10-second rolling window)
			loylyHistory: [],
			loylyPerSecond: 0,
			pendingManualLoyly: 0,

			// Maine multiplier tracking (1 second rolling window = 12 ticks)
			maineMultiplierHistory: [],
			maineMultiplierAverage: 1,

			// Draft prestige
			draftPrestigeLevel: 0,
			hasDiscoveredPrestige: false,

			// --- ECONOMY ACTIONS ---
			addLoyly: (amount) =>
				set((state) => ({ loyly: state.loyly + amount })),
			addSisu: (amount) =>
				set((state) => ({ sisu: state.sisu + amount })),
			addHenki: (amount) =>
				set((state) => ({ henki: state.henki + amount })),
			addMaine: (amount) =>
				set((state) => ({ maine: state.maine + amount })),

			upgradeHenkiTier: () =>
				set((state) => {
					const UPGRADE_COST = 500;
					if (state.henkiTier < 3 && state.henki >= UPGRADE_COST) {
						return {
							henki: state.henki - UPGRADE_COST,
							henkiTier: state.henkiTier + 1,
						};
					}
					return {};
				}),

			expandVillageGrid: () =>
				set((state) => {
					const MAX_COLS = 30;
					if (state.villageGridCols < MAX_COLS) {
						return {
							villageGridCols: Math.min(
								state.villageGridCols + 2,
								MAX_COLS,
							),
						};
					}
					return {};
				}),

			// Heritage Hut Breeding
			breedHeritageHutParents: (hutId) =>
				set((state) => {
					const hut = state.specialBuildings.find(
						(sb) =>
							sb.id === hutId &&
							sb.blueprintKey === "THE_HERITAGE_HUT",
					);
					if (!hut || !hut.heritageHutState) return {};

					const { parentMaleId, parentFemaleId, heirCreated } =
						hut.heritageHutState;
					if (heirCreated) return {}; // Already bred from these parents

					const parentMale = state.ukkos.find(
						(u) => u.id === parentMaleId,
					);
					const parentFemale = state.ukkos.find(
						(u) => u.id === parentFemaleId,
					);

					if (!parentMale || !parentFemale) return {}; // Need both parents

					// Generate the heir
					const heir = generateHeir(parentMale, parentFemale);

					// Place heir in the hut's cooling slot (slot 0)
					heir.locationId = hutId;
					heir.coolSlotIndex = 0;
					heir.status = "cooling_off";

					return {
						ukkos: [...state.ukkos, heir],
						specialBuildings: state.specialBuildings.map((sb) =>
							sb.id === hutId
								? {
										...sb,
										heritageHutState: {
											...sb.heritageHutState,
											heirCreated: true,
										},
									}
								: sb,
						),
					};
				}),

			// --- UI ACTIONS ---
			selectSauna: (id) => set({ selectedSaunaId: id }),
			selectUkko: (id) => set({ selectedUkkoId: id }),
			setBuildingBlueprint: (key) => set({ buildingBlueprint: key }),

			updateUkko: (id, updates) =>
				set((state) => ({
					ukkos: state.ukkos.map((u) =>
						u.id === id ? { ...u, ...updates } : u,
					),
				})),

			removeUkko: (id: string) =>
				set((state) => {
					const ukko = state.ukkos.find((u) => u.id === id);
					if (ukko && ukko.status === "dead" && ukko.causeOfDeath) {
						return {
							ukkos: state.ukkos.filter((u) => u.id !== id),
							buriedUkkos: [
								...state.buriedUkkos,
								{ ...ukko, status: "dead" },
							],
						};
					}
					return {
						ukkos: state.ukkos.filter((u) => u.id !== id),
					};
				}),

			// --- SAUNA ACTIONS ---
			purchaseSauna: (blueprintKey, x, y) =>
				set((state) => {
					const bp = SAUNA_BLUEPRINTS[blueprintKey];
					if (!bp) return state;

					// Calculate adjusted cost based on Henki tier
					const adjustedCost = getAdjustedSaunaCost(
						bp.cost,
						state.henkiTier,
					);

					// Cost check
					if (state.loyly < adjustedCost) {
						console.error("Not enough loyly!");
						return state;
					}

					// Boundary check: inside the 15x15 grid
					if (x + bp.visual.width > 15 || y + bp.visual.height > 15) {
						console.error("Out of bounds!");
						return state;
					}

					//Collision check
					const isAreaBlocked = [
						...state.saunas,
						...state.specialBuildings,
					].some((existing) => {
						const eWidth = existing.visual?.width || 1;
						const eHeight = existing.visual?.height || 1;
						return (
							x < existing.gridX + eWidth &&
							x + bp.visual.width > existing.gridX &&
							y < existing.gridY + eHeight &&
							y + bp.visual.height > existing.gridY
						);
					});

					if (isAreaBlocked) {
						console.error("Area is blocked by another building!");
						return state;
					}

					const id = uuidv4();
					const newSauna = {
						...createSaunaFromBlueprint(
							blueprintKey,
							id,
							state.henkiTier,
						),
						gridX: x,
						gridY: y,
					};

					return {
						loyly: state.loyly - adjustedCost,
						saunas: [...state.saunas, newSauna],
						selectedSaunaId: id,
						buildingBlueprint: null,
					};
				}),

			purchaseSpecialBuilding: (blueprintKey, x, y) =>
				set((state) => {
					const bp = SPECIAL_BUILDING_BLUEPRINTS[blueprintKey];
					if (!bp) return state;

					if (
						state.specialBuildings.some(
							(sb) => sb.blueprintKey === blueprintKey,
						)
					) {
						console.error(
							"You can only have one of each special building!",
						);
						return state;
					}

					if (state.loyly < bp.cost) {
						console.error("Not enough loyly!");
						return state;
					}

					const isAreaBlocked = [
						...state.saunas,
						...state.specialBuildings,
					].some((existing) => {
						const eWidth = existing.visual?.width || 1;
						const eHeight = existing.visual?.height || 1;
						return (
							x < existing.gridX + eWidth &&
							x + bp.visual.width > existing.gridX &&
							y < existing.gridY + eHeight &&
							y + bp.visual.height > existing.gridY
						);
					});

					if (isAreaBlocked) return state;

					const id = uuidv4();
					const newBuilding: Sauna = {
						id,
						blueprintKey,
						name: bp.name,
						icon: bp.icon,
						type: bp.type,
						tier: bp.tier,
						visual: bp.visual,
						level: 1,
						lifetimeLoyly: 0,
						slots: bp.baseSlots,
						coolingSlots: bp.baseCoolingSlots,
						maxSlots: bp.limitSlots,
						maxCoolingSlots: bp.limitCoolingSlots,
						maxStoneQuality: bp.limitStoneQuality,
						maxInsulationLevel: bp.limitInsulation,
						staminaRegen: bp.staminaRegen,
						healthRegen: bp.healthRegen,
						targetTemp: bp.baseMaxTemp,
						currentTemp: bp.baseMaxTemp,
						heatingSpeed: bp.heatingSpeed,
						baseLoylyBurst: bp.baseBurst,
						loylyDecay: 1,
						loylyTicksLeft: 0,
						lastWaterThrownAt: 0,
						gridX: x,
						gridY: y,
						minTemp: bp.baseMinTemp,
						maxTemp: bp.baseMaxTemp,
						isSpecial: true,
						upgrades: {
							benchLevel: 0,
							porchLevel: 0,
							insulationLevel: 0,
							stoneQuality: 0,
							hasAutoBucket: false,
							autoBucketOn: false,
							hasAutoRest: false,
							autoRestOn: false,
							autoRestThreshold: 10,
						},
					};

					return {
						loyly: state.loyly - bp.cost,
						specialBuildings: [
							...state.specialBuildings,
							newBuilding,
						],
						selectedSaunaId: id,
						buildingBlueprint: null,
					};
				}),

			moveSauna: (id, x, y) =>
				set((state) => ({
					saunas: state.saunas.map((s) =>
						s.id === id ? { ...s, gridX: x, gridY: y } : s,
					),
				})),

			updateSauna: (id, updates) =>
				set((state) => ({
					saunas: state.saunas.map((s) =>
						s.id === id ? { ...s, ...updates } : s,
					),
				})),

			updateSpecialBuilding: (id, updates) =>
				set((state) => ({
					specialBuildings: state.specialBuildings.map((s) =>
						s.id === id ? { ...s, ...updates } : s,
					),
				})),

			setSaunaHeat: (id, heat) =>
				set((state) => ({
					saunas: state.saunas.map((s) =>
						s.id === id ? { ...s, targetTemp: heat } : s,
					),
				})),

			throwWater: (saunaId) =>
				set((state) => {
					const s = state.saunas.find(
						(sauna) => sauna.id === saunaId,
					);
					if (!s) return state;

					const now = Date.now();
					const waterBenderCount = state.ukkos.filter(
						(u) =>
							u.locationId === saunaId &&
							u.status === "in_sauna" &&
							u.traits.includes("WaterBender"),
					).length;
					const cooldownReduction =
						Math.min(waterBenderCount, 4) * 1000;
					const cooldownMs = 5000 - cooldownReduction;
					const isReady = now - s.lastWaterThrownAt >= cooldownMs;
					if (!isReady) return state;

					const activeUkkos = state.ukkos.filter(
						(u) =>
							u.locationId === saunaId && u.status === "in_sauna",
					);
					if (activeUkkos.length === 0) return state;

					const { totalLoyly: burstAmount, perUkko } =
						calculateLoylyDistribution(s, activeUkkos);

					return {
						loyly: state.loyly + burstAmount,
						pendingManualLoyly:
							state.pendingManualLoyly + burstAmount,
						saunas: state.saunas.map((sauna) =>
							sauna.id === saunaId
								? {
										...sauna,
										lastWaterThrownAt: now,
										loylyTicksLeft:
											3 + s.upgrades.insulationLevel * 6,
										lifetimeLoyly:
											sauna.lifetimeLoyly + burstAmount,
									}
								: sauna,
						),
						ukkos: state.ukkos.map((u) => {
							const ukkoLoyly = perUkko.get(u.id);
							if (ukkoLoyly !== undefined) {
								return {
									...u,
									totalLoylyGenerated:
										u.totalLoylyGenerated + ukkoLoyly,
								};
							}
							return u;
						}),
					};
				}),

			toggleAutoBucket: (saunaId) =>
				set((state) => ({
					saunas: state.saunas.map((s) =>
						s.id === saunaId
							? {
									...s,
									upgrades: {
										...s.upgrades,
										autoBucketOn: !s.upgrades.autoBucketOn,
									},
								}
							: s,
					),
				})),

			toggleAutoRest: (saunaId) =>
				set((state) => ({
					saunas: state.saunas.map((s) =>
						s.id === saunaId
							? {
									...s,
									upgrades: {
										...s.upgrades,
										autoRestOn: !s.upgrades.autoRestOn,
									},
								}
							: s,
					),
				})),

			setAutoRestThreshold: (saunaId, threshold: number) =>
				set((state) => ({
					saunas: state.saunas.map((s) =>
						s.id === saunaId
							? {
									...s,
									upgrades: {
										...s.upgrades,
										autoRestThreshold: Math.max(
											1,
											Math.min(100, threshold),
										),
									},
								}
							: s,
					),
				})),

			purchaseSaunaUpgrade: (saunaId, upgradeType, cost) =>
				set((state) => {
					if (state.loyly < cost) return state;

					return {
						loyly: state.loyly - cost,
						saunas: state.saunas.map((s) => {
							if (s.id !== saunaId) return s;
							const up = { ...s.upgrades };
							let { slots, coolingSlots, loylyDecay } = s;

							if (
								upgradeType === "bench" &&
								s.slots < s.maxSlots
							) {
								up.benchLevel += 1;
								slots += 1;
							} else if (
								upgradeType === "porch" &&
								s.coolingSlots < s.maxCoolingSlots
							) {
								up.porchLevel += 1;
								coolingSlots += 1;
							} else if (upgradeType === "autoBucket") {
								up.hasAutoBucket = true;
								up.autoBucketOn = true;
							} else if (upgradeType === "autoRest") {
								up.hasAutoRest = true;
								up.autoRestOn = true;
							} else if (
								upgradeType === "stone" &&
								up.stoneQuality < s.maxStoneQuality
							) {
								up.stoneQuality += 1;
								loylyDecay += 1;
							} else if (
								upgradeType === "insulation" &&
								up.insulationLevel < s.maxInsulationLevel
							) {
								up.insulationLevel += 1;
							} else {
								// If limit reached, refund the cost (or just don't subtract in the first place)
								return s;
							}

							return {
								...s,
								upgrades: up,
								slots,
								coolingSlots,
								loylyDecay,
							};
						}),
					};
				}),

			burnSauna: (saunaId) =>
				set((state) => {
					const sauna = state.saunas.find((s) => s.id === saunaId);
					if (!sauna) return state;

					// Check if all upgrades are maxed
					const allUpgradesMaxed =
						sauna.slots >= sauna.maxSlots &&
						sauna.coolingSlots >= sauna.maxCoolingSlots &&
						sauna.upgrades.stoneQuality >= sauna.maxStoneQuality &&
						sauna.upgrades.insulationLevel >=
							sauna.maxInsulationLevel &&
						sauna.upgrades.hasAutoBucket &&
						sauna.upgrades.hasAutoRest;

					if (!allUpgradesMaxed) return state;
					if (state.loyly < 10000) return state;

					// Find all ukkos in this sauna (including already dead ones)
					const ukkosInSauna = state.ukkos.filter(
						(u) => u.locationId === saunaId,
					);
					// Track IDs for filtering later
					const ukkosInSaunaIds = new Set(
						ukkosInSauna.map((u) => u.id),
					);

					// Calculate sisu for ALL ukkos in the sauna (including already dead)
					let totalSisuGained = 0;
					ukkosInSauna.forEach((u) => {
						if (u.status === "dead") return;
						totalSisuGained += calculateSisuReward(u, "heat");
					});

					// Prepare all ukkos for burial (set status to dead, clear location)
					const newlyBuriedUkkos = ukkosInSauna.map((u) => ({
						...u,
						status: "dead" as const,
						causeOfDeath: (u.causeOfDeath || "heat") as
							| "heat"
							| "age",
						locationId: null,
						hotSlotIndex: null,
						coolSlotIndex: null,
						yardPosition: null,
					}));

					return {
						loyly: state.loyly - 10000,
						sisu: state.sisu + totalSisuGained,
						// Remove all ukkos that were in the sauna (including dead ones)
						ukkos: state.ukkos.filter(
							(u) => !ukkosInSaunaIds.has(u.id),
						),
						buriedUkkos: [
							...state.buriedUkkos,
							...newlyBuriedUkkos,
						],
						saunas: state.saunas.filter((s) => s.id !== saunaId),
						selectedSaunaId:
							state.selectedSaunaId === saunaId
								? null
								: state.selectedSaunaId,
					};
				}),

			// --- DRAFTING ACTIONS ---
			refreshDraft: (tier) =>
				set((state) => {
					// Calculate base cost
					let baseCost = 0;
					if (
						tier === "Volunteer" &&
						state.freeVolunteerRolls === 0
					) {
						baseCost = DRAFT_COSTS.Volunteer;
					} else if (tier === "Hero") {
						baseCost = DRAFT_COSTS.Hero;
					} else if (tier === "Legend") {
						baseCost = DRAFT_COSTS.Legend;
					} else if (tier === "Grandmaster") {
						baseCost = DRAFT_COSTS.Grandmaster;
					}

					// Apply prestige multiplier: cost × (3 ^ prestigeLevel)
					const cost = Math.floor(
						baseCost * Math.pow(3, state.draftPrestigeLevel),
					);

					// Check if player can afford it
					if (state.sisu < cost) return state;

					// Calculate remaining free rolls
					const remainingFreeRolls =
						tier === "Volunteer" && state.freeVolunteerRolls > 0
							? state.freeVolunteerRolls - 1
							: state.freeVolunteerRolls;

					return {
						sisu: state.sisu - cost,
						freeVolunteerRolls: remainingFreeRolls,
						draftBoard: [
							generateRandomUkko(tier, state.draftPrestigeLevel),
							generateRandomUkko(tier, state.draftPrestigeLevel),
							generateRandomUkko(tier, state.draftPrestigeLevel),
						],
					};
				}),

			upgradeDraftPrestige: () =>
				set((state) => {
					const cost =
						DRAFT_PRESTIGE_COST + state.draftPrestigeLevel * 100000;
					if (state.sisu < cost) return state;

					return {
						sisu: state.sisu - cost,
						draftPrestigeLevel: state.draftPrestigeLevel + 1,
						hasDiscoveredPrestige: true,
					};
				}),

			discoverPrestige: () => set({ hasDiscoveredPrestige: true }),

			claimDraftUkko: (index) =>
				set((state) => {
					const ukko = state.draftBoard[index];
					if (!ukko) return state;

					const totalCells = YARD_CONFIG.COLS * YARD_CONFIG.ROWS;

					const occupiedPositions = new Set(
						state.ukkos
							.filter((u) => u.yardPosition !== null)
							.map((u) => u.yardPosition!),
					);

					let yardPosition: number | null = null;
					for (let i = totalCells - 1; i >= 0; i--) {
						if (!occupiedPositions.has(i)) {
							yardPosition = i;
							break;
						}
					}

					const draftedUkko = { ...ukko, yardPosition };

					return {
						ukkos: [...state.ukkos, draftedUkko],
						draftBoard: state.draftBoard
							.map((u, i) => (i === index ? null : u))
							.filter(Boolean) as Ukko[],
					};
				}),

			// --- THE HEARTBEAT ---
			tick: () => {
				const currentState = get();
				const nextState = runGameTick(currentState);

				// Manual throws already changed the balance between ticks.
				const loylyGained =
					nextState.loyly -
					currentState.loyly +
					currentState.pendingManualLoyly;
				const newHistory = [
					...currentState.loylyHistory,
					loylyGained,
				].slice(-10);
				const newLoylyPerSecond =
					newHistory.reduce((sum, val) => sum + val, 0) /
					newHistory.length;

				// Track Maine multiplier (rolling average over last second = 12 ticks)
				const maineMultiplier = 1 + currentState.maine * 0.0001;
				const newMultiplierHistory = [
					...currentState.maineMultiplierHistory,
					maineMultiplier,
				].slice(-12); // Keep last 12 ticks (1 sec)
				const newMultiplierAverage =
					newMultiplierHistory.reduce((sum, val) => sum + val, 0) /
					newMultiplierHistory.length;

				set({
					...nextState,
					pendingManualLoyly: 0,
					loylyHistory: newHistory,
					loylyPerSecond: Math.round(newLoylyPerSecond * 10) / 10, // Round to 1 decimal
					maineMultiplierHistory: newMultiplierHistory,
					maineMultiplierAverage:
						Math.round(newMultiplierAverage * 1000) / 1000, // Round to 3 decimals
				});
			},

			isPaused: false,
			setPaused: (paused) => set({ isPaused: paused }),

			hasHydrated: false,
			setHasHydrated: (value) => set({ hasHydrated: value }),

			versionMismatch: false,
			setVersionMismatch: (value) => set({ versionMismatch: value }),

			totalTicks: 0,
			isResetting: false,

			hardReset: () => {
				console.log("hardReset called in useGameStore");
				// 1. Mark as resetting to prevent any further 'persist' calls from current store
				set({ isResetting: true, isPaused: true });

				// 2. Clear localStorage
				localStorage.removeItem("sauna-ukko-storage");
				console.log(
					"Storage cleared. localStorage value for 'sauna-ukko-storage':",
					localStorage.getItem("sauna-ukko-storage"),
				);

				// 3. Clear storage using Zustand's persist API if available (best practice)
				useGameStore.persist.clearStorage();

				// 4. Reload the page
				window.location.reload();
			},
		}),
		{
			name: "sauna-ukko-storage",
			storage: createJSONStorage(() => localStorage),
			version: 2, // Version number, try to remember updating whenever Ukko/Sauna data model changes
			migrate: (persistedState: any, version: number) => {
				if (version < 2) {
					// If the save is old, we can either try to fix it or just clear it
					console.log(
						"Old save detected, resetting to prevent crash.",
					);
					// Set a temporary flag to show a message after hydration
					if (typeof window !== "undefined") {
						(window as any).__SAVE_VERSION_MISMATCH__ = true;
					}
					return undefined; // Returning undefined forces a reset to initial state
				}
				return persistedState;
			},
			partialize: (state) => {
				// If we are resetting, don't save anything to storage
				if (state.isResetting) return {} as any;

				return {
					loyly: state.loyly,
					sisu: state.sisu,
					henki: state.henki,
					henkiTier: state.henkiTier,
					maine: state.maine,
					ukkos: state.ukkos,
					saunas: state.saunas,
					specialBuildings: state.specialBuildings,
					totalTicks: state.totalTicks,
					buriedUkkos: state.buriedUkkos,
					draftBoard: state.draftBoard,
					freeVolunteerRolls: state.freeVolunteerRolls,
					selectedSaunaId: state.selectedSaunaId,
					coolingZones: state.coolingZones,
					selectedUkkoId: state.selectedUkkoId,
					isPaused: state.isPaused,
					draftPrestigeLevel: state.draftPrestigeLevel,
					hasDiscoveredPrestige: state.hasDiscoveredPrestige,
					villageGridCols: state.villageGridCols,
				};
			},
			// Ensure the game starts PAUSED when loading a save
			onRehydrateStorage: () => {
				console.log("Store rehydration started...");
				return (state, error) => {
					if (error) {
						console.error("Error during rehydration:", error);
					}
					if (state) {
						console.log("Store rehydrated. Current state:", state);
						state.setHasHydrated(true);

						// Check for version mismatch flag set during migration
						if (
							typeof window !== "undefined" &&
							(window as any).__SAVE_VERSION_MISMATCH__
						) {
							state.setVersionMismatch(true);
							delete (window as any).__SAVE_VERSION_MISMATCH__;
						}
					}
				};
			},
		},
	),
);

//DEV CONSOLE
if (typeof window !== "undefined") {
	(window as any).gameStore = useGameStore;
}
//ADD currency
//gameStore.getState().addLoyly(999999)
// Check ukkos
//gameStore.getState().ukkos
// one line to test 500 buried ukkos
//gameStore.setState({ buriedUkkos: Array.from({length: 501}, (_, i) => ({id: `test-${i}`, name: `Test ${i}`})) })
// Clear storage
//localStorage.clear(); location.reload();
