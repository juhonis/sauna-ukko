import type { Ukko, Sauna } from "../types/game";

// Market Reach affects the village payout only, after XP and worker shares.
export const getMaineBonusPercent = (maine: number) => maine * 0.01;

export const getMaineMultiplier = (maine: number) =>
	1 + getMaineBonusPercent(maine) / 100;

export function getWaterThrowState(sauna: Sauna, ukkos: Ukko[], now: number) {
	const activeUkkos = ukkos.filter(
		(u) =>
			u.locationId === sauna.id &&
			u.status === "in_sauna" &&
			u.hotSlotIndex !== null,
	);
	const waterBenders = activeUkkos.filter((u) =>
		u.traits.includes("WaterBender"),
	).length;
	const cooldownMs = (5 - Math.min(waterBenders, 2)) * 1000;
	const elapsed = Math.max(0, now - sauna.lastWaterThrownAt);

	return {
		activeUkkos,
		isReady: elapsed >= cooldownMs,
		cooldownPercent: Math.min(100, (elapsed / cooldownMs) * 100),
	};
}

export const getSteamDuration = (insulationLevel: number) =>
	1.5 + insulationLevel * 0.5;

// Older saves can have up to 63 seconds left from the previous formula.
export const getRemainingSteam = (sauna: Sauna) =>
	Math.max(
		0,
		Math.min(
			sauna.loylyTicksLeft,
			getSteamDuration(sauna.upgrades.insulationLevel),
		),
	);

export interface LoylyDistribution {
	steamLeft: number;
	totalLoyly: number;
	perUkko: Map<string, number>; // ukkoId -> löyly amount
}

export const calculateLoylyDistribution = (
	sauna: Sauna,
	activeUkkos: Ukko[],
	event: "throw" | "tick",
): LoylyDistribution => {
	// A throw pays out all remaining steam before starting a fresh timer.
	const remaining = getRemainingSteam(sauna);
	const seconds = event === "throw" ? remaining : Math.min(1, remaining);
	const steamLeft =
		event === "throw"
			? getSteamDuration(sauna.upgrades.insulationLevel)
			: remaining - seconds;
	if (activeUkkos.length === 0) {
		return {
			steamLeft: event === "throw" ? remaining : steamLeft,
			totalLoyly: 0,
			perUkko: new Map(),
		};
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

	// Combined multiplier: heat * social * JealousGhost
	const combinedMult =
		(sauna.currentTemp / 50) * socialMult * jealousGhostPenalty;

	const burst = event === "throw" ? sauna.baseLoylyBurst : 0;
	const steam = seconds * sauna.loylyDecay;

	// Sauna production includes each worker's bonuses before Maine applies.
	let totalLoyly = 0;
	const perUkko = new Map<string, number>();
	activeUkkos.forEach((u) => {
		const ukkoPower = 1 + u.wisdom * 0.03;
		const masochistBonus =
			u.traits.includes("Masochist") && u.currentHealth < u.maxHealth / 2
				? 1.2
				: 1;
		const steamWhispererBonus = u.traits.includes("SteamWhisperer") ? 1.1 : 1.0;
		const stoneBonus = u.traits.includes("StoneTender") ? 1.15 : 1;
		const ukkoShare =
			(burst + steam * stoneBonus) *
			combinedMult *
			ukkoPower *
			steamWhispererBonus *
			masochistBonus;
		perUkko.set(u.id, ukkoShare);
		totalLoyly += ukkoShare;
	});

	return { steamLeft, totalLoyly, perUkko };
};

// Older saves can still include Masochist's temporary Wisdom before the first tick.
export function restoreSavedWisdom(u: Ukko): Ukko {
	if (!u.traits.includes("Masochist")) return u;
	// Wisdom was calculated just before the saved age advanced by one tick.
	const wisdom = u.baseWisdom + Math.floor(Math.max(0, u.ageInTicks - 1) / 120);
	return u.wisdom === wisdom + 6.67 ? { ...u, wisdom } : u;
}

export const calculateSisuReward = (
	ukko: Pick<
		Ukko,
		"totalLoylyGenerated" | "ageInTicks" | "rarity" | "traits"
	>,
	causeOfDeath: "heat" | "age",
): number => {
	const rarityMultipliers = {
		Common: 1,
		Rare: 2,
		Epic: 5,
		Legendary: 20,
	};

	const baseSisu = Math.floor(ukko.totalLoylyGenerated / 100);
	const heatMult = causeOfDeath === "heat" ? 1.5 : 1;
	const traitMult = ukko.traits.includes("SisuSpirit") ? 1.5 : 1;

	// +2% per year after 40 is +1/600 per month. Divide last to avoid
	// rounding an exact whole reward down by one due to floating-point error.
	const bonusMonths = Math.max(0, ukko.ageInTicks - 40 * 12);
	const reward =
		(baseSisu *
			rarityMultipliers[ukko.rarity] *
			heatMult *
			traitMult *
			(600 + bonusMonths)) /
		600;
	return Math.max(1, Math.floor(reward));
};
