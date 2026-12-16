import { type SaunaVisual } from "./saunaBlueprints";
export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";
export type UkkoStatus =
	| "idle"
	| "in_sauna"
	| "cooling_off"
	| "fainted"
	| "dead";
export type UkkoTrait =
	// Ukko traits (seven draftable, one legacy)
	| "HeatLover" // +20% Heat Resistance
	| "SisuSpirit" // +50% Sisu value upon death
	| "IronLungs" // Immune to heat damage in Smoke Saunas
	| "FastRecover" // +50% Stamina regeneration while cooling off
	| "Masochist" // +20% personal burst and steam production below 50% health
	| "Fragile" // -50% Max Health
	| "HeavyDrinker" // Inactive legacy trait, still inheritable from older workers
	| "Stubborn" // Cannot be moved out of hot seat unless fainted
	// Female Akka traits
	| "SteamWhisperer" // +10% personal burst and steam production
	| "StoneTender" // +15% personal steam production
	| "HeatKeeper" // -20% sauna stamina drain per active bearer, capped at 80%
	| "WaterBender" // Local water cooldown -1s, up to 2 active WaterBenders
	| "SocialMist" // +1 effective Social per active bearer in the sauna
	| "FaintGuardian" // +50% stamina recovery for cooling workers while active, non-stacking
	| "RestlessSpirit" // Attempts to move to another cooling bench every 60 global ticks
	| "JealousGhost" // -50% sauna Löyly with another active female
	| "Melancholy"; // -50% Social, +50% Wisdom

export const TRAIT_DESCRIPTIONS: Record<UkkoTrait, string> = {
	// Male traits
	HeatLover: "+20% Heat Resistance - withstand +20°C higher temps",
	SisuSpirit: "+50% Sisu value upon death",
	IronLungs:
		"Immune to heat damage in Smoke Saunas. Stamina drain, fainting and aging still apply.",
	FastRecover: "+50% Stamina regen while cooling off",
	Masochist: "20% more Löyly when Health < 50%",
	Fragile: "-50% Max Health",
	HeavyDrinker: "Drink every 12 ticks or -50% Stamina (not yet implemented)",
	Stubborn: "Cannot be moved from hot seat unless fainted",
	// Female traits
	SteamWhisperer: "This worker produces 10% more Löyly from water bursts and steam.",
	StoneTender: "This worker produces 15% more Löyly from steam, including steam left on the next throw.",
	HeatKeeper:
		"Reduces stamina drain for all ukkos in sauna by 20%. Stacks up to 80%.",
	WaterBender:
		"Each active WaterBender cuts manual and automatic water cooldowns by 1s. Only 2 count per sauna (3s minimum).",
	SocialMist: "All ukkos in sauna get +1 effective Social. Stacks.",
	FaintGuardian:
		"All ukkos in sauna recover stamina 50% faster while cooling. Does not stack.",
	RestlessSpirit:
		"Switches to a random sauna every 60s. Enters cooling slot.",
	JealousGhost: "-50% löyly for all ukkos if another female in same sauna.",
	Melancholy: "-50% Social, +50% Wisdom",
};

export interface UkkoAppearance {
	seed: number;
	skinKey: string;
	hairKey: string;
	hairStyle: string;
	towelKey: string;
	bodyType: string;
	accessory: string;
}
export interface Ukko {
	id: string;
	name: string;
	rarity: Rarity;
	archetype: string;
	traits: UkkoTrait[];
	appearance: UkkoAppearance;
	gender: "male" | "female";

	// Health & Life
	lifeExpectancy: number; // years
	maxHealth: number;
	currentHealth: number;
	ageInTicks: number; // 1 tick = 1 month

	// Stats
	heatResist: number;
	maxStamina: number;
	currentStamina: number;
	alcoholTolerance: number;
	drunkenness: number; // 0-100

	// Social & Wisdom
	social: number; // Stored Social before sauna-wide effects
	baseWisdom: number; // Wisdom before the age bonus
	wisdom: number; // Current total (base + age bonus)

	// State
	status: UkkoStatus;
	causeOfDeath?: "heat" | "age" | null;
	deathTick?: number; // Absent for living Ukkos and deaths in older saves
	locationId: string | null;
	yardPosition: number | null;
	hotSlotIndex: number | null;
	coolSlotIndex: number | null;
	totalLoylyGenerated: number;

	// Automation
	autoCoolDown: boolean;
	autoDrink: boolean;
}

export interface SaunaUpgrades {
	benchLevel: number; // +1 Worker Slot
	porchLevel: number; // +1 Cooling Slot
	insulationLevel: number; // +0.5 seconds of steam per level
	stoneQuality: number; // +1 base Löyly per second of steam per level
	hasAutoBucket: boolean; // Auto-Bucket purchased
	autoBucketOn: boolean; // Auto-Bucket enabled
	hasAutoRest: boolean; // Auto-rest upgrade purchased
	autoRestOn: boolean; // Auto-rest enabled
	autoRestThreshold: number; // Stamina threshold to move to cooling (default 10)
}

export interface Sauna {
	id: string;
	blueprintKey: string;
	name: string;
	icon: string;
	type: "Electric" | "Wood" | "Smoke" | "Barrel" | "Special";
	tier: number;
	level: number;
	lifetimeLoyly: number; // The XP field
	isSpecial?: boolean;

	// Dynamic Stats
	slots: number;
	coolingSlots: number;
	staminaRegen: number;
	healthRegen: number;

	// Limits
	maxSlots: number;
	maxCoolingSlots: number;
	maxStoneQuality: number;
	maxInsulationLevel: number;

	// Temperature Logic
	targetTemp: number; // Where the slider is set
	currentTemp: number; // The actual heat (moves via heatingSpeed)
	heatingSpeed: number; // Degrees per second

	// Loyly Logic
	baseLoylyBurst: number; // Base Löyly per water throw
	loylyDecay: number; // Base Löyly per second of steam

	loylyTicksLeft: number; // Remaining steam in seconds, including fractional ticks
	lastWaterThrownAt: number;

	// Grid Position
	gridX: number;
	gridY: number;

	minTemp: number;
	maxTemp: number;

	upgrades: SaunaUpgrades;

	visual: SaunaVisual;

	// Spa-specific state (only used by THE_SPA)
	spaState?: {
		coolingEndTime: number | null;
		readyIds?: string[]; // Recovered workers waiting for a hot seat
		hasMassageTherapy?: boolean; // Reduces health drain from 2 to 1 HP/tick
	};

	// Heritage Hut-specific state (only used by THE_HERITAGE_HUT)
	heritageHutState?: {
		parentMaleId: string | null; // Male parent assigned to slot 0
		parentFemaleId: string | null; // Female parent assigned to slot 1
		heirCreated: boolean; // Whether heir has been bred from these parents
	};

	// Soul-Bearer's Cabin-specific state (only used by SOUL_BEARER_CABIN)
	soulBearerCabinState?: {
		bearerId: string | null; // ID of the Ukko serving as Soul-Bearer
		lastProcessTime: number | null; // Timestamp of last soul processing
		processedCount: number; // Total souls processed
	};
}

export type SpecialBuilding = Sauna;

export interface CoolingZone {
	id: string;
	name: string;
	type: "shower" | "lake" | "avanto";
	slots: number;
	staminaRegen: number;
	healthRegen: number;
}

// Spa-specific types
export interface SpaState {
	coolingUkkos: { ukkoId: string; startTime: number }[];
	coolingTimerEnd: number | null;
}
