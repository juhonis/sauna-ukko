import { v4 as uuidv4 } from "uuid";
import { type Ukko, type Rarity, type UkkoTrait } from "../types/game";
import { generateAppearance } from "./appearanceGenerator";

const MALE_NAMES = [
	"Pekka",
	"Juhani",
	"Matti",
	"Seppo",
	"Antti",
	"Ville",
	"Eero",
	"Mikko",
];
const FEMALE_NAMES = [
	"Liisa",
	"Anna",
	"Maria",
	"Sari",
	"Laura",
	"Johanna",
	"Emma",
	"Sofia",
];

// Male Ukko traits
const TRAIT_WEIGHTS_MALE: { trait: UkkoTrait | null; weight: number }[] = [
	// Positive traits
	{ trait: "HeatLover", weight: 15 },
	{ trait: "SisuSpirit", weight: 10 },
	{ trait: "IronLungs", weight: 12 },
	{ trait: "FastRecover", weight: 15 },
	// Neutral
	{ trait: "Masochist", weight: 10 },
	// Negative traits
	{ trait: "Fragile", weight: 20 },
	// HeavyDrinker’s former draw consumes one slot without granting a trait.
	{ trait: null, weight: 15 },
	{ trait: "Stubborn", weight: 12 },
];

// Female Akka traits
const TRAIT_WEIGHTS_FEMALE: { trait: UkkoTrait; weight: number }[] = [
	// Positive traits
	{ trait: "SteamWhisperer", weight: 15 },
	{ trait: "StoneTender", weight: 12 },
	{ trait: "HeatKeeper", weight: 10 },
	{ trait: "WaterBender", weight: 15 },
	{ trait: "SocialMist", weight: 10 },
	{ trait: "FaintGuardian", weight: 12 },
	// Neutral
	{ trait: "RestlessSpirit", weight: 10 },
	// Negative traits
	{ trait: "JealousGhost", weight: 18 },
	{ trait: "Melancholy", weight: 8 },
];

function rollTraits(count: number, isFemale: boolean): UkkoTrait[] {
	const traits: UkkoTrait[] = [];
	const available = isFemale
		? [...TRAIT_WEIGHTS_FEMALE]
		: [...TRAIT_WEIGHTS_MALE];

	for (let i = 0; i < count && available.length > 0; i++) {
		const totalWeight = available.reduce((sum, t) => sum + t.weight, 0);
		let roll = Math.random() * totalWeight;

		for (let j = 0; j < available.length; j++) {
			roll -= available[j].weight;
			if (roll <= 0) {
				const [draw] = available.splice(j, 1);
				if (draw.trait !== null) traits.push(draw.trait);
				break;
			}
		}
	}

	return traits;
}

export const ARCHETYPES = {
	ATHLETE: {
		social: [3, 5],
		baseWisdom: 0,
		stamina: 1.5,
		health: 1.5,
		heatRes: 1.0,
	},
	OLD_TIMER: {
		social: [4, 6],
		baseWisdom: 8,
		stamina: 0.7,
		health: 0.8,
		heatRes: 1.5,
	},
	HERMIT: {
		social: [1, 1],
		baseWisdom: 5,
		stamina: 1.0,
		health: 1.0,
		heatRes: 1.3,
	},
	PARTY_ANIMAL: {
		social: [8, 10],
		baseWisdom: 0,
		stamina: 0.8,
		health: 1.0,
		heatRes: 0.8,
	},
	AVERAGE_JOE: {
		social: [4, 6],
		baseWisdom: 2,
		stamina: 1.0,
		health: 1.0,
		heatRes: 1.0,
	},
};

export const generateRandomUkko = (
	tier: string,
	prestigeLevel: number = 0,
): Ukko => {
	const seed = Math.floor(Math.random() * 1000000);
	const appearance = generateAppearance(seed);

	// Roll rarity
	let rarity: Rarity = "Common";
	const roll = Math.random() * 100;

	if (tier === "Grandmaster") {
		if (roll > 70) rarity = "Legendary";
		else if (roll > 10) rarity = "Epic";
		else rarity = "Rare";
	} else if (tier === "Legend") {
		if (roll > 85) rarity = "Legendary";
		else if (roll > 40) rarity = "Epic";
		else rarity = "Rare";
	} else if (tier === "Hero") {
		if (roll > 95) rarity = "Legendary";
		else if (roll > 80) rarity = "Epic";
		else if (roll > 20) rarity = "Rare";
	} else {
		if (roll > 99) rarity = "Epic";
		else if (roll > 85) rarity = "Rare";
	}

	let isFemale = false;
	// Draft Prestige I unlocks a 10% Akka chance per candidate.
	if (prestigeLevel > 0) {
		isFemale = Math.random() < 0.1;
	}
	const gender = isFemale ? "female" : "male";

	const archKeys = Object.keys(ARCHETYPES);
	const archKey = archKeys[
		Math.floor(Math.random() * archKeys.length)
	] as keyof typeof ARCHETYPES;
	const arch = ARCHETYPES[archKey];

	const rarityMult = { Common: 1, Rare: 1.2, Epic: 1.5, Legendary: 2.5 }[
		rarity
	];

	// Apply prestige multiplier: base × (1 + prestigeLevel × 0.25)
	const prestigeMult = 1 + prestigeLevel * 0.25;

	const traits = rollTraits(
		rarity === "Legendary" ? 3 : rarity === "Epic" ? 2 : 1,
		isFemale,
	);

	// Only maximum HP and heat resistance use the prestige multiplier.
	let socialBase =
		Math.floor(Math.random() * (arch.social[1] - arch.social[0] + 1)) +
		arch.social[0];

	let baseWisdom = arch.baseWisdom;

	// Apply Melancholy trait modifiers
	if (traits.includes("Melancholy")) {
		socialBase *= 0.5;
		baseWisdom *= 1.5;
	}

	let baseHealth = 100 * arch.health * rarityMult * prestigeMult;
	if (traits.includes("Fragile")) baseHealth *= 0.5;

	const baseHeatResistance = 0.1 * arch.heatRes * rarityMult * prestigeMult;
	const baseStamina = 100 * arch.stamina * rarityMult;

	const names = isFemale ? FEMALE_NAMES : MALE_NAMES;

	return {
		id: uuidv4(),
		name: names[Math.floor(Math.random() * names.length)],
		rarity,
		archetype: archKey,
		traits,
		appearance,
		gender,

		lifeExpectancy: Math.floor(70 + Math.random() * 30),
		maxHealth: baseHealth,
		currentHealth: baseHealth,
		ageInTicks: 0,

		// Heat Resistance scaled by prestige
		heatResist: baseHeatResistance,
		maxStamina: baseStamina,
		currentStamina: baseStamina,

		alcoholTolerance: 50 * rarityMult,
		drunkenness: 0,
		social: socialBase,
		baseWisdom: baseWisdom,
		wisdom: baseWisdom,

		status: "idle",
		causeOfDeath: null,
		locationId: null,
		yardPosition: null,
		totalLoylyGenerated: 0,
		autoCoolDown: false,
		autoDrink: false,

		hotSlotIndex: null,
		coolSlotIndex: null,
	};
};
