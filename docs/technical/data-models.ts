// --- The Sauna-Ukko ---

export type UkkoTrait =
  // Ukko draft pool. An empty draw adds no entry to the traits array.
  | 'HeatLover' | 'SisuSpirit' | 'IronLungs' | 'FastRecover'
  | 'Masochist' | 'Fragile' | 'Stubborn'
  // Akka draft pool
  | 'SteamWhisperer' | 'StoneTender' | 'HeatKeeper' | 'WaterBender'
  | 'SocialMist' | 'FaintGuardian' | 'RestlessSpirit' | 'JealousGhost' | 'Melancholy'
  // Inactive trait retained by older workers and inheritable by their heirs
  | 'HeavyDrinker';

export interface Ukko {
  id: string;
  name: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  archetype?: string;      // e.g., "The Grandpa"
  traits: UkkoTrait[];     // Random modifiers
  
  // Health & Life
  lifeExpectancy: number; // Life expectancy in years
  maxHealth: number;      // Current physical limit (can be buffed by items)
  currentHealth: number;
  ageInTicks: number;     // Age in months (12 ticks per year)
  
  // Stats
  heatResist: number;     // Pain tolerance (0.0 to 1.0)
  maxStamina: number;     // Energy capacity
  currentStamina: number;
  alcoholTolerance: number; // Stored, currently unused

  // Toggles (Automation)
  autoCoolDown: boolean;
  autoDrink: boolean; // Inactive

  // Current State
  status: 'idle' | 'in_sauna' | 'cooling_off' | 'fainted' | 'dead';
  locationId: string;     // Which sauna or yard-zone they are in
  
  // Scoring
  totalLoylyGenerated: number;
  
}

// --- The Sauna ---
export interface Sauna {
  id: string;
  type: 'Electric' | 'Wood' | 'Smoke' | 'Barrel';
  level: number;
  slots: number;          // How many Ukkos fit
  currentHeat: number;    // Temperature in Celsius
  upgrades: { insulationLevel: number }; // Adds 0.5 seconds of steam per level
  loylyTicksLeft: number; // Remaining steam in seconds, including half seconds
  loylyMultiplier: number;
}

// Tentative design only. Standalone cooling locations are unavailable in gameplay.
export interface CoolingZone {
  id: string;
  name: string;
  type: 'porch' | 'shower' | 'lake' | 'avanto';
  totalSlots: number;
  occupiedSlots: string[]; // Array of Ukko IDs
  staminaRegenRate: number;
  healthRegenRate: number;
}

// --- The Global Game State ---
export interface GameState {
  // Currencies
  loyly: number;          // Used for buildings and sauna upgrades
  sisu: number;           // Spent on draft refreshes and Draft Prestige
  
  ukkos: Ukko[];
  saunas: Sauna[];
  // Tentative only: inventory: Record<string, number>; // { 'karhu_beer': 5, 'sausage': 2 }
  unlockedZones: string[];
}