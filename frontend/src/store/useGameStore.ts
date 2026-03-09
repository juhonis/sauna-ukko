import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { type Ukko, type Sauna, type CoolingZone } from '../types/game';
import { calculateSisuReward } from '../engine/calculations';
import { generateRandomUkko } from '../engine/ukkoGenerator';

interface GameState {
	// Currencies
	loyly: number;
	sisu: number;

	// Entities
	ukkos: Ukko[];
	saunas: Sauna[];
	
	// Actions
	addLoyly: (amount: number) => void;
	addSisu: (amount: number) => void;
	recruitUkko: (ukko: Partial<Ukko>) => void;
	updateUkko: (id: string, updates: Partial<Ukko>) => void;
	updateSauna: (id: string, updates: Partial<Sauna>) => void;
	setSaunaHeat: (id: string, heat: number) => void;
	throwWater: (saunaId: string) => void;
	removeUkko: (id: string) => void;
	draftBoard: Ukko[];
	refreshDraft: (tier: 'Volunteer' | 'Hero' | 'Legend') => void;
	claimDraftUkko: (index: number) => void;
	coolingZones: CoolingZone[];

	tick: () => void; // This will be called by the Game Loop
}

export const useGameStore = create<GameState>((set) => ({
	loyly: 0,
	sisu: 0,
	ukkos: [],
	saunas: [
		{
			id: 'initial-sauna',
			name: 'Old Electric Sauna',
			type: 'Electric',
			level: 1,
			slots: 3,
			coolingSlots: 1,
			staminaRegen: 3,
			healthRegen: 1,
			currentHeat: 20,
			insulation: 0.95,
			loylyMultiplier: 1,
			loylyTicksLeft: 0,
			lastWaterThrownAt: 0
		}
	],

	addLoyly: (amount) => set((state) => ({ loyly: state.loyly + amount })),
	addSisu: (amount) => set((state) => ({ sisu: state.sisu + amount })),

	recruitUkko: (newUkko) => set((state) => ({
		ukkos: [...state.ukkos, {
			id: uuidv4(),
			name: 'New Ukko',
			rarity: 'Common',
			traits: [],
			lifeExpectancy: 1000,
			maxHealth: 100,
			currentHealth: 100,
			ageInTicks: 0,
			heatResist: 0.1,
			maxStamina: 100,
			currentStamina: 100,
			alcoholTolerance: 5,
			status: 'idle',
			locationId: null,
			totalLoylyGenerated: 0,
			autoCoolDown: false,
			autoDrink: false,
			...newUkko
		}]
	})),

	coolingZones: [
        {
            id: 'basic-shower',
            name: 'Cold Shower',
            type: 'shower',
            slots: 2,
            staminaRegen: 10, // Recovers 10 stamina per tick
            healthRegen: 1,   // Recovers 1 HP per tick
        }
    ],


	updateUkko: (id, updates) => set((state) => ({
		ukkos: state.ukkos.map(u => u.id === id ? { ...u, ...updates } : u)
	})),

	updateSauna: (id, updates) => set((state) => ({
		saunas: state.saunas.map(s => s.id === id ? { ...s, ...updates } : s)
	})),

	setSaunaHeat: (id, heat) => set((state) => ({
		saunas: state.saunas.map(s => s.id === id ? { ...s, currentHeat: heat } : s)
	})),

	throwWater: (saunaId) => set((state) => {
		const sauna = state.saunas.find(s => s.id === saunaId);
		if (!sauna) return state;

		const now = Date.now();
		const cooldownMs = 5000;
		if (now - sauna.lastWaterThrownAt < cooldownMs) return state; // Still on cooldown

		// 1. Calculate the Burst
		// Multiplier = Heat / 50 (e.g., 100 degrees = 2x multiplier)
		const heatMultiplier = sauna.currentHeat / 50;
		const activeUkkos = state.ukkos.filter(u => u.locationId === saunaId && u.status === 'in_sauna');
		
		// No Ukkos, no löyly?  Let's say Ukkos are required.
		if (activeUkkos.length === 0) return state;

		const burstAmount = 3 * heatMultiplier * activeUkkos.length;
		const perUkkoBurst = 3 * heatMultiplier;

		return {
			loyly: state.loyly + burstAmount,
			ukkos: state.ukkos.map(u => 
				u.locationId === saunaId && u.status === 'in_sauna' 
				? { ...u, totalLoylyGenerated: u.totalLoylyGenerated + perUkkoBurst }
				: u
			),
			saunas: state.saunas.map(s => s.id === saunaId ? { 
				...s, 
				lastWaterThrownAt: now,
				loylyTicksLeft: 3 // Set up the next 3 seconds of +1
			} : s)
		};
	}),

	removeUkko: (id: string) => set((state) => ({
		ukkos: state.ukkos.filter(u => u.id !== id)
	})),

	draftBoard: [],

	refreshDraft: (tier) => set((state) => {
		const cost = tier === 'Hero' ? 5 : tier === 'Legend' ? 50 : 0;
		if (state.sisu < cost) return state;

		return {
		sisu: state.sisu - cost,
		draftBoard: [
			generateRandomUkko(tier),
			generateRandomUkko(tier),
			generateRandomUkko(tier)
		]
		};
	}),

	claimDraftUkko: (index) => set((state) => {
		const ukko = state.draftBoard[index];
		if (!ukko) return state;

		return {
		ukkos: [...state.ukkos, ukko],
		draftBoard: state.draftBoard.map((u, i) => i === index ? null : u).filter(Boolean) as Ukko[]
		};
	}),

	// THE GAME TICK
	// This is where all the math happens every second
	tick: () => set((state) => {
		let extraLoyly = 0;
		let sisuGainedThisTick = 0;

		// 1. PRE-CALCULATE LÖYLY GENERATION
		// We do this first so totalLoylyGenerated is up-to-date for Sisu calculation if an Ukko dies this tick.
		const ukkoLoylyIncrements: Record<string, number> = {};
		
		const updatedSaunas = state.saunas.map(sauna => {
			if (sauna.loylyTicksLeft > 0) {
				const activeUkkos = state.ukkos.filter(u => 
					u.locationId === sauna.id && 
					u.status === 'in_sauna'
				);

				const heatMultiplier = sauna.currentHeat / 50;
				const tickLoyly = (1 * heatMultiplier * activeUkkos.length);
				extraLoyly += tickLoyly;

				if (activeUkkos.length > 0) {
					const perUkko = 1 * heatMultiplier;
					activeUkkos.forEach(u => {
						ukkoLoylyIncrements[u.id] = (ukkoLoylyIncrements[u.id] || 0) + perUkko;
					});
				}

				return { ...sauna, loylyTicksLeft: sauna.loylyTicksLeft - 1 };
			}
			return sauna;
		});

		// 2. UPDATE UKKOS (Health, Stamina, Aging, Sisu)
		const updatedUkkos = state.ukkos.map(ukko => {
			if (ukko.status === 'dead') return ukko;

			let { currentHealth, currentStamina, ageInTicks, status, totalLoylyGenerated, maxHealth, maxStamina } = ukko;
			const sauna = state.saunas.find(s => s.id === ukko.locationId);

			if (sauna) {
				// RECOVERY LOGIC (Cooling Off)
				if (status === 'cooling_off') {
					currentStamina = Math.min(maxStamina, currentStamina + sauna.staminaRegen);
					currentHealth = Math.min(maxHealth, currentHealth +sauna.healthRegen);
					
				} else {
					currentStamina = Math.max(0, currentStamina - 1);
					if (sauna.currentHeat > 70) {
						let damage = (sauna.currentHeat * 0.02) * (1 - ukko.heatResist);
						if (status === 'fainted') damage *= 2;
						currentHealth -= damage;
					}
				}
			}
			
			
			// Add any Löyly generated in this tick
			if (ukkoLoylyIncrements[ukko.id]) {
				totalLoylyGenerated += ukkoLoylyIncrements[ukko.id];
				// console.log(`Ukko ${ukko.name} +${ukkoLoylyIncrements[ukko.id].toFixed(2)} Löyly (Total: ${totalLoylyGenerated.toFixed(2)})`);
			}

			ageInTicks += 1;
			const agingFactor = ageInTicks / ukko.lifeExpectancy;

			// Stamina Drain / Recovery
			if (status === 'in_sauna') {
				currentStamina = Math.max(0, currentStamina - 1);
			} else if (status === 'cooling_off') {
				currentStamina = Math.min(ukko.maxStamina, currentStamina + 5); // Base regen
			}

			// Fainting Logic
			if (currentStamina <= 0 && status === 'in_sauna') {
				status = 'fainted';
			}

			// Damage Logic
			if (sauna && (status === 'in_sauna' || status === 'fainted')) {
				if (sauna.currentHeat > 70) {
					let damage = (sauna.currentHeat * 0.02) * (1 - ukko.heatResist);
					
					// Fainted Ukkos take double damage!
					if (status === 'fainted') {
						damage *= 2;
					}
					// Old age as penalty
					if (agingFactor > 1.0) {
						damage *= 2;
					}
					
					currentHealth -= damage;
				}
			}

			// Death & Sisu Calculation
      		let causeOfDeath: 'heat' | 'age' | null = null;

			if (currentHealth <= 0) {
				causeOfDeath = 'heat';
				status = 'dead';
			} else if (agingFactor > 1.15) {
				causeOfDeath = 'age';
				status = 'dead';
			}

			if (status === 'dead' && causeOfDeath) {
				const sisuReward = calculateSisuReward({ ...ukko, totalLoylyGenerated }, causeOfDeath);
				console.log(`Ukko ${ukko.name} died from ${causeOfDeath}. Sisu reward: ${sisuReward}. Total Löyly: ${totalLoylyGenerated}`);
				sisuGainedThisTick += sisuReward;
			}

			return { ...ukko, currentHealth, currentStamina, ageInTicks, status, totalLoylyGenerated };
		});

		if (sisuGainedThisTick > 0) {
			console.log(`Total Sisu gained this tick: ${sisuGainedThisTick}`);
		}

		return {
			loyly: state.loyly + extraLoyly,
			sisu: state.sisu + sisuGainedThisTick,
			saunas: updatedSaunas, 
			ukkos: updatedUkkos
		};
	})
}))