import { type Ukko, type Sauna } from "../types/game";

export interface LoylyDistribution {
	totalLoyly: number;
	perUkko: Map<string, number>; // ukkoId -> löyly amount
}

export const calculateLoylyDistribution = (
	sauna: Sauna,
	activeUkkos: Ukko[],
): LoylyDistribution => {
	if (activeUkkos.length === 0) {
		return { totalLoyly: 0, perUkko: new Map() };
	}

	// Calculate social multiplier
	let socialMult = 1.0;
	const socialMistCount = activeUkkos.filter((u) =>
		u.traits.includes("SocialMist"),
	).length;
	const avgSocial =
		activeUkkos.reduce((acc, u) => acc + u.social, 0) / activeUkkos.length +
		socialMistCount;
	if (avgSocial > 7) socialMult = 1.2;
	else if (avgSocial < 3) socialMult = 0.8;

	// JealousGhost: -50% löyly if JealousGhost present AND another female present
	const hasJealousGhost = activeUkkos.some((u) =>
		u.traits.includes("JealousGhost"),
	);
	const hasFemale = activeUkkos.some((u) => u.gender === "female");
	const hasOtherFemale =
		activeUkkos.filter((u) => u.gender === "female").length >= 2 ||
		(hasFemale &&
			activeUkkos
				.filter((u) => u.gender === "female")
				.some((u) => !u.traits.includes("JealousGhost")));
	const jealousGhostPenalty = hasJealousGhost && hasOtherFemale ? 0.5 : 1.0;

	// Calculate total ukko power
	const totalPower = activeUkkos.reduce(
		(acc, u) => acc + (1 + u.wisdom * 0.03),
		0,
	);

	// Combined multiplier: heat * social * JealousGhost
	const combinedMult =
		(sauna.currentTemp / 50) * socialMult * jealousGhostPenalty;

	// Total löyly for this burst/tick
	const totalLoyly = sauna.baseLoylyBurst * combinedMult * totalPower;

	// Distribute proportionally to each ukko based on their contribution
	const perUkko = new Map<string, number>();
	activeUkkos.forEach((u) => {
		const ukkoPower = 1 + u.wisdom * 0.03;
		const traitBonus = u.traits.includes("SteamWhisperer") ? 1.1 : 1.0;
		const ukkoShare =
			sauna.baseLoylyBurst * combinedMult * ukkoPower * traitBonus;
		perUkko.set(u.id, ukkoShare);
	});

	return { totalLoyly, perUkko };
};

export const calculateSisuReward = (
	ukko: Ukko,
	causeOfDeath: "heat" | "age",
): number => {
	const rarityMultipliers = {
		Common: 1,
		Rare: 2,
		Epic: 5,
		Legendary: 20,
	};

	// Age Multiplier: Age ≤ 40 = 1.0, Age > 40 = 1.0 + ((age - 40) * 0.02)
	const ageInYears = ukko.ageInTicks / 12;
	let ageFactor: number;
	if (ageInYears <= 40) {
		ageFactor = 1.0;
	} else {
		ageFactor = 1.0 + (ageInYears - 40) * 0.02;
	}

	// Heat Multiplier
	const heatMult = causeOfDeath === "heat" ? 1.5 : 1.0;

	const baseSisu = Math.floor(ukko.totalLoylyGenerated / 100);
	let finalSisu = Math.floor(
		baseSisu * rarityMultipliers[ukko.rarity] * ageFactor * heatMult,
	);

	// SisuSpirit trait
	if (ukko.traits.includes("SisuSpirit")) {
		finalSisu = finalSisu * 1.5;
	}

	return Math.max(1, finalSisu);
};
