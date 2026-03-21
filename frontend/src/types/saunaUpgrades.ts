export interface UpgradeDef {
    id: 'bench' | 'porch' | 'stone' | 'insulation' | 'autoBucket' | 'autoRest';
    name: string;
    description: string;
    icon: string;
    baseCost: number;
    costMultiplier: number;
    levelRequirement?: number;
}

export const UPGRADE_DEFS: UpgradeDef[] = [
    {
        id: 'autoBucket',
        name: 'Auto-Löyly',
        description: 'Automatically throws water when ready.',
        icon: '🪣',
        baseCost: 100,
        costMultiplier: 1,
        levelRequirement: 1,
    },
    {
        id: 'autoRest',
        name: 'Auto-Rest',
        description: 'Auto-moves ukkos to cooling when stamina low, back to heat when full.',
        icon: '💤',
        baseCost: 200,
        costMultiplier: 1,
        levelRequirement: 1,
    },
    {
        id: 'porch',
        name: 'Cooling Porch',
        description: 'Adds a slot for cooling off outdoors. Regen stamina.',
        icon: '🌤️',
        baseCost: 300,
        costMultiplier: 3,
        levelRequirement: 2,
    },
    {
        id: 'bench',
        name: 'Extra Bench',
        description: 'Increases hot slots for more Ukkos.',
        icon: '🪑',
        baseCost: 500,
        costMultiplier: 2.5,
    },
    {
        id: 'stone',
        name: 'Premium Stones',
        description: 'Higher quality stones keep steam longer.',
        icon: '🪨',
        baseCost: 300,
        costMultiplier: 1.8,
    },
    {
        id: 'insulation',
        name: 'Log Insulation',
        description: 'Better heat retention and safety.',
        icon: '🧱',
        baseCost: 1000,
        costMultiplier: 4,
        levelRequirement: 3,
    }
];

export const calculateUpgradeCost = (def: UpgradeDef, currentLevel: number, henkiTier: number = 0): number => {
  const henkiMultipliers = [1, 5, 10, 20];
  const baseCost = def.id === 'autoBucket' || def.id === 'autoRest' 
    ? def.baseCost 
    : Math.floor(def.baseCost * Math.pow(def.costMultiplier, currentLevel));
  return Math.floor(baseCost * henkiMultipliers[henkiTier]);
};
