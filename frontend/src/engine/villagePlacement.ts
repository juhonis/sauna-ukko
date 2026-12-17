import { VILLAGE_MAP_CONFIG } from "../constants/game";
import type { Sauna } from "../types/game";

export function canPlaceBuilding(
	x: number,
	y: number,
	{ width, height }: Pick<Sauna["visual"], "width" | "height">,
	columns: number,
	buildings: readonly Sauna[],
): boolean {
	if (
		!Number.isInteger(x) ||
		!Number.isInteger(y) ||
		x < 0 ||
		y < 0 ||
		x + width > columns ||
		y + height > VILLAGE_MAP_CONFIG.ROWS
	) {
		return false;
	}

	return !buildings.some(
		(building) =>
			x < building.gridX + (building.visual?.width ?? 1) &&
			x + width > building.gridX &&
			y < building.gridY + (building.visual?.height ?? 1) &&
			y + height > building.gridY,
	);
}
