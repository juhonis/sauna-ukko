// --- The Sauna-Ukko ---
export interface Ukko {
  id: string;
  name: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  
  // Base Stats
  maxHealth: number;      // Life expectancy
  currentHealth: number;  
  heatResist: number;     // Pain tolerance (0.0 to 1.0)
  maxStamina: number;     // Energy capacity
  currentStamina: number;
  alcoholTolerance: number; 

  // Current State
  status: 'idle' | 'in_sauna' | 'cooling_off' | 'dead';
  locationId: string;     // Which sauna or yard-zone they are in
  
  // Progression
  totalLoylyGenerated: number;
  ageInTicks: number;     // To track "Old Age" death
}

// --- The Sauna ---
export interface Sauna {
  id: string;
  type: 'Electric' | 'Wood' | 'Smoke' | 'Barrel';
  level: number;
  slots: number;          // How many Ukkos fit
  currentHeat: number;    // Temperature in Celsius
  insulation: number;     // How fast heat drops per tick
  loylyMultiplier: number;
}

// --- The Global Game State ---
export interface GameState {
  loyly: number;          // Main currency
  sisu: number;           // Prestige currency
  ukkos: Ukko[];
  saunas: Sauna[];
  inventory: Record<string, number>; // { 'karhu_beer': 5, 'sausage': 2 }
  unlockedZones: string[];
}