# SAUNA-UKKO: Ukko & Akka Entity Documentation

This document defines the stats, traits, life cycles, and death mechanics for the Sauna entities.

---

## 1. The Life Cycle (Time & Aging)
Sauna time is measured in **Ticks**.
* **1 Tick = 1 Month**
* **12 Ticks = 1 Year**

### A. Aging & Natural Death
Every entity has a `lifeExpectancy` in years (typically 70-100 years).
* **The "Safe" Period:** Before 80% of `lifeExpectancy`, the entity cannot die of natural causes.
* **The "Golden Years" (Random Death):** Once an entity passes 80% of their life expectancy, every tick has a random chance to trigger natural death.
  * *Formula:* `Math.random() < (Af - 0.8) * 0.05` where $A_f$ is age factor (`ageInTicks / (lifeExpectancy * 12)`).
* **The Hard Cap:** At 110% of `lifeExpectancy`, the entity dies instantly of old age.

---

## 2. Gender System (Ukko & Akka)
Entities are categorized into two genders, which primarily affects their naming, visual appearance, and potential trait pools.

| Gender | Chance | Description |
| :--- | :--- | :--- |
| **Ukko (Male)** | 90% | The traditional old man of the sauna. |
| **Akka (Female)** | 10% | The traditional old woman (Mistress) of the sauna. |

*Statistically, Ukkos and Akkas are identical in terms of base stat potential and multipliers.*

---

## 3. Rarity System
Rarity determines the **Stat Multiplier** applied during generation. The probability of rolling a specific rarity depends on the recruitment tier (Draft Board).

### A. Rarity Multipliers
| Rarity | Stat Multiplier | Trait Count |
| :--- | :--- | :--- |
| **Common** | 1.0x | 1 |
| **Rare** | 1.2x | 1 |
| **Epic** | 1.5x | 2 |
| **Legendary** | 2.5x | 3 |

### B. Recruitment Probability (Draft Board)
| Tier | Common | Rare | Epic | Legendary |
| :--- | :--- | :--- | :--- | :--- |
| **Volunteer** | 85% | 14% | 1% | 0% |
| **Hero** | 20% | 60% | 15% | 5% |
| **Legend** | 0% | 40% | 45% | 15% |
| **Grandmaster** | 0% | 10% | 60% | 30% |

---

## 4. Core & Social Stats

| Stat | Function | Scale (Base) |
| :--- | :--- | :--- |
| **Max Health** | Total HP. Reduced by Heat. | 80 - 375 |
| **Heat Resist** | % of heat damage ignored. | 0.08 - 0.38 |
| **Stamina** | Energy to stay in heat. | 70 - 375 |
| **Alcohol Tol.** | Drunkenness capacity before fainting. | 50 - 125 |
| **Social** | Synergetic multiplier. | 1 - 10 |
| **Wisdom** | Efficiency bonus. Increases with age. | 0 - 10 (Base) |

### A. The Social Synergy System
The **Sauna Atmosphere** is determined by the average Social stat of all entities in a specific sauna.
* **Avg Social < 3:** 0.8x Löyly Multiplier (Awkward silence).
* **Avg Social 3–7:** 1.0x Löyly Multiplier (Normal).
* **Avg Social > 7:** 1.2x Löyly Multiplier (Jovial atmosphere).

### B. The Wisdom System
Older entities are more efficient at gathering Löyly.
* **Current Wisdom:** `BaseWisdom + Math.floor(AgeInTicks / 120)` (adds 1 point every 10 years).
* **Effect:** Each point of Wisdom adds a **+3% bonus** to that entity's individual Löyly generation.

---

## 5. Archetypes (Starting "Classes")

| Archetype | Health | Stamina | Heat Res | Social | Base Wisdom |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **The Athlete** | 1.5x | 1.5x | 1.0x | 3 - 5 | 0 |
| **The Old-Timer** | 0.8x | 0.7x | 1.5x | 4 - 6 | 8 |
| **The Hermit** | 1.0x | 1.0x | 1.3x | 1 | 5 |
| **The Party Animal** | 1.0x | 0.8x | 0.8x | 8 - 10 | 0 |
| **The Average Joe** | 1.0x | 1.0x | 1.0x | 4 - 6 | 2 |

---

## 6. Traits (Passive Modifiers)
Entities are born with traits selected from their respective gender pools.

### A. Ukko (Male) Traits
| Trait | Type | Weight | Effect |
| :--- | :--- | :--- | :--- |
| **HeatLover** | Pos | 15 | +20% Heat Resistance. |
| **SisuSpirit** | Pos | 10 | +50% Sisu value upon death. |
| **IronLungs** | Pos | 12 | Immune to heat damage in Smoke Saunas. |
| **FastRecover** | Pos | 15 | +50% Stamina regeneration while cooling off. |
| **Masochist** | Neu | 10 | 20% More Löyly generated when Health < 50%. |
| **Fragile** | Neg | 20 | -50% Max Health. |
| **HeavyDrinker** | Neg | 15 | Must drink every 12 ticks or -50% Stamina. |
| **Stubborn** | Neg | 12 | Cannot be moved out of a hot seat unless fainted. |

