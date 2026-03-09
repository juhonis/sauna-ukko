import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { type Ukko, type Sauna } from '../types/game';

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
			slots: 2,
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
		const ukkoCount = state.ukkos.filter(u => u.locationId === saunaId && u.status === 'in_sauna').length;
		
		// No Ukkos, no löyly?  Let's say Ukkos are required.
		if (ukkoCount === 0) return state;

		const burstAmount = 3 * heatMultiplier * ukkoCount;

		return {
			loyly: state.loyly + burstAmount,
			saunas: state.saunas.map(s => s.id === saunaId ? { 
				...s, 
				lastWaterThrownAt: now,
				loylyTicksLeft: 3 // Set up the next 3 seconds of +1
			} : s)
		};
	}),

	// THE GAME TICK
	// This is where all the math happens every second
	tick: () => set((state) => {
		let extraLoyly = 0;

		const updatedSaunas = state.saunas.map(sauna => {
			if (sauna.loylyTicksLeft > 0) {
				const ukkoCount = state.ukkos.filter(u => u.locationId === sauna.id && u.status === 'in_sauna').length;
				const heatMultiplier = sauna.currentHeat / 50;
				
				extraLoyly += (1 * heatMultiplier * ukkoCount);
				return { ...sauna, loylyTicksLeft: sauna.loylyTicksLeft - 1 };
			}
			return sauna;
		});

		const updatedUkkos = state.ukkos.map(ukko => {
			if (ukko.status === 'dead') return ukko;

			const sauna = state.saunas.find(s => s.id === ukko.locationId);
			let { currentHealth, currentStamina, ageInTicks, status } = ukko;
			
			ageInTicks += 1;

			if (status === 'in_sauna' && sauna) {
				currentStamina -= 1;
				// High heat damage
				if (sauna.currentHeat > 70) {
				const damage = (sauna.currentHeat * 0.02) * (1 - ukko.heatResist);
				currentHealth -= damage;
				}
			}

			if (currentHealth <= 0 || ageInTicks > ukko.lifeExpectancy * 1.15) {
				status = 'dead';
				// Logic for SISU gain would trigger here
			}

			return { ...ukko, currentHealth, currentStamina, ageInTicks, status };
		});

		return {
			loyly: state.loyly + extraLoyly,
			saunas: updatedSaunas, 
			ukkos: updatedUkkos
		};
	})
}))