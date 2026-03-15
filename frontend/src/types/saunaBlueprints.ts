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
        baseSlots: 2,           // Standard apartment size
        baseCoolingSlots: 0,    // No porch by default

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
    WOOD_BURNING: {
        id: 'WOOD_BURNING',
        name: 'Classic Wood-Fired',
        icon: '🔥',
        type: 'Wood',
        cost: 200,
        tier: 1,
        baseSlots: 3,           // Slightly larger
        baseCoolingSlots: 1,    // Small bench outside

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
    SMOKE_SAUNA: {
        id: 'SMOKE_SAUNA',
        name: 'Traditional Savu',
        icon: '🌪️',
        type: 'Smoke',
        cost: 300,
        tier: 2,
        baseSlots: 6,           // High capacity
        baseCoolingSlots: 3,    // Large porch area

        limitSlots: 12,
        limitCoolingSlots: 8,
        limitStoneQuality: 20,
        limitInsulation: 10,

        baseMinTemp: 70,
        baseMaxTemp: 120,
        tempPerLevel: 10,
        baseBurst: 12,
        burstPerLevel: 8,
        heatingSpeed: 0.2,      // Very slow to heat!
        staminaRegen: 1,        // Relaxing but low stamina recovery
        healthRegen: 1.5,       // High health/spiritual recovery

        width: 3,
        height: 2,
        visualID: '3x2',
    }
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
            autoBucketOn: false
        }
    };
};