import assert from "node:assert/strict";
import test from "node:test";
import { canMoveManually } from "../src/engine/manualMovement.ts";

const seated = {
	id: "worker",
	traits: ["Stubborn"],
	status: "in_sauna",
	hotSlotIndex: 0,
};

test("Stubborn blocks active hot seats, including seat zero", () => {
	assert.equal(canMoveManually(seated), false);
	assert.equal(canMoveManually({ ...seated, hotSlotIndex: 2 }), false);
	assert.equal(canMoveManually({ ...seated, traits: [] }), true);
});

test("Stubborn permits fainted, dead, idle and cooling workers to move", () => {
	for (const status of ["fainted", "dead"]) {
		assert.equal(canMoveManually({ ...seated, status }), true);
	}
	for (const status of ["idle", "cooling_off"]) {
		assert.equal(canMoveManually({ ...seated, status, hotSlotIndex: null }), true);
	}
});

test("non-heating assignments remain removable until the parent lock applies", () => {
	const hut = { blueprintKey: "THE_HERITAGE_HUT" };
	const cabin = { blueprintKey: "SOUL_BEARER_CABIN" };
	assert.equal(canMoveManually(seated, hut), true);
	assert.equal(canMoveManually(seated, cabin), true);
	hut.heritageHutState = { heirCreated: true, parentMaleId: seated.id };
	assert.equal(canMoveManually(seated, hut), false);
	assert.equal(canMoveManually({ ...seated, status: "fainted" }, hut), false);
	assert.equal(canMoveManually({ ...seated, status: "dead" }, hut), true);
});
