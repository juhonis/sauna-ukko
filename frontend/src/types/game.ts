import { type SaunaVisual } from "./saunaBlueprints";
export type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';
export type UkkoStatus = 'idle' | 'in_sauna' | 'cooling_off' | 'fainted' | 'dead';
export type UkkoTrait = 
  // Positive traits
  | 'HeatLover'       // +20% Heat Resistance
  | 'SisuSpirit'      // +50% Sisu value upon death
  | 'IronLungs'       // Immune to smoke sauna damage
  | 'FastRecover'     // +50% Stamina regeneration while cooling off
  // Neutral traits
  | 'Masochist'       // 20% more Löyly generated when Health < 50%
  // Negative traits
  | 'Fragile'         // -25% Max Health
  | 'HeavyDrinker'    // Must drink every 12 ticks or -50% Stamina
  | 'Stubborn';       // Cannot be moved out of hot seat unless fainted

export const TRAIT_DESCRIPTIONS: Record<UkkoTrait, string> = {
    HeatLover: '+20% Heat Resistance - withstand +20°C higher temps',
    SisuSpirit: '+50% Sisu value upon death (not yet implemented)',
    IronLungs: 'Immune to smoke sauna damage (not yet implemented)',
    FastRecover: '+50% Stamina regen while cooling off (not yet implemented)',
    Masochist: '20% more Löyly when Health < 50% (not yet implemented)',
    Fragile: '-25% Max Health(not yet implemented)',
    HeavyDrinker: 'Drink every 12 ticks or -50% Stamina (not yet implemented)',
    Stubborn: 'Cannot be moved out of hot seat unless fainted (not yet implemented)',
};

export interface UkkoAppearance {
    seed: number;
    skinKey: string;
    hairKey: string;
    hairStyle: string;
    towelKey: string;
    bodyType: string;
    accessory: string;
}
export interface Ukko {
    id: string;
    name: string;
    rarity: Rarity;
    archetype: string;
    traits: UkkoTrait[];
    appearance: UkkoAppearance;
    
    // Health & Life
    lifeExpectancy: number; // years
    maxHealth: number;      
    currentHealth: number;  
    ageInTicks: number;     // 1 tick = 1 month
    
    // Stats
    heatResist: number;     
    maxStamina: number;
    currentStamina: number;
    alcoholTolerance: number; 
    drunkenness: number;  // 0-100

    // Social & Wisdom
    social: number;     // 1 - 10
    baseWisdom: number; // 0 - 10
    wisdom: number;     // Current total (base + age bonus)

    // State
    status: UkkoStatus;
    causeOfDeath?: 'heat' | 'age' | null;
    locationId: string | null;
    yardPosition: number | null;
    hotSlotIndex: number | null;
    coolSlotIndex: number | null;
    totalLoylyGenerated: number;

    // Automation
    autoCoolDown: boolean;
    autoDrink: boolean;
}

export interface SaunaUpgrades {
    benchLevel: number;      // +1 Worker Slot
    porchLevel: number;      // +1 Cooling Slot
    insulationLevel: number; // -10% damage per level
    stoneQuality: number;    // +1 Loyly Decay per level
    hasAutoBucket: boolean;  // Toggleable
    autoBucketOn: boolean;   // The actual toggle state
    hasAutoRest: boolean;    // Auto-rest upgrade purchased
    autoRestOn: boolean;     // Auto-rest enabled
    autoRestThreshold: number; // Stamina threshold to move to cooling (default 10)
}

export interface Sauna {
    id: string;
    name: string;
    icon: string;
    type: 'Electric' | 'Wood' | 'Smoke' | 'Barrel';
    tier: number;
    level: number;
    lifetimeLoyly: number;   // The XP field

    // Dynamic Stats
    slots: number;
    coolingSlots: number;
    staminaRegen: number;
    healthRegen: number;   

    // Limits
    maxSlots: number;
    maxCoolingSlots: number;
    maxStoneQuality: number;
    maxInsulationLevel: number;

    // Temperature Logic
    targetTemp: number;      // Where the slider is set
    currentTemp: number;     // The actual heat (moves via heatingSpeed)
    heatingSpeed: number;    // Degrees per second
    
    // Loyly Logic
    baseLoylyBurst: number;  // The +3 value
    loylyDecay: number;      // The +1 value
    
    loylyTicksLeft: number;
    lastWaterThrownAt: number; 

    // Grid Position
    gridX: number;
    gridY: number;

    blueprintKey: string;

    minTemp: number;
    maxTemp: number;

    upgrades: SaunaUpgrades;

    visual: SaunaVisual;
}

export interface CoolingZone {
    id: string;
    name: string;
    type: 'shower' | 'lake' | 'avanto';
    slots: number;
    staminaRegen: number;
    healthRegen: number;
}