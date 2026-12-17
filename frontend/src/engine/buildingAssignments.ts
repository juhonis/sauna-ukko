import { syncSpaTimer } from "./spa";
import type { Sauna, Ukko } from "../types/game";
import { syncHutParents } from "./heritageHut";

export function getCabinOccupant(cabin: Sauna, ukkos: Ukko[]) {
	return ukkos.find((u) => u.locationId === cabin.id && u.hotSlotIndex === 0);
}

// Reconcile assignments after moves, deaths and loading older saves.
export function syncBuildingAssignments(buildings: Sauna[], ukkos: Ukko[]) {
	return buildings.map((building) => {
		if (building.blueprintKey === "THE_SPA")
			return syncSpaTimer(building, ukkos, Date.now());
		if (building.blueprintKey === "THE_HERITAGE_HUT")
			return syncHutParents(building, ukkos);
		if (building.blueprintKey !== "SOUL_BEARER_CABIN") return building;

		const occupant = getCabinOccupant(building, ukkos);
		const bearerId =
			occupant && occupant.status !== "dead" ? occupant.id : null;
		const cabin = building.soulBearerCabinState;
		if (cabin?.bearerId === bearerId) return building;
		return {
			...building,
			soulBearerCabinState: {
				bearerId,
				lastProcessTime: cabin?.lastProcessTime ?? null,
				processedCount: cabin?.processedCount ?? 0,
			},
		};
	});
}
