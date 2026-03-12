import { type Ukko } from '../types/game';

export const calculateSisuReward = (ukko: Ukko, causeOfDeath: 'heat' | 'age'): number => {
    const rarityMultipliers = {
        Common: 1,
        Rare: 2,
        Epic: 5,
        Legendary: 20,
    };

    // 1. Age Multiplier
    const ageFactor = ukko.ageInTicks / (ukko.lifeExpectancy * 12);
    let ageMult = 0.5;
    if (ageFactor >= 1.0) ageMult = 2.0;
    else if (ageFactor >= 0.8) ageMult = 1.5;
    else if (ageFactor >= 0.5) ageMult = 1.0;

    // 2. Heat Multiplier
    const heatMult = causeOfDeath === 'heat' ? 1.5 : 1.0;

    const baseSisu = Math.floor(ukko.totalLoylyGenerated / 100);
    const finalSisu = Math.floor(
        baseSisu * rarityMultipliers[ukko.rarity] * ageMult * heatMult
    );

    return Math.max(1, finalSisu);
};