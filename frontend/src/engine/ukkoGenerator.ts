import { v4 as uuidv4 } from 'uuid';
import { type Ukko, type Rarity } from '../types/game';
import { generateAppearance } from './appearanceGenerator';

const NAMES = ["Pekka", "Juhani", "Matti", "Seppo", "Antti", "Ville", "Eero", "Mikko"];
export const ARCHETYPES = {
    ATHLETE: { social: [3, 5], baseWisdom: 0, stamina: 1.5, health: 1.5, heatRes: 1.0 },
    OLD_TIMER: { social: [4, 6], baseWisdom: 8, stamina: 0.7, health: 0.8, heatRes: 1.5 },
    HERMIT: { social: [1, 1], baseWisdom: 5, stamina: 1.0, health: 1.0, heatRes: 1.3 },
    PARTY_ANIMAL: { social: [8, 10], baseWisdom: 0, stamina: 0.8, health: 1.0, heatRes: 0.8 },
    AVERAGE_JOE: { social: [4, 6], baseWisdom: 2, stamina: 1.0, health: 1.0, heatRes: 1.0 }
};

export const generateRandomUkko = (tier: string): Ukko => {
    const seed = Math.floor(Math.random() * 1000000);
    const appearance = generateAppearance(seed);

    let rarity: Rarity = 'Common';
    const roll = Math.random() * 100;

    if (tier === 'Legend') {
        rarity = roll > 30 ? 'Legendary' : 'Epic';
    } else if (tier === 'Hero') {
        if (roll > 95) rarity = 'Legendary';
        else if (roll > 80) rarity = 'Epic';
        else if (roll > 40) rarity = 'Rare';
    } else {
        if (roll > 99) rarity = 'Epic';
        else if (roll > 85) rarity = 'Rare';
    }

    const archKeys = Object.keys(ARCHETYPES);
    const archKey = archKeys[Math.floor(Math.random() * archKeys.length)] as keyof typeof ARCHETYPES;
    const arch = ARCHETYPES[archKey];

    const rarityMult = { Common: 1, Rare: 1.2, Epic: 1.5, Legendary: 2.5 }[rarity];

    // 2. Generate Stats
    const socialBase = Math.floor(Math.random() * (arch.social[1] - arch.social[0] + 1)) + arch.social[0];
    
    return {
        id: uuidv4(),
        name: NAMES[Math.floor(Math.random() * NAMES.length)],
        rarity,
        archetype: archKey,
        traits: [], // Roll 1-3 traits based on rarity
        appearance,
        
        lifeExpectancy: Math.floor((70 + Math.random() * 30)),
        maxHealth: 100 * arch.health * rarityMult,
        currentHealth: 100 * arch.health * rarityMult,
        ageInTicks: 0,
        
        heatResist: Math.min(0.8, (0.1 * arch.heatRes * rarityMult)),
        maxStamina: 100 * arch.stamina * rarityMult,
        currentStamina: 100 * arch.stamina * rarityMult,
        
        alcoholTolerance: 50 * rarityMult,
        drunkenness: 0,
        social: socialBase,
        baseWisdom: arch.baseWisdom,
        wisdom: arch.baseWisdom,
        
        status: 'idle',
        causeOfDeath: null,
        locationId: null,
        totalLoylyGenerated: 0,
        autoCoolDown: false,
        autoDrink: false,
    };
};