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