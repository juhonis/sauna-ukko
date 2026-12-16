import assert from "node:assert/strict";
import test from "node:test";
import { calculateLoylyDistribution, restoreSavedWisdom } from "../src/engine/calculations.ts";

const sauna = {
	currentTemp: 50,
	baseLoylyBurst: 100,
	loylyDecay: 20,
	loylyTicksLeft: 0,
	upgrades: { insulationLevel: 0 },
};

function worker(id, ...traits) {
	return { id, traits, wisdom: 0, social: 5 };
}

function checkAmount(actual, expected) {
	assert.ok(Math.abs(actual - expected) < 1e-9, `Expected ${expected}, got ${actual}`);
}

for (const [trait, burst, steam] of [
	["SteamWhisperer", 110, 22],
	["StoneTender", 100, 23],
]) {
	test(`${trait} boosts only the bearer's contribution`, () => {
		const crew = [worker("bearer", trait), worker("other")];
		const thrown = calculateLoylyDistribution(sauna, crew, "throw");
		checkAmount(thrown.totalLoyly, burst + 100);
		checkAmount(thrown.perUkko.get("bearer"), burst);
		assert.equal(thrown.perUkko.get("other"), 100);

		const tick = calculateLoylyDistribution(
			{ ...sauna, loylyTicksLeft: thrown.steamLeft },
			crew,
			"tick",
		);
		checkAmount(tick.totalLoyly, steam + 20);
		checkAmount(tick.perUkko.get("bearer"), steam);
		assert.equal(tick.perUkko.get("other"), 20);
	});
}

test("both bonuses stack on residual steam without boosting the burst twice", () => {
	const crew = [
		worker("heir", "SteamWhisperer", "StoneTender"),
		worker("a"),
		worker("b"),
		worker("c"),
	];
	const result = calculateLoylyDistribution(
		{ ...sauna, loylyTicksLeft: 1 },
		crew,
		"throw",
	);
	checkAmount(result.perUkko.get("heir"), 135.3);
	checkAmount(result.totalLoyly, 495.3);
	assert.equal(result.steamLeft, 1.5);
});

test("Masochist boosts only the bearer strictly below half health at any Wisdom", () => {
	for (const wisdom of [0, 10, 20]) {
		for (const currentHealth of [39, 40, 41]) {
			const stats = { wisdom, currentHealth, maxHealth: 80 };
			const crew = [
				{ ...worker("bearer", "Masochist"), ...stats },
				{ ...worker("other"), ...stats },
			];
			const result = calculateLoylyDistribution(sauna, crew, "throw");
			const normal = 100 * (1 + wisdom * 0.03);
			const boosted = normal * (currentHealth < 40 ? 1.2 : 1);
			checkAmount(result.perUkko.get("bearer"), boosted);
			checkAmount(result.perUkko.get("other"), normal);
			checkAmount(result.totalLoyly, normal + boosted);
			assert.equal(crew[0].wisdom, wisdom);
		}
	}
});

test("Masochist stacks with SteamWhisperer and StoneTender on ticks and throws", () => {
	const heir = {
		...worker("heir", "Masochist", "SteamWhisperer", "StoneTender"),
		currentHealth: 49,
		maxHealth: 100,
	};
	const steaming = { ...sauna, loylyTicksLeft: 1 };
	const tick = calculateLoylyDistribution(steaming, [heir], "tick");
	const thrown = calculateLoylyDistribution(steaming, [heir], "throw");
	checkAmount(tick.totalLoyly, 30.36);
	checkAmount(thrown.totalLoyly, 132 + 30.36);
});

test("loading a low-health legacy save removes the old Wisdom bonus only once", () => {
	const saved = {
		...worker("bearer", "Masochist"),
		baseWisdom: 8,
		ageInTicks: 240,
		wisdom: 9 + 6.67,
		currentHealth: 40,
		maxHealth: 100,
	};
	const restored = restoreSavedWisdom(saved);
	assert.equal(restored.wisdom, 9);
	assert.equal(restoreSavedWisdom(restored), restored);
	checkAmount(calculateLoylyDistribution(sauna, [restored], "throw").totalLoyly, 152.4);
});
