import { v4 as uuidv4 } from 'uuid';
import { type Ukko, type Rarity } from '../types/game';

const NAMES = ["Pekka", "Juhani", "Matti", "Seppo", "Antti", "Ville", "Eero", "Mikko"];

export const generateRandomUkko = (tier: 'Volunteer' | 'Hero' | 'Legend'): Ukko => {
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

    // Base stats influenced by rarity
    const rarityBonus = { Common: 1, Rare: 1.2, Epic: 1.5, Legendary: 2.5 }[rarity];

    return {
        id: uuidv4(),
        name: NAMES[Math.floor(Math.random() * NAMES.length)],
        rarity,
        traits: [],
        lifeExpectancy: Math.floor((800 + Math.random() * 400) * rarityBonus),
        maxHealth: 100 * rarityBonus,
        currentHealth: 100 * rarityBonus,
        ageInTicks: 0,
        heatResist: (Math.random() * 0.2) * rarityBonus,
        maxStamina: 100 * rarityBonus,
        currentStamina: 100 * rarityBonus,
        alcoholTolerance: 5,
        status: 'idle',
        locationId: null,
        totalLoylyGenerated: 0,
        autoCoolDown: false,
        autoDrink: false,
    };
};