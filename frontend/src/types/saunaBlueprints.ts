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

    // Size
    width: number;
    height: number;
    visualID: '2x1' | '2x2' | '3x2' | '3x3' | '4x2' | '4x3';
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

        width: 2,
        height: 1,
        visualID: '2x1',
    },
    MODERN_ELECTRIC: {
        id: 'MODERN_ELECTRIC',
        name: 'Modern Electric',
        icon: '🔌',
        type: 'Electric',
        cost: 250,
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

        width: 2,
        height: 1,
        visualID: '2x1',
    },
    WOOD_BURNING: {
        id: 'WOOD_BURNING',
        name: 'Classic Wood-Fired',
        icon: '🔥',
        type: 'Wood',
        cost: 200,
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

        width: 2,
        height: 2,
        visualID: '2x2',
    },
    PREMIUM_WOOD: {
        id: 'PREMIUM_WOOD',
        name: 'Premium Wood-Fired',
        icon: '🏠',
        type: 'Wood',
        cost: 400,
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

        width: 2,
        height: 2,
        visualID: '2x2',
    },
    LUXURY_WOOD: {
        id: 'LUXURY_WOOD',
        name: 'Grand Lodge',
        icon: '🏰',
        type: 'Wood',
        cost: 600,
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

        width: 3,
        height: 2,
        visualID: '3x2',
    },
    SMOKE_SAUNA: {
        id: 'SMOKE_SAUNA',
        name: 'Traditional Savu',
        icon: '🌪️',
        type: 'Smoke',
        cost: 300,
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

        width: 3,
        height: 2,
        visualID: '3x2',
    },
    BARREL: {
        id: 'BARREL',
        name: 'Compact Barrel',
        icon: '🛢️',
        type: 'Barrel',
        cost: 300,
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

        width: 2,
        height: 1,
        visualID: '2x1',
    },
};

export const SAUNA_XP_THRESHOLDS = [0, 500, 2500, 10000, 50000];

export const calculateSaunaLevel = (xp: number): number => {
    for (let i = SAUNA_XP_THRESHOLDS.length - 1; i >= 0; i--) {
        if (xp >= SAUNA_XP_THRESHOLDS[i]) return i + 1;
    }
    return 1;
};

export const createSaunaFromBlueprint = (blueprintKey: string, id: string): Sauna => {
    const bp = SAUNA_BLUEPRINTS[blueprintKey];
    if (!bp) throw new Error(`Blueprint ${blueprintKey} not found`);

    return {
        id,
        blueprintKey,
        name: bp.name,
        icon: bp.icon,
        type: bp.type,
        tier: bp.tier,
        width: bp.width,
        height: bp.height,
        visualID: bp.visualID,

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
        targetTemp: 30,
        currentTemp: 30,
        heatingSpeed: bp.heatingSpeed,
        baseLoylyBurst: bp.baseBurst,
        loylyDecay: 1,
        loylyTicksLeft: 0,
        lastWaterThrownAt: 0,
        gridX: 0,
        gridY: 0,
        minTemp: bp.baseMinTemp,
        maxTemp: bp.baseMaxTemp,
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