import type { Sauna, Ukko } from "../types/game";
import { isLockedParent } from "./heritageHut.ts";

// Move workers in the tick's updated roster so each move reserves its seat.
export function moveRestlessSpirits(
	tick: number,
	ukkos: Ukko[],
	saunas: Sauna[],
	specialBuildings: Sauna[],
) {
	if (tick <= 0 || tick % 60 !== 0) return;

	for (const u of ukkos) {
		if (!u.locationId || u.status === "dead" || !u.traits.includes("RestlessSpirit"))
			continue;
		const building = specialBuildings.find((b) => b.id === u.locationId);
		if (isLockedParent(u, building)) continue;

		const destinations = [];
		for (const sauna of saunas) {
			if (sauna.id === u.locationId) continue;
			const occupied = new Set(
				ukkos.filter((w) => w.locationId === sauna.id).map((w) => w.coolSlotIndex),
			);
			for (let slot = 0; slot < sauna.coolingSlots; slot++) {
				if (occupied.has(slot)) continue;
				destinations.push({ id: sauna.id, slot });
				break;
			}
		}

		if (!destinations.length) continue;
		const target = destinations[Math.floor(Math.random() * destinations.length)];
		u.locationId = target.id;
		u.hotSlotIndex = null;
		u.coolSlotIndex = target.slot;
		u.status = "cooling_off";
	}
}
