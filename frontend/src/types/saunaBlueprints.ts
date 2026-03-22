import { type Sauna } from './game';

export interface SaunaBlueprint {
    id: string;     // The key (e.g., 'STARTER_ELECTRIC')
    name: string;
    icon: string;
    cost: number;
    type: Sauna['type'];
    tier: number;
    // base Capacity
    baseSlots: number;          // Hot slots
    baseCoolingSlots: number;   // Porch slots

    // Limits
    limitSlots: number;         // Absolute max hot slots
    limitCoolingSlots: number;  // Absolute max cooling slots
    limitStoneQuality: number;  // Absolute max stone level
    limitInsulation: number;    // Absolute max insulation level

    // Temperature
    baseMinTemp: number
    baseMaxTemp: number;
    tempPerLevel: number;
    heatingSpeed: number;
    // Production
    baseBurst: number;
    burstPerLevel: number;
    // Recovery
    staminaRegen: number;
    healthRegen: number;

    // Size and visuals
    visual: {
        width:    number;        // grid cells
        height:   number;        // grid cells
        roof:     RoofStyle;
        material: MaterialStyle;
        chimney:  ChimneyStyle;
        extras:   ExtraStyle[];
    };
}

export type RoofStyle    = 'aframe' | 'shed' | 'flat' | 'hip' | 'gambrel';
export type MaterialStyle = 'wood_classic' | 'wood_dark' | 'wood_red' | 'log' | 'stone' | 'modern';
export type ChimneyStyle  = 'none' | 'pipe' | 'brick' | 'wide_stone';
export type ExtraStyle    = 'woodpile' | 'dock' | 'barrel' | 'hot_tub' | 'none';

export interface SaunaVisual {
    width: number; // grid cells
    height: number; // grid cells
    roof: RoofStyle;
    material: MaterialStyle;
    chimney: ChimneyStyle;
    extras: ExtraStyle[];
}

// Henki Altar multipliers and bonuses
export const HENKI_TIER_MULTIPLIERS = [1, 5, 10, 20];
export const HENKI_TIER_TEMP_BONUS = [0, 50, 100, 150];

export function getAdjustedSaunaCost(baseCost: number, henkiTier: number): number {
    return Math.floor(baseCost * HENKI_TIER_MULTIPLIERS[henkiTier]);
}

export function getAdjustedSaunaTemp(baseTemp: number, henkiTier: number): number {
    return baseTemp + HENKI_TIER_TEMP_BONUS[henkiTier];
}

