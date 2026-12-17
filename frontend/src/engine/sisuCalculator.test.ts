// Run with Node 24 from frontend: node src/engine/sisuCalculator.test.ts
import { calculateSisuReward } from "./calculations.ts";
import type { Rarity, UkkoTrait } from "../types/game";

// ============================================
// CONFIGURE THESE VARIABLES TO TEST
// ============================================

const TEST_CONFIG = {
	// Base calculation
	totalLoylyGenerated: 1000,

	// Age at death in YEARS
	age: 100,

	// Life expectancy in YEARS (typically 60-80) - NOT USED IN NEW FORMULA
	lifeExpectancy: 70,

	// Rarity affects multiplier: Common=1, Rare=2, Epic=5, Legendary=20
	rarity: "Common" as Rarity,

	// Cause of death: 'heat' or 'age'
	causeOfDeath: "age" as "heat" | "age",

	trait: "SisuSpirit" as UkkoTrait | null,
};

// ============================================
// RARITY VALUES FOR DISPLAY AND OLD FORMULA
// ============================================

const rarityMultipliers: Record<string, number> = {
	Common: 1,
	Rare: 2,
	Epic: 5,
	Legendary: 20,
};

function runTest() {
	const cfg = TEST_CONFIG;

	// === OLD FORMULA (for comparison) ===
	const ageInTicks = cfg.age * 12;
	const maxTicks = cfg.lifeExpectancy * 12;
	const oldAgeFactor = ageInTicks / maxTicks;
	let oldAgeMult: number;
	if (oldAgeFactor >= 1.0) oldAgeMult = 2.0;
	else if (oldAgeFactor >= 0.8) oldAgeMult = 1.5;
	else if (oldAgeFactor >= 0.5) oldAgeMult = 1.0;
	else oldAgeMult = 0.5;

	// === NEW FORMULA ===
	const finalSisu = calculateSisuReward(
		{
			totalLoylyGenerated: cfg.totalLoylyGenerated,
			ageInTicks,
			rarity: cfg.rarity,
			traits: cfg.trait ? [cfg.trait] : [],
		},
		cfg.causeOfDeath,
	);
	const ageMult = 1 + Math.max(0, cfg.age - 40) * 0.02;
	const traitMult = cfg.trait === "SisuSpirit" ? 1.5 : 1;
	const heatMult = cfg.causeOfDeath === "heat" ? 1.5 : 1.0;
	const baseSisu = Math.floor(cfg.totalLoylyGenerated / 100);

	// Print results
	console.log("\n╔══════════════════════════════════════════════════╗");
	console.log("║           SISU CALCULATOR TEST                   ║");
	console.log("╚══════════════════════════════════════════════════╝\n");

	console.log("┌─ INPUTS ─────────────────────────────────────────┐");
	console.log(
		`│ Total Löyly Generated: ${cfg.totalLoylyGenerated.toString().padEnd(20)}│`,
	);
	console.log(`│ Age at Death: ${cfg.age} years${" ".repeat(22)}│`);
	console.log(
		`│ Life Expectancy: ${cfg.lifeExpectancy} years (for old formula)${" ".repeat(8)}│`,
	);
	console.log(`│ Rarity: ${cfg.rarity}${" ".repeat(30)}│`);
	console.log(`│ Cause of Death: ${cfg.causeOfDeath}${" ".repeat(17)}│`);
	console.log("└─────────────────────────────────────────────────┘\n");

	console.log("┌─ OLD FORMULA ────────────────────────────────────┐");
	console.log(
		`│ Age Factor: ${oldAgeFactor.toFixed(3)} (${ageInTicks}/${maxTicks})${" ".repeat(10)}│`,
	);
	console.log(`│   → Age Multiplier: ${oldAgeMult}x${" ".repeat(18)}│`);
	console.log(
		`│ OLD Final Sisu: ${Math.floor(baseSisu * rarityMultipliers[cfg.rarity] * oldAgeMult * heatMult)}${" ".repeat(14)}│`,
	);
	console.log("└─────────────────────────────────────────────────┘\n");

	console.log("┌─ NEW FORMULA ────────────────────────────────────┐");
	console.log(
		`│   → Age Multiplier: ${ageMult.toFixed(2)}x${" ".repeat(19)}│`,
	);
	console.log(
		`│ Rarity Multiplier: ${rarityMultipliers[cfg.rarity]}x${" ".repeat(21)}│`,
	);
	console.log(`│ Heat Multiplier: ${heatMult}x${" ".repeat(23)}│`);
	console.log(
		`│ Base Sisu: ${baseSisu} (${cfg.totalLoylyGenerated}/100)${" ".repeat(12)}│`,
	);
	console.log("└─────────────────────────────────────────────────┘\n");

	console.log("┌─ RESULT ─────────────────────────────────────────┐");
	console.log(`│ Final Sisu: ${finalSisu}${" ".repeat(28)}│`);
	console.log(
		`│ max(1, floor(${baseSisu} × ${rarityMultipliers[cfg.rarity]} × ${ageMult} × ${heatMult} × ${traitMult})) │`,
	);
	console.log("└─────────────────────────────────────────────────┘\n");

	return finalSisu;
}

// Run tests
runTest();
