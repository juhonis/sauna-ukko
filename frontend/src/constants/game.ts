export const YARD_CONFIG = {
	COLS: 4,
	ROWS: 5,
} as const;

export const VILLAGE_MAP_CONFIG = {
	COLS: 12,
	ROWS: 6,
	MAX_COLS: 30,
	EXPANSION_COLS: 2,
	BASE_EXPANSION_COST: 1000,
} as const;

export function getLandExpansion(columns: number) {
	const { COLS, MAX_COLS, EXPANSION_COLS, BASE_EXPANSION_COST } =
		VILLAGE_MAP_CONFIG;
	const purchased = Math.floor((columns - COLS) / EXPANSION_COLS);
	const total = (MAX_COLS - COLS) / EXPANSION_COLS;
	return {
		purchased,
		total,
		cost: columns >= MAX_COLS ? null : BASE_EXPANSION_COST * 2 ** purchased,
		nextColumns: Math.min(columns + EXPANSION_COLS, MAX_COLS),
	};
}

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
