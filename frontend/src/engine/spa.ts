import type { Sauna, Ukko } from "../types/game";

export const SPA_COOLING_MS = 5000;
const REST_HP = 10;

export function getSpaMaineRate(occupants: Ukko[]) {
	const working = occupants.filter(
		(u) =>
			u.hotSlotIndex !== null &&
			u.status === "in_sauna" &&
			u.currentHealth > REST_HP,
	);
	const mist = working.filter((u) => u.traits.includes("SocialMist")).length;
	return (
		working.reduce((sum, u) => sum + u.social / 10, 0) +
		mist * working.length * 0.1
	);
}

function isCooling(u: Ukko) {
	return u.coolSlotIndex !== null && u.status === "cooling_off";
}

// Keep the shared timer only while someone still needs recovery.
export function syncSpaTimer(spa: Sauna, ukkos: Ukko[], now: number) {
	const cooling = ukkos.filter(
		(u) => u.locationId === spa.id && isCooling(u),
	);
	const readyIds = (spa.spaState?.readyIds ?? []).filter((id) =>
		cooling.some((u) => u.id === id),
	);
	const coolingEndTime =
		cooling.length > readyIds.length
			? (spa.spaState?.coolingEndTime ?? now + SPA_COOLING_MS)
			: null;
	if (
		coolingEndTime === (spa.spaState?.coolingEndTime ?? null) &&
		readyIds.length === (spa.spaState?.readyIds?.length ?? 0)
	)
		return spa;
	return { ...spa, spaState: { ...spa.spaState, coolingEndTime, readyIds } };
}

export function runSpaTick(spa: Sauna, ukkos: Ukko[], now: number) {
	const occupants = ukkos
		.filter((u) => u.locationId === spa.id)
		.map((u) => ({ ...u }));
	const maine = getSpaMaineRate(occupants);
	const drain = spa.spaState?.hasMassageTherapy ? 1 : 2;
	const hot = occupants.filter(
		(u) => u.hotSlotIndex !== null && u.status === "in_sauna",
	);
	for (const u of hot) {
		if (u.currentHealth > REST_HP)
			u.currentHealth = Math.max(REST_HP, u.currentHealth - drain);
	}
	const waiting = hot.filter((u) => u.currentHealth <= REST_HP);
	const deadline = spa.spaState?.coolingEndTime ?? null;
	const finished = deadline !== null && now >= deadline;
	const ready = occupants.filter(
		(u) =>
			isCooling(u) &&
			(finished || spa.spaState?.readyIds?.includes(u.id)),
	);
	if (finished) {
		for (const u of ready) u.currentHealth = u.maxHealth;
	}

	// Reserve every occupied seat, including those still holding a body.
	const hotSeats = Array.from({ length: spa.slots }, (_, i) => i).filter(
		(i) => !occupants.some((u) => u.hotSlotIndex === i),
	);
	const coolSeats = Array.from(
		{ length: spa.coolingSlots },
		(_, i) => i,
	).filter((i) => !occupants.some((u) => u.coolSlotIndex === i));

	// Direct swaps let both benches rotate even when all eight seats are full.
	for (const worker of waiting) {
		const replacement = ready.shift();
		const seat = replacement
			? replacement.coolSlotIndex
			: coolSeats.shift();
		if (seat == null) break;
		if (replacement) {
			replacement.hotSlotIndex = worker.hotSlotIndex;
			replacement.coolSlotIndex = null;
			replacement.status = "in_sauna";
		}
		worker.hotSlotIndex = null;
		worker.coolSlotIndex = seat;
		worker.status = "cooling_off";
	}
	for (const slot of hotSeats) {
		const worker = ready.shift();
		if (!worker) break;
		worker.hotSlotIndex = slot;
		worker.coolSlotIndex = null;
		worker.status = "in_sauna";
	}

	const updatedSpa = syncSpaTimer(
		{
			...spa,
			spaState: {
				...spa.spaState,
				coolingEndTime: finished ? null : deadline,
				readyIds: ready.map((u) => u.id),
			},
		},
		occupants,
		now,
	);
	const updates = new Map(occupants.map((u) => [u.id, u]));
	return {
		spa: updatedSpa,
		ukkos: ukkos.map((u) => updates.get(u.id) ?? u),
		maine,
	};
}
