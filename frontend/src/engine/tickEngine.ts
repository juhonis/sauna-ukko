import { type GameState } from "../store/useGameStore";
import {
	calculateSisuReward,
	calculateLoylyDistribution,
} from "./calculations";
import {
	calculateSaunaLevel,
	getAdjustedSaunaTemp,
	SAUNA_BLUEPRINTS,
} from "../types/saunaBlueprints";
import { type UkkoStatus } from "../types/game";

export const runGameTick = (state: GameState) => {
	let extraLoyly = 0;
	let sisuGainedThisTick = 0;
	const now = Date.now();

	// Accumulator for per-ukko löyly generated this tick
	const perUkkoLoylyAccumulator: { id: string; amount: number }[] = [];

	// 1. UPDATE SAUNAS (Heat, Auto-bucket, Steam)
	const updatedSaunas = state.saunas.map((sauna) => {
		const s = { ...sauna };

		// --- 1. HEAT TRANSITION ---
		if (s.currentTemp !== s.targetTemp) {
			const diff = s.targetTemp - s.currentTemp;
			const move = Math.min(Math.abs(diff), s.heatingSpeed);
			s.currentTemp += diff > 0 ? move : -move;
		}

		// --- 2. PRE-CALCULATE ACTIVE UKKOS ---
		const activeUkkosInSauna = state.ukkos.filter(
			(u) => u.locationId === s.id && u.status === "in_sauna",
		);

		// --- 3. AUTO-LÖYLY ---
		if (s.upgrades.hasAutoBucket && s.upgrades.autoBucketOn) {
			// waterBenderTrait
			const waterBenderTrait = state.ukkos.filter((u) =>
				u.traits.includes("WaterBender"),
			).length;
			const coolddownReduction = Math.min(waterBenderTrait, 4) * 1000;
			const cooldownMs = 5000 - coolddownReduction;
			const isReady = now - s.lastWaterThrownAt >= cooldownMs;

			// Only fire if ready AND there are Ukkos to enjoy it
			if (isReady && activeUkkosInSauna.length > 0) {
				const { totalLoyly: burst, perUkko } =
					calculateLoylyDistribution(s, activeUkkosInSauna);

				extraLoyly += burst;
				s.lifetimeLoyly += burst;
				s.lastWaterThrownAt = now;
				s.loylyTicksLeft = 3 + s.upgrades.insulationLevel * 6; // Base 3 ticks + 6 per insulation level

				// Store per-ukko löyly for tracking in ukko updates
				perUkkoLoylyAccumulator.push(
					...Array.from(perUkko.entries()).map(([id, amount]) => ({
						id,
						amount,
					})),
				);
			}
		}

		// --- 4. STEAM TICKS (Continuous generation) ---
		if (s.loylyTicksLeft > 0) {
			const { totalLoyly: tickLoyly, perUkko } =
				calculateLoylyDistribution(s, activeUkkosInSauna);
			const adjustedTickLoyly =
				(s.loylyDecay / s.baseLoylyBurst) * tickLoyly;
			extraLoyly += adjustedTickLoyly;
			s.lifetimeLoyly += adjustedTickLoyly;
			s.loylyTicksLeft -= 1;

			// Store per-ukko löyly for tracking
			const adjustedPerUkko = new Map<string, number>();
			perUkko.forEach((amount, id) => {
				const ukko = state.ukkos.find((u) => u.id === id);
				const stoneTenderBonus = ukko?.traits.includes("StoneTender")
					? 1.15
					: 1.0;
				adjustedPerUkko.set(
					id,
					(s.loylyDecay / s.baseLoylyBurst) *
						amount *
						stoneTenderBonus,
				);
			});
			perUkkoLoylyAccumulator.push(
				...Array.from(adjustedPerUkko.entries()).map(
					([id, amount]) => ({ id, amount }),
				),
			);
		}

		// --- 4b. AUTO-REST ---
		if (s.upgrades.hasAutoRest && s.upgrades.autoRestOn) {
			const threshold = s.upgrades.autoRestThreshold;
			const ukkosInSauna = state.ukkos.filter(
				(u) => u.locationId === s.id,
			);
			// All ukkos occupying hot slots (including dead) - for slot occupancy
			const ukkosInHotSlots = ukkosInSauna.filter(
				(u) => u.hotSlotIndex !== null,
			);
			// Only active heating ukkos (for checking who needs to move to cooling)
			const ukkosHeating = ukkosInHotSlots.filter(
				(u) => u.status === "in_sauna" || u.status === "fainted",
			);
			const ukkosCooling = ukkosInSauna.filter(
				(u) => u.status === "cooling_off" && u.coolSlotIndex !== null,
			);

			// Find available cooling slot
			const occupiedCoolSlots = new Set(
				ukkosCooling.map((u) => u.coolSlotIndex),
			);
			const availableCoolSlot = Array.from({
				length: s.coolingSlots,
			}).findIndex((_, i) => !occupiedCoolSlots.has(i));

			// Find available heating slot - include ALL ukkos in hot slots (dead included)
			const occupiedHotSlots = new Set(
				ukkosInHotSlots.map((u) => u.hotSlotIndex),
			);
			const availableHotSlot = Array.from({ length: s.slots }).findIndex(
				(_, i) => !occupiedHotSlots.has(i),
			);

			// Check for ukkos needing to move to cooling
			if (availableCoolSlot !== -1) {
				const ukkoToCool = ukkosHeating.find(
					(u) =>
						u.currentStamina <= threshold &&
						!(
							u.traits.includes("Stubborn") &&
							u.status !== "fainted"
						),
				);
				if (ukkoToCool) {
					// We'll mark this ukko for moving - handled below
					state.ukkos = state.ukkos.map((u) =>
						u.id === ukkoToCool.id
							? {
									...u,
									hotSlotIndex: null,
									coolSlotIndex: availableCoolSlot,
									status: "cooling_off",
								}
							: u,
					);
				}
			}

			// Check for ukkos needing to move back to heating
			if (availableHotSlot !== -1) {
				const ukkoToHeat = ukkosCooling.find(
					(u) => u.currentStamina >= u.maxStamina,
				);
				if (ukkoToHeat) {
					state.ukkos = state.ukkos.map((u) =>
						u.id === ukkoToHeat.id
							? {
									...u,
									coolSlotIndex: null,
									hotSlotIndex: availableHotSlot,
									status: "in_sauna",
								}
							: u,
					);
				}
			}
		}

		// --- 5. LEVELING ---
		const newLevel = calculateSaunaLevel(s.lifetimeLoyly);
		if (newLevel !== s.level) {
			s.level = newLevel;
			// Scale stats based on actual sauna blueprint
			const bp =
				SAUNA_BLUEPRINTS[
					s.blueprintKey as keyof typeof SAUNA_BLUEPRINTS
				];
			if (bp) {
				const levelTempBonus = (newLevel - 1) * bp.tempPerLevel;

				s.baseLoylyBurst =
					bp.baseBurst + (newLevel - 1) * bp.burstPerLevel;
					
				s.minTemp = getAdjustedSaunaTemp(
					bp.baseMinTemp + levelTempBonus,
					state.henkiTier,
				);

				s.maxTemp = getAdjustedSaunaTemp(
					bp.baseMaxTemp + levelTempBonus,
					state.henkiTier,
				);
			}
		}

		return s;
	});

	// --- SPA LOGIC FOR SPECIAL BUILDINGS ---
	// The Spa is stored in specialBuildings, not saunas, so process it separately
	state.specialBuildings.forEach((spa) => {
		if (spa.blueprintKey === "THE_SPA") {
			const ukkosInSpa = state.ukkos.filter(
				(u) => u.locationId === spa.id,
			);
			const hotUkkos = ukkosInSpa.filter(
				(u) => u.hotSlotIndex !== null && u.status === "in_sauna",
			);
			const coolingUkkos = ukkosInSpa.filter(
				(u) => u.coolSlotIndex !== null && u.status === "cooling_off",
			);

			// 1. Generate Maine from hot seat Ukkos (Social / 10 per tick)
			const socialMistCount = hotUkkos.filter((u) =>
				u.traits.includes("SocialMist"),
			).length;
			const socialMistBonus = socialMistCount * hotUkkos.length * 0.1;
			const totalMaine =
				hotUkkos.reduce((sum, u) => sum + u.social / 10, 0) +
				socialMistBonus;
			if (totalMaine > 0) {
				state.maine += totalMaine;
			}

			// 2. Health drain for hot seat Ukkos (2 HP per tick normally, 1 HP with massage therapy)
			const healthDrain = spa.spaState?.hasMassageTherapy ? 1 : 2;
			const healthUpdates: {
				id: string;
				currentHealth: number;
				hotSlotIndex: number | null;
				coolSlotIndex: number | null;
				status: UkkoStatus;
			}[] = [];

			hotUkkos.forEach((ukko) => {
				const newHealth = Math.max(0, ukko.currentHealth - healthDrain);

				// Auto-eject at 10 HP to cooling bench
				if (newHealth <= 10 && ukko.currentHealth > 10) {
					const occupiedCoolSlots = new Set(
						coolingUkkos.map((u) => u.coolSlotIndex),
					);
					const availableSlot = Array.from({
						length: spa.coolingSlots,
					}).findIndex((_, i) => !occupiedCoolSlots.has(i));

					if (availableSlot !== -1) {
						healthUpdates.push({
							id: ukko.id,
							currentHealth: 10,
							hotSlotIndex: null,
							coolSlotIndex: availableSlot,
							status: "cooling_off",
						});
					} else {
						healthUpdates.push({
							id: ukko.id,
							currentHealth: newHealth,
							hotSlotIndex: ukko.hotSlotIndex,
							coolSlotIndex: null,
							status: "in_sauna",
						});
					}
				} else {
					healthUpdates.push({
						id: ukko.id,
						currentHealth: newHealth,
						hotSlotIndex: ukko.hotSlotIndex,
						coolSlotIndex: null,
						status: "in_sauna",
					});
				}
			});

			// Apply all health updates at once
			if (healthUpdates.length > 0) {
				state.ukkos = state.ukkos.map((u) => {
					const update = healthUpdates.find((upd) => upd.id === u.id);
					return update ? { ...u, ...update } : u;
				});
			}

			// 3. Cooling timer logic (5-second global timer)
			const spaState = spa.spaState || { coolingEndTime: null };
			const now = Date.now();

			if (coolingUkkos.length > 0) {
				if (!spaState.coolingEndTime) {
					spaState.coolingEndTime = now + 5000;
				}

				if (now >= spaState.coolingEndTime) {
					const coolingUpdates: {
						id: string;
						currentHealth: number;
						currnetStamina: number;
						hotSlotIndex: number | null;
						coolSlotIndex: number | null;
						status: UkkoStatus;
					}[] = [];

					// Track occupied hot slots - start with current hot ukkos
					const occupiedHotSlots = new Set(
						hotUkkos.map((u) => u.hotSlotIndex),
					);

					coolingUkkos.forEach((ukko) => {
						// Find first available slot not occupied by current hot ukkos OR already assigned ukkos
						const availableSlot = Array.from({
							length: spa.slots,
						}).findIndex((_, i) => !occupiedHotSlots.has(i));

						if (availableSlot !== -1) {
							// Mark this slot as occupied for next iteration
							occupiedHotSlots.add(availableSlot);

							coolingUpdates.push({
								id: ukko.id,
								currentHealth: ukko.maxHealth,
								currnetStamina: ukko.maxStamina,
								hotSlotIndex: availableSlot,
								coolSlotIndex: null,
								status: "in_sauna",
							});
						}
						// If no slot available, ukko stays in cooling (no update)
					});

					if (coolingUpdates.length > 0) {
						state.ukkos = state.ukkos.map((u) => {
							const update = coolingUpdates.find(
								(upd) => upd.id === u.id,
							);
							return update ? { ...u, ...update } : u;
						});
					}

					spaState.coolingEndTime = null;
				}
			} else {
				spaState.coolingEndTime = null;
			}

			spa.spaState = spaState;
		}
	});

	// --- HERITAGE HUT LOGIC FOR SPECIAL BUILDINGS ---
	// The Heritage Hut is stored in specialBuildings, so process it separately
	state.specialBuildings.forEach((hut) => {
		if (hut.blueprintKey === "THE_HERITAGE_HUT") {
			const hutState = hut.heritageHutState || {
				parentMaleId: null,
				parentFemaleId: null,
				heirCreated: false,
			};

			// Find parents in the hut
			const parentMale = state.ukkos.find(
				(u) => u.id === hutState.parentMaleId && u.status !== "dead",
			);
			const parentFemale = state.ukkos.find(
				(u) => u.id === hutState.parentFemaleId && u.status !== "dead",
			);

			// Age the parents (they still age even while locked)
			if (parentMale) {
				parentMale.ageInTicks += 1;
			}
			if (parentFemale) {
				parentFemale.ageInTicks += 1;
			}

			// Check for natural death on parents (locked until death)
			[parentMale, parentFemale].forEach((parent) => {
				if (!parent) return;
				const ageFactor =
					parent.ageInTicks / (parent.lifeExpectancy * 12);
				if (ageFactor > 0.8) {
					const deathChance = (ageFactor - 0.8) * 0.05;
					if (Math.random() < deathChance || ageFactor >= 1.1) {
						parent.status = "dead";
						parent.causeOfDeath = "age";
						sisuGainedThisTick += calculateSisuReward(parent, "age");
					}
				}
			});

			// Update hut state if parents died
			if (parentMale?.status === "dead") {
				hutState.parentMaleId = null;
			}
			if (parentFemale?.status === "dead") {
				hutState.parentFemaleId = null;
			}

			// Reset heirCreated flag if both parents are gone (ready for next breeding)
			if (!hutState.parentMaleId && !hutState.parentFemaleId) {
				hutState.heirCreated = false;
			}

			hut.heritageHutState = hutState;
		}
	});

	// --- SOUL-BEARER'S CABIN LOGIC FOR SPECIAL BUILDINGS ---
	// The Soul-Bearer's Cabin automatically transports dead Ukkos to Spirit Uuni
	state.specialBuildings.forEach((cabin) => {
		if (cabin.blueprintKey === "SOUL_BEARER_CABIN") {
			const cabinState = cabin.soulBearerCabinState || {
				bearerId: null,
				lastProcessTime: null,
				processedCount: 0,
			};

			// Check if bearer exists and is alive
			const bearer = state.ukkos.find(
				(u) => u.id === cabinState.bearerId && u.status !== "dead",
			);

			if (bearer) {
				const now = Date.now();
				const lastProcess = cabinState.lastProcessTime || 0;
				const cooldownMs = 5000;

				// Check if cooldown has passed
				if (now - lastProcess >= cooldownMs) {
					// Find Spirit Uuni
					const spiritUuni = state.specialBuildings.find(
						(sb) => sb.blueprintKey === "SPIRIT_UUNI",
					);

					if (!spiritUuni) return;

					// Check available hot slots in Spirit Uuni
					const occupiedHotSlots = new Set(
						state.ukkos
							.filter(
								(u) =>
									u.locationId === spiritUuni.id &&
									u.hotSlotIndex !== null,
							)
							.map((u) => u.hotSlotIndex!),
					);

					const availableSlot = Array.from({
						length: spiritUuni.slots,
					}).findIndex((_, i) => !occupiedHotSlots.has(i));

					// If Spirit Uuni is full, do nothing
					if (availableSlot === -1) return;

					// Find dead ukkos anywhere in the village (oldest first)
					const deadUkkos = state.ukkos
						.filter((u) => u.status === "dead" && u.causeOfDeath)
						.sort((a, b) => a.ageInTicks - b.ageInTicks);

					if (deadUkkos.length > 0) {
						const ukkoToMove = deadUkkos[0];

						// Calculate transport bonus (wisdom-based)
						const transportBonus = Math.floor(
							5 * (1 + bearer.wisdom * 0.1),
						);

						// Give transport bonus immediately
						state.sisu += transportBonus;

						// Move dead ukko to Spirit Uuni hot slot
						// Spirit Uuni will process it separately
						state.ukkos = state.ukkos.map((u) =>
							u.id === ukkoToMove.id
								? {
										...u,
										locationId: spiritUuni.id,
										hotSlotIndex: availableSlot,
										coolSlotIndex: null,
										yardPosition: null,
									}
								: u,
						);

						// Update cabin state
						cabinState.lastProcessTime = now;
						cabinState.processedCount += 1;
					}
				}

				cabin.soulBearerCabinState = cabinState;
			}
		}
	});

	// 2. UPDATE UKKOS (Health, Stamina, Aging)
	const updatedUkkos = state.ukkos.map((ukko) => {
		if (ukko.status === "dead") return ukko;
		const u = { ...ukko };

		// Apply accumulated löyly from auto-bucket and steam ticks
		const ukkoLoyly = perUkkoLoylyAccumulator.find(
			(entry) => entry.id === ukko.id,
		);
		if (ukkoLoyly) {
			u.totalLoylyGenerated += ukkoLoyly.amount;
		}

		const sauna = [...updatedSaunas, ...state.specialBuildings].find(
			(s) => s.id === u.locationId,
		);
		const agingFactor = u.ageInTicks / (u.lifeExpectancy * 12);

		// A. Logic if associated with a Sauna (Heat or Cooling)
		if (sauna) {
			if (u.status === "cooling_off") {
				// Check for FaintGuardian in sauna (sauna-wide bonus)
				const hasFaintGuardian = state.ukkos.some(
					(ukko) =>
						ukko.locationId === sauna.id &&
						ukko.status === "in_sauna" &&
						ukko.traits.includes("FaintGuardian"),
				);
				const faintGuardianBonus = hasFaintGuardian ? 1.5 : 1.0;
				// FastRecover trait adds 50% stamina regen
				if (u.traits.includes("FastRecover")) {
					u.currentStamina = Math.min(
						u.maxStamina,
						u.currentStamina +
							sauna.staminaRegen * 1.5 * faintGuardianBonus,
					);
				} else {
					u.currentStamina = Math.min(
						u.maxStamina,
						u.currentStamina +
							sauna.staminaRegen * faintGuardianBonus,
					);
				}
				u.currentHealth = Math.min(
					u.maxHealth,
					u.currentHealth + sauna.healthRegen,
				);
			} else {
				// HeatKeeper trait reduces stamina drain by 20%
				if (sauna.currentTemp >= 50) {
					const heatKeepersInSauna = state.ukkos.filter(
						(u) =>
							u.locationId === sauna.id &&
							u.status === "in_sauna" &&
							u.traits.includes("HeatKeeper"),
					).length;
					const reduction = Math.min(heatKeepersInSauna * 0.2, 0.8);
					const staminaDrain = 1 - reduction;
					u.currentStamina = Math.max(
						0,
						u.currentStamina - staminaDrain,
					);
				}
				// Calculate damage threshold based on heat resistance
				// Every 10% heatResist = +10°C to damage threshold (base 70°C)
				// HeatLover trait adds additional +20% (+20°C)
				const heatResistTotal =
					u.heatResist + (u.traits.includes("HeatLover") ? 0.2 : 0);
				const damageThreshold = 70 + heatResistTotal * 100;

				// IronLungs trait: immune to Smoke Sauna damage
				const hasIronLungsImmunity =
					u.traits.includes("IronLungs") && sauna.type === "Smoke";

				if (
					sauna.currentTemp > damageThreshold &&
					!hasIronLungsImmunity
				) {
					// Damage calculation uses total heat resistance (base + trait)
					let damage =
						sauna.currentTemp * 0.02 * (1 - heatResistTotal);
					if (u.status === "fainted") damage *= 2;
					if (agingFactor > 1.0) damage *= 2;
					u.currentHealth -= damage;
				}
			}
		}

		// --- WISDOM & DRUNK DECAY ---

		// A. Wisdom
		let wisdom = u.baseWisdom + Math.floor(u.ageInTicks / 120); // +1 per 10 years
		// Masochist trait adds +6.67 (20% more löyly when health < 50%)
		if (
			u.traits.includes("Masochist") &&
			u.currentHealth < u.maxHealth * 0.5
		)
			wisdom += 6.67;
		u.wisdom = wisdom;

		u.drunkenness = Math.max(0, u.drunkenness - 1);

		// B. Aging
		u.ageInTicks += 1;
		const ageFactor = u.ageInTicks / (u.lifeExpectancy * 12);

		// C. Fainting & Death
		if (u.currentStamina <= 0 && u.status === "in_sauna")
			u.status = "fainted";

		let causeOfDeath: "heat" | "age" | null = null;

		// Check Health First
		if (u.currentHealth <= 0) {
			causeOfDeath = "heat";
		} else {
			// Check Natural Death probability
			const randomDeathChance =
				ageFactor > 0.8 ? (ageFactor - 0.8) * 0.05 : 0;
			if (ageFactor >= 1.1 || Math.random() < randomDeathChance) {
				causeOfDeath = "age";
			}
		}

		if (causeOfDeath) {
			u.status = "dead";
			u.causeOfDeath = causeOfDeath;
			u.yardPosition = null;
			sisuGainedThisTick += calculateSisuReward(u, causeOfDeath);
		}

		// D. RestlessSpirit: Switch saunas every 60s (720 ticks)
		if (
			u.traits.includes("RestlessSpirit") &&
			u.locationId &&
			u.status !== "dead" &&
			state.totalTicks % 720 === 0
		) {
			const otherSaunas = state.saunas.filter(
				(s) => s.id !== u.locationId,
			);
			if (otherSaunas.length > 0) {
				// Shuffle for randomness
				const shuffledSaunas = otherSaunas.sort(
					() => Math.random() - 0.5,
				);
				for (const sauna of shuffledSaunas) {
					const ukkosInSauna = state.ukkos.filter(
						(ukko) => ukko.locationId === sauna.id,
					);
					const occupiedCoolSlots = new Set(
						ukkosInSauna
							.filter((ukko) => ukko.coolSlotIndex !== null)
							.map((ukko) => ukko.coolSlotIndex),
					);
					const availableCoolSlot = Array.from({
						length: sauna.coolingSlots,
					}).findIndex((_, i) => !occupiedCoolSlots.has(i));
					if (availableCoolSlot !== -1) {
						u.locationId = sauna.id;
						u.hotSlotIndex = null;
						u.coolSlotIndex = availableCoolSlot;
						u.status = "cooling_off";
						break;
					}
				}
			}
		}

		return u;
	});

	// Apply Maine multiplier to löyly generation (every 1 Maine = +0.01%)
	const maineMultiplier = 1 + state.maine * 0.0001;
	const loylyAfterMultiplier = extraLoyly * maineMultiplier;

	//console.log(state.totalTicks);
	return {
		...state,
		totalTicks: state.totalTicks + 1,
		loyly: state.loyly + loylyAfterMultiplier,
		sisu: state.sisu + sisuGainedThisTick,
		saunas: updatedSaunas,
		ukkos: updatedUkkos,
	};
};
