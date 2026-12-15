import type { Sauna, Ukko } from "../types/game";

export function isLockedParent(ukko: Ukko, hut: Sauna | undefined) {
	const cycle = hut?.heritageHutState;
	return (
		ukko.status !== "dead" &&
		!!cycle?.heirCreated &&
		(ukko.id === cycle.parentMaleId || ukko.id === cycle.parentFemaleId)
	);
}

export function parentSlot(ukko: Ukko) {
	return ukko.gender === "male" ? 0 : 1;
}

export function getHeirSlotOccupant(hut: Sauna, ukkos: Ukko[]) {
	return ukkos.find((u) => u.locationId === hut.id && u.coolSlotIndex === 0);
}

export function getHutParents(hut: Sauna, ukkos: Ukko[]) {
	const parents = ukkos.filter(
		(u) =>
			u.locationId === hut.id &&
			u.status !== "dead" &&
			u.hotSlotIndex === parentSlot(u),
	);
	return {
		parentMale: parents.find((u) => u.gender === "male"),
		parentFemale: parents.find((u) => u.gender === "female"),
	};
}

export function syncHutParents(hut: Sauna, ukkos: Ukko[]) {
	const { parentMale, parentFemale } = getHutParents(hut, ukkos);
	const parentMaleId = parentMale?.id ?? null;
	const parentFemaleId = parentFemale?.id ?? null;
	const cycle = hut.heritageHutState;
	const heirCreated = !!cycle?.heirCreated && !!(parentMale || parentFemale);
	if (
		cycle?.parentMaleId === parentMaleId &&
		cycle.parentFemaleId === parentFemaleId &&
		cycle.heirCreated === heirCreated
	)
		return hut;
	return {
		...hut,
		heritageHutState: { parentMaleId, parentFemaleId, heirCreated },
	};
}
