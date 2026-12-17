import type { Sauna, Ukko } from "../types/game";
import { isLockedParent } from "./heritageHut.ts";

export function canMoveManually(worker: Ukko, origin: Sauna | undefined) {
	if (isLockedParent(worker, origin)) return false;

	// These assignments use hot-slot indices but never drain stamina.
	if (
		origin?.blueprintKey === "THE_HERITAGE_HUT" ||
		origin?.blueprintKey === "SOUL_BEARER_CABIN"
	) return true;

	return !(
		worker.status === "in_sauna" &&
		worker.hotSlotIndex !== null &&
		worker.traits.includes("Stubborn")
	);
}