### B. Akka (Female) Traits
From Draft Prestige I onward, Akkas draw from six positive, one neutral and two negative traits. See [Akka trait weights and first-draw probabilities](../systems/draft-system.md#female-akka-trait-weights).

---

## 7. Sisu Reward System

### A. Death Triggers
1. **Heatstroke (`heat`):** `currentHealth <= 0` while in a Sauna.
2. **Old Age (`age`):** Random roll after 80% life expectancy or hitting 110% cap.

### B. The Sisu Formula
$$
\text{Total Sisu} = \text{Floor}(\frac{\text{Total Loyly Generated}}{100}) \times \text{TraitBonus} \times M_{age} \times M_{heat}
$$

**Age Multiplier ($M_{age}$):**
| Age at Death | Multiplier |
| :--- | :--- |
| **≤ 40 years** | 1.0x |
| **> 40 years** | 1.0 + ((Age - 40) × 0.02) |

**Cause of Death Multiplier ($M_{heat}$):**
* **Died of Heatstroke:** 1.5x (Glorious Sacrifice)
* **Died of Old Age:** 1.0x

---

## 8. Alcohol & Buffs
Entities have a `currentDrunkenness` (0-100) that decays by **-1 per tick**.
* If `currentDrunkenness > alcoholTolerance`, the entity faints until Drunkenness hits 0.

---

## 9. Tick Engine Logic

```typescript
// Per Tick logic for each Entity
const ageFactor = u.ageInTicks / (u.lifeExpectancy * 12);
u.wisdom = u.baseWisdom + Math.floor(u.ageInTicks / 120);

// Natural Death Check
if (ageFactor > 0.8) {
  const deathChance = (ageFactor - 0.8) * 0.05;
  if (Math.random() < deathChance || ageFactor >= 1.1) {
    triggerDeath(u, 'age');
  }
}

// Drunkenness Decay
u.drunkenness = Math.max(0, u.drunkenness - 1);
```


---

### The Heritage Hut (Legacy Building)
**Cost:** 200,000 Löyly | **Size:** 3×2 Grid

The Heritage Hut allows the player to combine the traits and stats of an Ukko and an Akka.

### A. The Process
1.  **Selection:** Assign 1 Male and 1 Female to the Hut.
2.  **Commitment:** Once assigned, the parents **cannot leave**. they stay in the Hut until they die of natural causes (`age`).
3.  **Birth:** The **Heir** is generated immediately upon assignment, but the parents remain "locked" in the building, preventing another breeding cycle until the slots are empty.

### B. Heir Inheritance Math
The Heir is a "Super-Unit" that combines the best of its parents.

| Property | Calculation |
| :--- | :--- |
| **Rarity** | `Max(Parent_A, Parent_B)` |
| **Life Expectancy**| `Average(Parent_A, Parent_B) + 10 Years` |
| **Heat Resistance**| `Average(Parent_A, Parent_B) + 0.10` (Flat bonus) |
| **Core Stats** | 50% chance to take either Parent A or Parent B's value (per stat). |
| **Traits** | 50% chance to inherit **each** unique trait from Parent A and Parent B. |
| **Visuals** | A mix of parent palettes/styles. |

*Note: Traits that were previously gender-locked (like IronLungs or WaterWitch) can now be "crossed over" via the Heir.*

---

## 3. Strategic Considerations

1.  **The Wait:** If you put two 20-year-olds in the Hut, that Hut is occupied for 60+ in-game years. If you put two 80-year-olds, the next cycle can start much sooner, but you lose their high **Wisdom** bonuses.
2.  **Stat Min-Maxing:** By repeatedly breeding heirs with high-stat recruits from the Public Sauna, you can eventually create Ukkos that live for 150 years and have 90% Heat Resistance.
3.  **Trait Stacking:** The goal of the mid-game is to create a "Perfect Heir" with 4-5 positive traits (e.g., `SteamHealer` + `IronLungs` + `SisuSpirit`).

---

# Technical Implementation Plan

### 1. New State in `useGameStore.ts`
We need a way to track who is in the Hut and the inheritance logic.

```typescript
// Inside Sauna interface (or a new HeritageHut interface)
parents: string[]; // IDs of the Ukkos locked inside
```

### 2. Update `tickEngine.ts`
Ukkos inside the Heritage Hut still age and die, but they **do not** generate Löyly.

```typescript
// In the ukko loop:
if (u.locationId === 'heritage-hut') {
    u.ageInTicks += 1;
    // Check for natural death only
    // If dead, remove from hut slot
}
```

### 3. The Heir Generator
A function that takes two Ukko objects and returns a new one using your inheritance math.

```typescript
export const generateHeir = (p1: Ukko, p2: Ukko): Ukko => {
    // 1. Highest Rarity
    // 2. Average Life + 10
    // 3. Roll for each trait
    // 4. Return new Ukko at age 0
}
```