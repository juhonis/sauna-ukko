import assert from "node:assert/strict";
import test from "node:test";
import { calculateLoylyDistribution } from "../src/engine/calculations.ts";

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
