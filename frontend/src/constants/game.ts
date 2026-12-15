export const YARD_CONFIG = {
	COLS: 4,
	ROWS: 5,
} as const;

export const VILLAGE_MAP_CONFIG = {
	COLS: 12,
	ROWS: 6,
} as const;

export const DRAFT_COSTS = {
	Volunteer: 20, // Cost when no free rolls left
	Hero: 100,
	Legend: 500,
	Grandmaster: 1000,
} as const;

export const DRAFT_REFRESH_MULTIPLIER = 2;

export function getDraftCosts(prestigeLevel: number) {
	const multiplier = DRAFT_REFRESH_MULTIPLIER ** prestigeLevel;
	return {
		Volunteer: DRAFT_COSTS.Volunteer * multiplier,
		Hero: DRAFT_COSTS.Hero * multiplier,
		Legend: DRAFT_COSTS.Legend * multiplier,
		Grandmaster: DRAFT_COSTS.Grandmaster * multiplier,
	};
}

export const DRAFT_PRESTIGE_COST = 50000;

// Roman numerals for prestige levels (0-20)
export const ROMAN_NUMERALS = [
	"",
	"I",
	"II",
	"III",
	"IV",
	"V",
	"VI",
	"VII",
	"VIII",
	"IX",
	"X",
	"XI",
	"XII",
	"XIII",
	"XIV",
	"XV",
	"XVI",
	"XVII",
	"XVIII",
	"XIX",
	"XX",
];