export const SAUNA_BLUEPRINTS: Record<string, SaunaBlueprint> = {
    STARTER_ELECTRIC: {
        id: 'STARTER_ELECTRIC',
        name: 'Old Rusty Electric',
        icon: '⚡',
        type: 'Electric',
        cost: 100,
        tier: 1,
        baseSlots: 2,
        baseCoolingSlots: 0,

        limitSlots: 3,
        limitCoolingSlots: 1,
        limitStoneQuality: 3,
        limitInsulation: 1,

        baseMinTemp: 30,
        baseMaxTemp: 60,
        tempPerLevel: 5,
        baseBurst: 3,
        burstPerLevel: 2,
        heatingSpeed: 1.0,
        staminaRegen: 5,
        healthRegen: 0.5,

        visual: {
            width: 2, height: 1,
            roof: 'shed',
            material: 'wood_dark',
            chimney: 'none',
            extras: ['barrel'],
        }
    },
    MODERN_ELECTRIC: {
        id: 'MODERN_ELECTRIC',
        name: 'Modern Electric',
        icon: '🔌',
        type: 'Electric',
        cost: 1000,
        tier: 1,
        baseSlots: 3,
        baseCoolingSlots: 1,

        limitSlots: 5,
        limitCoolingSlots: 2,
        limitStoneQuality: 5,
        limitInsulation: 3,

        baseMinTemp: 30,
        baseMaxTemp: 80,
        tempPerLevel: 5,
        baseBurst: 5,
        burstPerLevel: 3,
        heatingSpeed: 2.0,
        staminaRegen: 6,
        healthRegen: 0.8,

        visual: {
            width: 2, height: 1,
            roof: 'flat',
            material: 'modern',
            chimney: 'none',
            extras: [],
        }
    },
    WOOD_BURNING: {
        id: 'WOOD_BURNING',
        name: 'Classic Wood-Fired',
        icon: '🔥',
        type: 'Wood',
        cost: 5000,
        tier: 1,
        baseSlots: 3,
        baseCoolingSlots: 1,

        limitSlots: 5,
        limitCoolingSlots: 3,
        limitStoneQuality: 10,
        limitInsulation: 5,

        baseMinTemp: 60,
        baseMaxTemp: 100,
        tempPerLevel: 8,
        baseBurst: 6,
        burstPerLevel: 4,
        heatingSpeed: 5.0,
        staminaRegen: 3,
        healthRegen: 0.8,

        visual: {
            width: 2, height: 2,
            roof: 'aframe',
            material: 'wood_red',
            chimney: 'brick',
            extras: ['woodpile'],
        }   
    },
    PREMIUM_WOOD: {
        id: 'PREMIUM_WOOD',
        name: 'Premium Wood-Fired',
        icon: '🏠',
        type: 'Wood',
        cost: 10000,
        tier: 2,
        baseSlots: 4,
        baseCoolingSlots: 2,

        limitSlots: 7,
        limitCoolingSlots: 4,
        limitStoneQuality: 15,
        limitInsulation: 7,

        baseMinTemp: 50,
        baseMaxTemp: 110,
        tempPerLevel: 8,
        baseBurst: 8,
        burstPerLevel: 5,
        heatingSpeed: 4.0,
        staminaRegen: 4,
        healthRegen: 1.0,

        visual: { 
            width: 2, height: 2,
            roof: 'hip',
            material: 'wood_classic',
            chimney: 'brick',
            extras: ['woodpile', 'barrel'],
        },
    },
    LUXURY_WOOD: {
        id: 'LUXURY_WOOD',
        name: 'Grand Lodge',
        icon: '🏰',
        type: 'Wood',
        cost: 20000,
        tier: 3,
        baseSlots: 5,
        baseCoolingSlots: 3,

        limitSlots: 10,
        limitCoolingSlots: 6,
        limitStoneQuality: 20,
        limitInsulation: 10,

        baseMinTemp: 50,
        baseMaxTemp: 130,
        tempPerLevel: 10,
        baseBurst: 10,
        burstPerLevel: 7,
        heatingSpeed: 3.0,
        staminaRegen: 5,
        healthRegen: 1.5,

        visual: { 
            width: 3, height: 2,
            roof: 'gambrel',
            material: 'wood_classic',
            chimney: 'brick',
            extras: ['woodpile', 'dock'],        
        },
    },
    SMOKE_SAUNA: {
        id: 'SMOKE_SAUNA',
        name: 'Traditional Savu',
        icon: '🌪️',
        type: 'Smoke',
        cost: 50000,
        tier: 2,
        baseSlots: 6,
        baseCoolingSlots: 3,

        limitSlots: 12,
        limitCoolingSlots: 8,
        limitStoneQuality: 20,
        limitInsulation: 10,

        baseMinTemp: 70,
        baseMaxTemp: 120,
        tempPerLevel: 10,
        baseBurst: 12,
        burstPerLevel: 8,
        heatingSpeed: 0.2,
        staminaRegen: 1,
        healthRegen: 1.5,

        visual: {
            width: 3, height: 2,
            roof: 'shed',
            material: 'stone',
            chimney: 'wide_stone',
            extras: ['woodpile'],
        }
    },
    BARREL: {
        id: 'BARREL',
        name: 'Compact Barrel',
        icon: '🛢️',
        type: 'Barrel',
        cost: 20000,
        tier: 2,
        baseSlots: 1,
        baseCoolingSlots: 0,

        limitSlots: 2,
        limitCoolingSlots: 1,
        limitStoneQuality: 8,
        limitInsulation: 5,

        baseMinTemp: 40,
        baseMaxTemp: 140,
        tempPerLevel: 15,
        baseBurst: 15,
        burstPerLevel: 10,
        heatingSpeed: 6.0,
        staminaRegen: 8,
        healthRegen: 1.0,

        visual: {
            width: 1, height: 2,
            roof: 'aframe',
            material: 'stone',
            chimney: 'pipe',
            extras: [],
        },
    },
};

export interface SpecialBuildingBlueprint extends SaunaBlueprint {
    description: string;
}

