import type { UkkoAppearance } from "../types/game";
import {
	SKIN_PALETTES,
	HAIR_COLORS,
	TOWEL_COLORS,
} from "../engine/appearanceData";

// ─── DETERMINISTIC RNG ────────────────────────────────────────────────────────
function splitmix32(seed: number) {
	return () => {
		seed |= 0;
		seed = (seed + 0x9e3779b9) | 0;
		let t = seed ^ (seed >>> 16);
		t = Math.imul(t, 0x21f0aaad) | 0;
		t ^= t >>> 15;
		t = Math.imul(t, 0x735a2d97) | 0;
		return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
	};
}
function pick(rng: () => number, arr: string[]) {
	return arr[Math.floor(rng() * arr.length)];
}

export function generateAppearance(seed: number): UkkoAppearance {
	const rng = splitmix32(seed);
	const skinKey = pick(rng, Object.keys(SKIN_PALETTES));
	const hairKey = pick(rng, [...Object.keys(HAIR_COLORS), "bald"]);
	const hairStyle =
		hairKey === "bald"
			? "bald"
			: pick(rng, ["short", "short", "long", "receding", "mohawk"]);
	const towelKey = pick(rng, Object.keys(TOWEL_COLORS));
	const bodyType = pick(rng, ["normal", "normal", "stocky"]);
	const r = rng();
	const accessory =
		r < 0.18
			? "mustache"
			: r < 0.3
				? "mustache_blonde"
				: r < 0.38
					? "mustache_grey"
					: r < 0.5
						? "beard"
						: r < 0.58
							? "beard_grey"
							: r < 0.67
								? "glasses"
								: r < 0.74
									? "sunglasses"
									: r < 0.82
										? "angry_brows"
										: r < 0.88
											? "sweatband"
											: "none";
	return { seed, skinKey, hairKey, hairStyle, towelKey, bodyType, accessory };
}
