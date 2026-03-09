import { type Ukko } from '../types/game';

export const calculateSisuReward = (ukko: Ukko, causeOfDeath: 'heat' | 'age'): number => {
    const rarityMultipliers = {
        Common: 1,
        Rare: 2,
        Epic: 5,
        Legendary: 20,
    };

    const deathBonus = causeOfDeath === 'heat' ? 1.5 : 1.0;
    const rarityMult = rarityMultipliers[ukko.rarity] || 1;

    // Strict GDD Formula: Floor the base units of 100 first
    const baseSisu = Math.floor(ukko.totalLoylyGenerated / 100);
    const calculatedReward = Math.floor(baseSisu * rarityMult * deathBonus);
    
    // Minimum 1 Sisu rule
    const finalReward = Math.max(1, calculatedReward);
    
    console.log(`[Sisu Calc] ${ukko.name}: Löyly=${ukko.totalLoylyGenerated.toFixed(1)}, BaseSisu=${baseSisu}, Multiplier=${rarityMult}, Bonus=${deathBonus}, Calculated=${calculatedReward}, Final=${finalReward}`);

    return finalReward;
};