import { type Ukko } from '../types/game';

export const calculateSisuReward = (ukko: Ukko, causeOfDeath: 'heat' | 'age'): number => {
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
        ageFactor = 1.0 + ((ageInYears - 40) * 0.02);
    }

    // Heat Multiplier
    const heatMult = causeOfDeath === 'heat' ? 1.5 : 1.0;

    const baseSisu = Math.floor(ukko.totalLoylyGenerated / 100);
    const finalSisu = Math.floor(
        baseSisu * rarityMultipliers[ukko.rarity] * ageFactor * heatMult
    );

    return Math.max(1, finalSisu);
};