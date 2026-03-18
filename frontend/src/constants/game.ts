export const YARD_CONFIG = {
  COLS: 4,
  ROWS: 5,
} as const;

export const VILLAGE_MAP_CONFIG = {
  COLS: 12,
  ROWS: 6,
} as const;

export const DRAFT_COSTS = {
  Volunteer: 5,      // Cost when no free rolls left
  Hero: 20,
  Legend: 100,
  Grandmaster: 500,
} as const;
