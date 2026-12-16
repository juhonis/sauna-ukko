import assert from "node:assert/strict";
import test from "node:test";
import { moveRestlessSpirits } from "../src/engine/restlessSpirit.ts";

const saunas = ["a", "b"].map((id) => ({ id, coolingSlots: 1 }));
const worker = (id) => ({
	id,
	traits: ["RestlessSpirit"],
	status: "in_sauna",
	locationId: "a",
	hotSlotIndex: 0,
	coolSlotIndex: null,
});

test("RestlessSpirit moves on each completed minute, never at startup", () => {
	const u = worker("one");
	for (let tick = 0; tick <= 120; tick++) {
		moveRestlessSpirits(tick, [u], saunas, []);
		assert.equal(u.locationId, tick >= 60 && tick < 120 ? "b" : "a");
	}
	assert.equal(u.status, "cooling_off");
	assert.equal(u.hotSlotIndex, null);
	assert.equal(u.coolSlotIndex, 0);
});

test("two simultaneous moves cannot claim the last cooling slot", () => {
	const workers = [worker("one"), { ...worker("two"), hotSlotIndex: 1 }];
	moveRestlessSpirits(60, workers, saunas, []);
	assert.equal(workers.filter((u) => u.locationId === "b").length, 1);
	assert.equal(workers.filter((u) => u.status === "in_sauna").length, 1);
});

test("a locked Heritage Hut parent stays put", () => {
	const parent = { ...worker("parent"), locationId: "hut" };
	const hut = {
		id: "hut",
		heritageHutState: { heirCreated: true, parentFemaleId: parent.id },
	};
	moveRestlessSpirits(60, [parent], saunas, [hut]);
	assert.equal(parent.locationId, "hut");
});
