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
		}
	],

	addLoyly: (amount) => set((state) => ({ loyly: state.loyly + amount })),
	addSisu: (amount) => set((state) => ({ sisu: state.sisu + amount })),

	recruitUkko: (newUkko) => set((state) => ({
		ukkos: [...state.ukkos, {
			id: uuidv4(),
			name: 'New Ukko',
			rarity: 'Common',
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

	throwWater: (saunaId: string) => set((state) => ({
		saunas: state.saunas.map(s => 
			s.id === saunaId ? { ...s, currentHeat: Math.min(s.currentHeat + 10, 120) } : s
		)
	})),

	// THE GAME TICK
	// This is where all the math happens every second
	tick: () => set((state) => {
		let newLoyly = state.loyly;
		
		const updatedUkkos = state.ukkos.map(ukko => {
			if (ukko.status === 'dead') return ukko;

			let { currentHealth, currentStamina, ageInTicks, status } = ukko;
			
			// 1. Handle Aging
			ageInTicks += 1;

			// 2. Logic if in Sauna
			if (status === 'in_sauna') {
				const sauna = state.saunas.find(s => s.id === ukko.locationId);
				if (sauna) {
					// Generate Loyly based on Heat
					newLoyly += (sauna.currentHeat * 0.1) * sauna.loylyMultiplier;
					
					// Lose Stamina
					currentStamina -= 1;
					
					// Take Damage if too hot
					if (sauna.currentHeat > 70) {
						currentHealth -= (sauna.currentHeat * 0.01) * (1 - ukko.heatResist);
					}
				}
			}

			// 3. Death Checks
			if (currentHealth <= 0 || ageInTicks > ukko.lifeExpectancy * 1.15) {
				status = 'dead';
				// We would handle SISU gain here in the next step!
			}

			return { ...ukko, currentHealth, currentStamina, ageInTicks, status };
		});

		return {
			loyly: newLoyly,
			ukkos: updatedUkkos
		};
	})
}));