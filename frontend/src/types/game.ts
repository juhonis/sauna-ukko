export type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';
export type UkkoStatus = 'idle' | 'in_sauna' | 'cooling_off' | 'fainted' | 'dead';
export type UkkoTrait = 'HeatLover' | 'HeavyDrinker' | 'SisuSpirit' | 'Fragile' | 'SisuVessel';

export interface Ukko {
    id: string;
    name: string;
    rarity: Rarity;
    archetype?: string;
    traits: UkkoTrait[];
    
    // Health & Life
    lifeExpectancy: number; // Ticks until "natural" death
    maxHealth: number;      
    currentHealth: number;  
    ageInTicks: number;     
    
    // Stats
    heatResist: number;     // 0.0 to 1.0
    maxStamina: number;
    currentStamina: number;
    alcoholTolerance: number; 

    // State
    status: UkkoStatus;
    locationId: string | null;
    totalLoylyGenerated: number;

    // Automation
    autoCoolDown: boolean;
    autoDrink: boolean;
}

export interface Sauna {
    id: string;
    name: string;
    type: 'Electric' | 'Wood' | 'Smoke' | 'Barrel';
    level: number;
    slots: number;

    coolingSlots: number;
    staminaRegen: number;
    healthRegen: number;   

    currentHeat: number; // The manual setting (30-200)
    insulation: number;
    loylyMultiplier: number;
    loylyTicksLeft: number;    // How many +1 ticks are remaining
    lastWaterThrownAt: number; // Timestamp for cooldown
}

export interface CoolingZone {
    id: string;
    name: string;
    type: 'shower' | 'lake' | 'avanto';
    slots: number;
    staminaRegen: number;
    healthRegen: number;
}