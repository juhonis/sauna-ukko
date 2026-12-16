import assert from "node:assert/strict";
import test from "node:test";
import { calculateSisuReward } from "../src/engine/calculations.ts";

const worker = {
	totalLoylyGenerated: 100,
	ageInTicks: 50 * 12,
	rarity: "Common",
	traits: ["SisuSpirit"],
};

test("SisuSpirit applies before rounding and never pays half a point", () => {
	// 1 × 1.2 × 1.5 × 1.5 = 2.7
	assert.equal(calculateSisuReward(worker, "heat"), 2);
	assert.equal(
		calculateSisuReward({ ...worker, ageInTicks: 40 * 12 }, "age"),
		1,
	);
});

test("only complete hundreds count and every death awards at least one Sisu", () => {
	const legendary = { ...worker, rarity: "Legendary" };
	assert.equal(
		calculateSisuReward(
			{ ...legendary, totalLoylyGenerated: 99.99 },
			"heat",
		),
		1,
	);
	assert.equal(
		calculateSisuReward(
			{ ...legendary, totalLoylyGenerated: 199.99 },
			"heat",
		),
		54,
	);
});

test("monthly age bonuses preserve exact whole rewards", () => {
	const older = { ...worker, totalLoylyGenerated: 10000, ageInTicks: 488 };
	assert.equal(calculateSisuReward(older, "age"), 152);
	assert.equal(calculateSisuReward({ ...older, traits: [] }, "heat"), 152);
});

test("rarity, age, heat and trait bonuses stack", () => {
	const rare = {
		...worker,
		rarity: "Rare",
		totalLoylyGenerated: 1000,
		ageInTicks: 70 * 12,
	};
	assert.equal(calculateSisuReward(rare, "heat"), 72);
	assert.equal(calculateSisuReward({ ...rare, traits: [] }, "age"), 32);
});
