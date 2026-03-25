import { type SaunaVisual } from "./saunaBlueprints";
export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";
export type UkkoStatus =
	| "idle"
	| "in_sauna"
	| "cooling_off"
	| "fainted"
	| "dead";
export type UkkoTrait =
	// Male Ukko traits
	| "HeatLover" // +20% Heat Resistance
	| "SisuSpirit" // +50% Sisu value upon death
	| "IronLungs" // Immune to smoke sauna damage
	| "FastRecover" // +50% Stamina regeneration while cooling off
	| "Masochist" // 20% more Löyly generated when Health < 50%
	| "Fragile" // -50% Max Health
	| "HeavyDrinker" // Must drink every 12 ticks or -50% Stamina
	| "Stubborn" // Cannot be moved out of hot seat unless fainted
	// Female Akka traits
	| "SteamWhisperer" // +10% Löyly generation
	| "StoneTender" // +15% Löyly decay value
	| "HeatKeeper" // +20% heat retention
	| "WaterBender" // Auto-throw cooldown -1s
	| "SocialMist" // +1 Social to all Ukkos
	| "FaintGuardian" // 50% faster auto-rest
	| "RestlessSpirit" // Randomly switches saunas
	| "JealousGhost" // -10% Löyly if another female present
	| "Melancholy"; // -20% Social, +10% Wisdom

export const TRAIT_DESCRIPTIONS: Record<UkkoTrait, string> = {
	// Male traits
	HeatLover: "+20% Heat Resistance - withstand +20°C higher temps",
	SisuSpirit: "+50% Sisu value upon death",
	IronLungs: "Immune to smoke sauna damage (not yet implemented)",
	FastRecover: "+50% Stamina regen while cooling off",
	Masochist: "20% more Löyly when Health < 50%",
	Fragile: "-50% Max Health",
	HeavyDrinker: "Drink every 12 ticks or -50% Stamina (not yet implemented)",
	Stubborn: "Cannot be moved from hot seat unless fainted",
	// Female traits
	SteamWhisperer: "+10% Löyly generation in sauna (not yet implemented)",
	StoneTender: "+15% Löyly decay value (steam ticks) (not yet implemented)",
	HeatKeeper: "+20% heat retention (not yet implemented)",
	WaterBender: "Auto-throw cooldown -1 second (not yet implemented)",
	SocialMist: "+1 Social to all Ukkos in sauna (not yet implemented)",
	FaintGuardian: "50% faster auto-rest for fainted (not yet implemented)",
	RestlessSpirit: "Randomly switches saunas every 60s (not yet implemented)",
	JealousGhost: "-10% Löyly if another female present (not yet implemented)",
	Melancholy: "-20% Social, +10% Wisdom (not yet implemented)",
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
	social: number; // 1 - 10
	baseWisdom: number; // 0 - 10
	wisdom: number; // Current total (base + age bonus)

	// State
	status: UkkoStatus;
	causeOfDeath?: "heat" | "age" | null;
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
	insulationLevel: number; // -10% damage per level
	stoneQuality: number; // +1 Loyly Decay per level
	hasAutoBucket: boolean; // Toggleable
	autoBucketOn: boolean; // The actual toggle state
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
	baseLoylyBurst: number; // The +3 value
	loylyDecay: number; // The +1 value

	loylyTicksLeft: number;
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
		hasMassageTherapy?: boolean; // Reduces health drain from 2 to 1 HP/tick
	};

  // Heritage Hut-specific state (only used by THE_HERITAGE_HUT)
  heritageHutState?: {
    parentMaleId: string | null; // ID of male Ukko locked in hut
    parentFemaleId: string | null; // ID of female Akka locked in hut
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
