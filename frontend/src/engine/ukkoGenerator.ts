import { v4 as uuidv4 } from 'uuid';
import { type Ukko, type Rarity, type UkkoTrait } from '../types/game';
import { generateAppearance } from './appearanceGenerator';

const NAMES = ["Pekka", "Juhani", "Matti", "Seppo", "Antti", "Ville", "Eero", "Mikko"];

// Trait definitions with weights for random generation
const TRAIT_WEIGHTS: { trait: UkkoTrait; weight: number }[] = [
  // Positive traits (higher weight)
  { trait: 'HeatLover', weight: 15 },
  { trait: 'SisuSpirit', weight: 10 },
  { trait: 'IronLungs', weight: 12 },
  { trait: 'FastRecover', weight: 15 },
  // Neutral
  { trait: 'Masochist', weight: 10 },
  // Negative traits
  { trait: 'Fragile', weight: 20 },
  { trait: 'HeavyDrinker', weight: 15 },
  { trait: 'Stubborn', weight: 12 },
];

function rollTraits(count: number): UkkoTrait[] {
  const traits: UkkoTrait[] = [];
  const available = [...TRAIT_WEIGHTS];
  
  for (let i = 0; i < count && available.length > 0; i++) {
    const totalWeight = available.reduce((sum, t) => sum + t.weight, 0);
    let roll = Math.random() * totalWeight;
    
    for (let j = 0; j < available.length; j++) {
      roll -= available[j].weight;
      if (roll <= 0) {
        traits.push(available[j].trait);
        available.splice(j, 1); // Remove so we don't get duplicates
        break;
      }
    }
  }
  
  return traits;
}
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

    if (tier === 'Grandmaster') {
        // 10% Rare, 60% Epic, 30% Legendary
        if (roll > 70) rarity = 'Legendary';
        else if (roll > 10) rarity = 'Epic';
        // else remains Rare (0-10%)
    } else if (tier === 'Legend') {
        // 40% Rare, 45% Epic, 15% Legendary
        if (roll > 85) rarity = 'Legendary';
        else if (roll > 40) rarity = 'Epic';
        // else remains Rare (0-40%)
    } else if (tier === 'Hero') {
        // 20% Common, 60% Rare, 15% Epic, 5% Legendary
        if (roll > 95) rarity = 'Legendary';
        else if (roll > 80) rarity = 'Epic';
        else if (roll > 20) rarity = 'Rare';
        // else remains Common (0-20%)
    } else {
        // Volunteer tier: 85/14/1/0% distribution
        if (roll > 99) rarity = 'Epic';
        else if (roll > 85) rarity = 'Rare';
        // else remains Common (0-85%)
    }

    const archKeys = Object.keys(ARCHETYPES);
    const archKey = archKeys[Math.floor(Math.random() * archKeys.length)] as keyof typeof ARCHETYPES;
    const arch = ARCHETYPES[archKey];

    const rarityMult = { Common: 1, Rare: 1.2, Epic: 1.5, Legendary: 2.5 }[rarity];
    const traits = rollTraits(rarity === 'Legendary' ? 3 : rarity === 'Epic' ? 2 : 1);

    // 2. Generate Stats
    const socialBase = Math.floor(Math.random() * (arch.social[1] - arch.social[0] + 1)) + arch.social[0];
    let baseHealth = 100 * arch.health * rarityMult;
    if (traits.includes('Fragile')) baseHealth *= 0.5;
    
    return {
        id: uuidv4(),
        name: NAMES[Math.floor(Math.random() * NAMES.length)],
        rarity,
        archetype: archKey,
        traits,
        appearance,
        
        lifeExpectancy: Math.floor((70 + Math.random() * 30)),
        maxHealth: baseHealth,
        currentHealth: baseHealth,
        ageInTicks: 0,

        heatResist: 0.1 * arch.heatRes * rarityMult,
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
        yardPosition: null,
        totalLoylyGenerated: 0,
        autoCoolDown: false,
        autoDrink: false,

        hotSlotIndex: null,
        coolSlotIndex: null
    };
};