export const SPECIAL_BUILDING_BLUEPRINTS: Record<string, SpecialBuildingBlueprint> = {
    SPIRIT_FORGE: {
        id: 'SPIRIT_FORGE',
        name: 'The Spirit Forge',
        icon: '⚒️',
        description: 'A mystical furnace burning at 1,000°C. Processes dead Ukkos into Sisu and Henki.',
        cost: 0,
        type: 'Special',
        tier: 5,
        baseSlots: 4,
        baseCoolingSlots: 0,
        limitSlots: 4,
        limitCoolingSlots: 0,
        limitStoneQuality: 1,
        limitInsulation: 1,
        baseMinTemp: 1000,
        baseMaxTemp: 1000,
        tempPerLevel: 0,
        heatingSpeed: 1000,
        baseBurst: 0,
        burstPerLevel: 0,
        staminaRegen: 0,
        healthRegen: 0,
        visual: {
            width: 2, height: 2,
            roof: 'flat',
            material: 'stone',
            chimney: 'wide_stone',
            extras: [],
        }
    },
    THE_SPA: {
        id: 'THE_SPA',
        name: 'The Spa',
        icon: '🧖‍♀️',
        description: 'A luxurious wellness center. Ukkos generate Maine through social interaction while recovering health.',
        cost: 50000,
        type: 'Special',
        tier: 5,
        baseSlots: 4,
        baseCoolingSlots: 4,
        limitSlots: 4,
        limitCoolingSlots: 4,
        limitStoneQuality: 1,
        limitInsulation: 1,
        baseMinTemp: 60,
        baseMaxTemp: 60,
        tempPerLevel: 0,
        heatingSpeed: 2,
        baseBurst: 0,
        burstPerLevel: 0,
        staminaRegen: 5,
        healthRegen: 0,
        visual: {
            width: 3, height: 3,
            roof: 'gambrel',
            material: 'modern',
            chimney: 'pipe',
            extras: ['hot_tub'],
        }
    }
};

export const SAUNA_XP_THRESHOLDS = [0, 500, 2500, 10000, 50000];

export const calculateSaunaLevel = (xp: number): number => {
    for (let i = SAUNA_XP_THRESHOLDS.length - 1; i >= 0; i--) {
        if (xp >= SAUNA_XP_THRESHOLDS[i]) return i + 1;
    }
    return 1;
};

export const createSaunaFromBlueprint = (blueprintKey: string, id: string, henkiTier: number = 0): Sauna => {
    const bp = SAUNA_BLUEPRINTS[blueprintKey];
    if (!bp) throw new Error(`Blueprint ${blueprintKey} not found`);

    // Apply Henki tier temperature bonuses
    const tempBonus = HENKI_TIER_TEMP_BONUS[henkiTier] || 0;

    return {
        id,
        blueprintKey,
        name: bp.name,
        icon: bp.icon,
        type: bp.type,
        tier: bp.tier,

        visual: bp.visual,

        level: 1,
        lifetimeLoyly: 0,
        // Using Blueprint values here:
        slots: bp.baseSlots,
        coolingSlots: bp.baseCoolingSlots,

        maxSlots: bp.limitSlots,
        maxCoolingSlots: bp.limitCoolingSlots,
        maxStoneQuality: bp.limitStoneQuality,
        maxInsulationLevel: bp.limitInsulation,

        staminaRegen: bp.staminaRegen,
        healthRegen: bp.healthRegen,
        targetTemp: bp.baseMinTemp + tempBonus,
        currentTemp: bp.baseMinTemp + tempBonus,
        heatingSpeed: bp.heatingSpeed,
        baseLoylyBurst: bp.baseBurst,
        loylyDecay: 1,
        loylyTicksLeft: 0,
        lastWaterThrownAt: 0,
        gridX: 0,
        gridY: 0,
        minTemp: bp.baseMinTemp + tempBonus,
        maxTemp: bp.baseMaxTemp + tempBonus,
            upgrades: {
                benchLevel: 0,
                porchLevel: 0,
                insulationLevel: 0,
                stoneQuality: 0,
                hasAutoBucket: false,
                autoBucketOn: false,
                hasAutoRest: false,
                autoRestOn: false,
                autoRestThreshold: 10
            }
    };
};