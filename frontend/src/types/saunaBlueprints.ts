import { type Sauna } from './game';

export interface SaunaBlueprint {
    name: string;
    type: Sauna['type'];
    tier: number;
    baseMaxTemp: number;
    tempPerLevel: number;
    baseBurst: number;
    burstPerLevel: number;
    heatingSpeed: number;
    staminaRegen: number;
    healthRegen: number;
}

export const SAUNA_BLUEPRINTS: Record<string, SaunaBlueprint> = {
    STARTER_ELECTRIC: {
        name: 'Old Rusty Electric',
        type: 'Electric',
        tier: 1,
        baseMaxTemp: 40,
        tempPerLevel: 5,
        baseBurst: 3,
        burstPerLevel: 2,
        heatingSpeed: 1.0,
        staminaRegen: 5,
        healthRegen: 0.5,
    },
    WOOD_BURNING: {
        name: 'Classic Wood-Fired',
        type: 'Wood',
        tier: 1,
        baseMaxTemp: 80,
        tempPerLevel: 8,
        baseBurst: 6,
        burstPerLevel: 4,
        heatingSpeed: 0.5,
        staminaRegen: 3,
        healthRegen: 0.8,
    },
    SMOKE_SAUNA: {
        name: 'Traditional Savu',
        type: 'Smoke',
        tier: 2,
        baseMaxTemp: 120,
        tempPerLevel: 10,
        baseBurst: 12,
        burstPerLevel: 8,
        heatingSpeed: 0.2,
        staminaRegen: 1,
        healthRegen: 1.2,
    }
};

// Leveling thresholds defined in GDD
export const SAUNA_XP_THRESHOLDS = [0, 500, 2500, 10000, 50000];

export const calculateSaunaLevel = (xp: number): number => {
    for (let i = SAUNA_XP_THRESHOLDS.length - 1; i >= 0; i--) {
        if (xp >= SAUNA_XP_THRESHOLDS[i]) return i + 1;
    }
    return 1;
};

// Helper to create a new sauna object from a blueprint
export const createSaunaFromBlueprint = (blueprintKey: string, id: string): Sauna => {
    const bp = SAUNA_BLUEPRINTS[blueprintKey];
    return {
        id,
        name: bp.name,
        type: bp.type,
        tier: bp.tier,
        level: 1,
        lifetimeLoyly: 0,
        slots: 1,
        coolingSlots: 0,
        staminaRegen: bp.staminaRegen,
        healthRegen: bp.healthRegen,
        targetTemp: 30,
        currentTemp: 30,
        heatingSpeed: bp.heatingSpeed,
        baseLoylyBurst: bp.baseBurst,
        loylyDecay: 1,
        loylyTicksLeft: 0,
        lastWaterThrownAt: 0,
        gridX: 0,
        gridY: 0,
        maxTemp: bp.baseMaxTemp,
        upgrades: {
            benchLevel: 0,
            porchLevel: 0,
            insulationLevel: 0,
            stoneQuality: 0,
            hasAutoBucket: false,
            autoBucketOn: false
        }
    };
};