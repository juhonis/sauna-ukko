export type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';
export type UkkoStatus = 'idle' | 'in_sauna' | 'cooling_off' | 'fainted' | 'dead';

export interface Ukko {
    id: string;
    name: string;
    rarity: Rarity;
    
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
    currentHeat: number;
    insulation: number;
    loylyMultiplier: number;
}