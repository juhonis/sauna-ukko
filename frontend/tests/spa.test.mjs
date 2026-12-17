import assert from "node:assert/strict";
import test from "node:test";
import { runSpaTick, syncSpaTimer } from "../src/engine/spa.ts";

const spa = { id: "spa", slots: 4, coolingSlots: 4 };
const slots = [0, 1, 2, 3];
const hot = (i) => ({
	id: "hot" + i,
	locationId: spa.id,
	hotSlotIndex: i,
	coolSlotIndex: null,
	status: "in_sauna",
	currentHealth: 12,
	maxHealth: 100,
	social: 5,
	traits: [],
});
const cool = (i) => ({
	...hot(i),
	id: "cool" + i,
	hotSlotIndex: null,
	coolSlotIndex: i,
	status: "cooling_off",
	currentHealth: 10,
});
const tick = (state, now) => runSpaTick(state.spa, state.ukkos, now);

test("full Spa stops draining and paying waiting workers, then swaps all four pairs", () => {
	const workers = slots.map(hot);
	workers[0].traits.push("SocialMist");
	const start = runSpaTick(spa, [...workers, ...slots.map(cool)], 1000);
	assert.equal(start.maine, 2.4);
	const waiting = tick(start, 5999);
	assert.equal(waiting.maine, 0);
	assert.ok(waiting.ukkos.every((u) => u.currentHealth === 10));
	const swapped = tick(waiting, 6000);
	assert.deepEqual(
		swapped.ukkos.slice(0, 4).map((u) => u.coolSlotIndex),
		slots,
	);
	assert.deepEqual(
		swapped.ukkos.slice(4).map((u) => u.hotSlotIndex),
		slots,
	);
	assert.ok(swapped.ukkos.slice(4).every((u) => u.currentHealth === 100));
	assert.equal(swapped.spa.spaState.coolingEndTime, 11000);
	assert.equal(tick(swapped, 7000).maine, 2);
});

test("ejection starts the shared timer immediately and later arrivals join it", () => {
	const start = runSpaTick(
		spa,
		[hot(0), { ...hot(1), currentHealth: 14 }],
		1000,
	);
	assert.equal(start.spa.spaState.coolingEndTime, 6000);
	const joined = tick(start, 2000);
	assert.deepEqual(
		joined.ukkos.map((u) => u.coolSlotIndex),
		[0, 1],
	);
	assert.equal(joined.spa.spaState.coolingEndTime, 6000);
	const done = tick(joined, 6000);
	assert.ok(
		done.ukkos.every(
			(u) => u.status === "in_sauna" && u.currentHealth === 100,
		),
	);
	assert.equal(done.spa.spaState.coolingEndTime, null);
});

test("a worker below the threshold retries as soon as a cooling seat opens", () => {
	const start = runSpaTick(
		spa,
		[{ ...hot(0), currentHealth: 6 }, ...slots.map(cool)],
		1000,
	);
	const next = runSpaTick(
		start.spa,
		start.ukkos.filter((u) => u.id !== "cool2"),
		2000,
	);
	assert.equal(next.ukkos[0].coolSlotIndex, 2);
	assert.equal(next.ukkos[0].currentHealth, 6);
	assert.equal(next.maine, 0);
});

test("recovered workers can swap later without restarting the timer", () => {
	const start = runSpaTick(
		spa,
		[...slots.map((i) => ({ ...hot(i), currentHealth: 16 })), cool(0)],
		1000,
	);
	const ready = tick(start, 6000);
	assert.equal(ready.ukkos[4].currentHealth, 100);
	assert.equal(ready.spa.spaState.coolingEndTime, null);
	const next = tick(ready, 7000);
	assert.equal(next.ukkos[4].hotSlotIndex, 0);
	assert.deepEqual(
		next.ukkos.slice(0, 4).map((u) => u.coolSlotIndex),
		slots,
	);
	assert.equal(next.spa.spaState.coolingEndTime, 12000);
});

test("emptying the bench clears its timer and preserves Massage Therapy", () => {
	const upgraded = {
		...spa,
		spaState: { coolingEndTime: null, hasMassageTherapy: true },
	};
	const start = runSpaTick(upgraded, [hot(0), cool(0)], 1000);
	assert.equal(start.ukkos[0].currentHealth, 11);
	const empty = syncSpaTimer(start.spa, [start.ukkos[0]], 2000);
	assert.equal(empty.spaState.coolingEndTime, null);
	assert.equal(empty.spaState.hasMassageTherapy, true);
	assert.equal(
		syncSpaTimer(empty, [cool(0)], 3000).spaState.coolingEndTime,
		8000,
	);
});
