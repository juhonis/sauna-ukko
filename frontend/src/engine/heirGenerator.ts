import { v4 as uuidv4 } from "uuid";
import { type Ukko, type Rarity } from "../types/game";
import { generateAppearance } from "./appearanceGenerator";

const MALE_NAMES = [
  "Pekka", "Juhani", "Matti", "Seppo", "Antti", "Ville", "Eero", "Mikko",
  "Timo", "Jukka", "Markku", "Kari", "Mika", "Jari", "Petri", "Juha",
];

const FEMALE_NAMES = [
  "Liisa", "Anna", "Maria", "Sari", "Laura", "Johanna", "Emma", "Sofia",
  "Katri", "Helena", "Anni", "Ella", "Aino", "Veera", "Neea", "Lotta",
];

/**
 * Generate an Heir by combining traits from two parents
 * Following the Heritage Hut inheritance rules from ukko.md
 */
export const generateHeir = (parent1: Ukko, parent2: Ukko): Ukko => {
  // Random seed for appearance
  const seed = Math.floor(Math.random() * 1000000);
  const appearance = generateAppearance(seed);

  // 1. RARITY: Max of parents
  const rarityOrder: Rarity[] = ["Common", "Rare", "Epic", "Legendary"];
  const parent1RarityIndex = rarityOrder.indexOf(parent1.rarity);
  const parent2RarityIndex = rarityOrder.indexOf(parent2.rarity);
  const rarity = rarityOrder[Math.max(parent1RarityIndex, parent2RarityIndex)];

  // 2. LIFE EXPECTANCY: Average + 10 years
  const avgLifeExpectancy = (parent1.lifeExpectancy + parent2.lifeExpectancy) / 2;
  const lifeExpectancy = Math.floor(avgLifeExpectancy + 10);

  // 3. HEAT RESISTANCE: Average + 0.10 flat bonus
  const avgHeatResist = (parent1.heatResist + parent2.heatResist) / 2;
  const heatResist = avgHeatResist + 0.10;

  // 4. CORE STATS: 50% chance to take from either parent (per stat)
  // Stats: maxHealth, maxStamina, social, baseWisdom, alcoholTolerance
  const maxHealth = Math.random() < 0.5 ? parent1.maxHealth : parent2.maxHealth;
  const maxStamina = Math.random() < 0.5 ? parent1.maxStamina : parent2.maxStamina;
  const social = Math.random() < 0.5 ? parent1.social : parent2.social;
  const baseWisdom = Math.random() < 0.5 ? parent1.baseWisdom : parent2.baseWisdom;
  const alcoholTolerance = Math.random() < 0.5 
    ? parent1.alcoholTolerance 
    : parent2.alcoholTolerance;

  // 5. ARCHETYPE: Randomly select from parents' archetypes
  const archetype = Math.random() < 0.5 ? parent1.archetype : parent2.archetype;

  // 6. TRAITS: 50% chance to inherit each unique trait from parents
  // Combine both parents' traits, remove duplicates
  const allParentTraits = [...parent1.traits, ...parent2.traits];
  const uniqueTraits = Array.from(new Set(allParentTraits));
  
  // Filter traits - 50% chance to keep each
  const traits = uniqueTraits.filter(() => Math.random() < 0.5);

  // 7. GENDER: Random 50/50
  const isFemale = Math.random() < 0.5;
  const gender = isFemale ? "female" : "male";

  // Select name based on gender
  const names = isFemale ? FEMALE_NAMES : MALE_NAMES;
  const name = names[Math.floor(Math.random() * names.length)];

  // Create the heir
  return {
    id: uuidv4(),
    name,
    rarity,
    archetype,
    traits,
    appearance,
    gender,

    // Inherited stats
    lifeExpectancy,
    maxHealth,
    currentHealth: maxHealth, // Start at full health
    ageInTicks: 0, // Newborn

    // Inherited stats
    heatResist,
    maxStamina,
    currentStamina: maxStamina,
    alcoholTolerance,
    drunkenness: 0,

    // Inherited stats
    social,
    baseWisdom,
    wisdom: baseWisdom,

    // Newborn status
    status: "idle",
    causeOfDeath: null,
    locationId: null,
    yardPosition: null,
    hotSlotIndex: null,
    coolSlotIndex: null,
    totalLoylyGenerated: 0,

    // Automation defaults
    autoCoolDown: false,
    autoDrink: false,
  };
};
