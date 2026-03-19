# SAUNA-UKKO: Ukko Entity Documentation

This document defines the stats, traits, life cycles, and death mechanics for the Sauna-Ukko entities.

---

## 1. The Life Cycle (Time & Aging)
Sauna-Ukko time is measured in **Ticks**.
* **1 Tick = 1 Month**
* **12 Ticks = 1 Year**

### A. Aging & Natural Death
Every Ukko has a `lifeExpectancy` in years (e.g., 80 years).
* **The "Safe" Period:** Before 80% of `lifeExpectancy`, the Ukko cannot die of natural causes.
* **The "Golden Years" (Random Death):** Once an Ukko passes 80% of their life expectancy, every tick has a random chance to trigger natural death.
  * *Formula:* `Math.random() < (Af - 0.8) * 0.05` where $A_f$ is age factor.
* **The Hard Cap:** At 110% of `lifeExpectancy`, the Ukko dies instantly of old age.

---

## 2. Rarity System
Rarity determines the "Stat Budget" (how high stats can roll) and the base Sisu multiplier.

| Rarity | Stat Budget | Sisu Multiplier | Weight |
| :--- | :--- | :--- | :--- |
| **Common** | 100% | 1x | 80% |
| **Rare** | 120% | 2x | 15% |
| **Epic** | 150% | 5x | 4% |
| **Legendary** | 250% | 20x | 1% |

---

## 3. Core & Social Stats

| Stat | Function | Scale |
| :--- | :--- | :--- |
| **Max Health** | Total HP. Reduced by Heat. | 50 - 200 |
| **Heat Resist** | % of heat damage ignored. | 0.0 - 0.8 |
| **Stamina** | Energy to stay in heat. | 100 - 500 |
| **Alcohol Tol.** | Drunkenness capacity before fainting. | 0 - 100 |
| **Social** | Synergetic multiplier (1-3: Anti, 4-6: Neu, 7+: Soc) | 1 - 10 |
| **Wisdom** | Efficiency bonus. Increases with age. | 0 - 20 |

### A. The Social Synergy System
The **Sauna Atmosphere** is determined by the average Social stat of all Ukkos in a specific sauna.
* **Avg Social < 3:** 0.8x Löyly Multiplier (Awkward silence).
* **Avg Social 3–7:** 1.0x Löyly Multiplier (Normal).
* **Avg Social > 7:** 1.2x Löyly Multiplier (Jovial atmosphere).

### B. The Wisdom System
Older Ukkos are more efficient at gathering Löyly.
* **Wisdom Calculation:** `BaseWisdom + (AgeYears / 10)`
* **Effect:** Each point of Wisdom adds a **+3% bonus** to that Ukko's individual Löyly generation.

---

## 4. Archetypes (Starting "Classes")

* **The Athlete:** High Stamina and Max Health. Low Social.
* **The Old-Timer:** High Heat Resistance. Low Life Expectancy. High Base Wisdom.
* **The Tourist:** Low Heat Resistance and Stamina. High Sisu Multiplier.
* **The Heavy Drinker:** Low Stamina. Massive Alcohol Tolerance.
* **The Hermit:** High Heat Resistance. Social stat fixed at 1. High Wisdom.
* **The Party Animal:** High Social (8-10). High Alcohol Tolerance. Low Wisdom.

---

## 5. Traits (Passive Modifiers)
Every Ukko is born with **1-3 Traits**.

| Trait | Type | Effect |
| :--- | :--- | :--- |
| **HeatLover** | Pos | +20% Heat Resistance. |
| **SisuSpirit** | Pos | +50% Sisu value upon death. |
| **IronLungs** | Pos | Does not take damage from Smoke Saunas. |
| **FastRecover** | Pos | +50% Stamina regeneration while cooling off. |
| **Masochist** | Neu | 20% More Löyly generated when Health < 50%. |
| **Fragile** | Neg | -50% Max Health. |
| **HeavyDrinker** | Neg | Must have Alcohol every 12 ticks or -50% Stamina. |
| **Stubborn** | Neg | Cannot be moved out of a hot seat unless fainted. |

---

## 6. Sisu Reward System

### A. Death Triggers

1. **Heatstroke (`heat`):** `currentHealth <= 0` while in a Sauna.
2. **Old Age (`age`):** Random roll after 80% life or hitting 110% cap.

### B. The Sisu Formula
$$
\text{Total Sisu} = \text{Floor}(\frac{\text{Total Loyly Generated}}{100}) \times \text{RarityMult} \times M_{age} \times M_{heat}
$$

**Age Multiplier ($M_{age}$):**
The age multiplier is now based on actual years lived, not life expectancy percentage.

| Age at Death | Multiplier | Calculation |
| :--- | :--- | :--- |
| **≤ 40 years** | 1.0x | Base value |
| **> 40 years** | 1.0 + ((Age - 40) × 0.02) | Linear increase per year |

**Examples:**
- Age 40: 1.0 + ((40 - 40) × 0.02) = **1.0x**
- Age 50: 1.0 + ((50 - 40) × 0.02) = **1.2x**
- Age 70: 1.0 + ((70 - 40) × 0.02) = **1.6x**
- Age 100: 1.0 + ((100 - 40) × 0.02) = **2.2x**

**Cause of Death Multiplier ($M_{heat}$):**
* **Died of Heatstroke:** 1.5x (Glorious Sacrifice)
* **Died of Old Age:** 1.0x

---

## 7. Alcohol & Buffs
Ukkos have a `currentDrunkenness` (0-100) that decays by **-1 per tick**.

* **Beer:** +3 Social stat, +15 Drunkenness.
* **Vodka:** +20% Heat Resistance, +40 Drunkenness.
* **Crash:** If `currentDrunkenness > alcoholTolerance`, the Ukko faints until Drunkenness hits 0.

---

## 8. Tick Engine Logic

```typescript
// Per Tick logic for each Ukko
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
