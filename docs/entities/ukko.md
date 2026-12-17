# SAUNA-UKKO: Ukko & Akka Entity Documentation

This document defines the stats, traits, life cycles, and death mechanics for the Sauna entities.

---

## 1. The Life Cycle (Time & Aging)
Sauna time is measured in **Ticks**.
* **1 Tick = 1 Month**
* **12 Ticks = 1 Year**

### A. Aging & Natural Death
Every entity has a `lifeExpectancy` in years (typically 70-100 years).
* **The "Safe" Period:** Up to and including 80% of `lifeExpectancy`, the entity cannot die of natural causes.
* **The "Golden Years" (Random Death):** Once an entity passes 80% of their life expectancy, every tick has a random chance to trigger natural death.
  * *Formula:* `Math.random() < (Af - 0.8) * 0.05` where $A_f$ is age factor (`ageInTicks / (lifeExpectancy * 12)`).
* **The Hard Cap:** A worker who survives heat damage dies of old age on the first tick that reaches or exceeds 110% of `lifeExpectancy`.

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
| Rarity | Stat Multiplier | Trait Draws |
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
Drafted workers draw from their respective gender pools. Male recruits can draw [one empty result](../systems/draft-system.md#male-ukko-trait-weights), leaving them with one fewer trait. Female recruits always receive a trait on each draw.

### A. Ukko (Male) Traits
| Trait | Type | Weight | Effect |
| :--- | :--- | :--- | :--- |
| **HeatLover** | Pos | 15 | +20% Heat Resistance. |
| **SisuSpirit** | Pos | 10 | +50% Sisu value upon death. |
| **IronLungs** | Pos | 12 | Immune to heat damage in Smoke Saunas. |
| **FastRecover** | Pos | 15 | +50% Stamina regeneration while cooling off. |
| **Masochist** | Neu | 10 | +20% personal burst and steam Löyly below 50% health. Wisdom and Soul-Bearer transport rewards are unchanged. |
| **Fragile** | Neg | 20 | -50% Max Health. |
| **Stubborn** | Neg | 12 | Cannot be moved out of a hot seat unless fainted. |

### B. Akka (Female) Traits
From Draft Prestige I onward, Akkas draw from six positive, one neutral and two negative traits. See [Akka trait weights and first-draw probabilities](../systems/draft-system.md#female-akka-trait-weights).

**RestlessSpirit** checks at each full minute of unpaused game time (ticks 60, 120, 180, …). All bearers share this schedule. Each living, assigned bearer who is free to move picks a random other sauna with a free cooling slot and starts cooling there. Locked Heritage Hut parents stay put. If no slot is available, the worker waits until the next check.

---

## 7. Sisu Reward System

### A. Death Triggers
1. **Heatstroke (`heat`):** `currentHealth <= 0` while in a Sauna.
2. **Old Age (`age`):** Random roll after 80% life expectancy or hitting 110% cap.

### B. The Sisu Formula

The [death reward formula](../systems/prestige-sisu.md#death-reward-formula) applies rarity, age, cause of death and SisuSpirit to each complete 100 lifetime Löyly. The game rounds the combined reward down to a whole number and awards at least 1 Sisu.

---

## 8. Alcohol & Buffs
[Alcohol and consumables](items.md) are tentative ideas. HeavyDrinker has no active effect and is excluded from new drafts. Workers from older saves can still pass it to heirs.

---

## 9. Tick Engine Logic

```typescript
// Heat damage uses age at the start of the tick.
u.wisdom = u.baseWisdom + Math.floor(u.ageInTicks / 120);
u.drunkenness = Math.max(0, u.drunkenness - 1);

// Advance one month before checking for natural death.
u.ageInTicks += 1;
const ageFactor = u.ageInTicks / (u.lifeExpectancy * 12);
if (u.currentHealth <= 0) {
  triggerDeath(u, 'heat');
} else {
  const deathChance = ageFactor > 0.8 ? (ageFactor - 0.8) * 0.05 : 0;
  if (ageFactor >= 1.1 || Math.random() < deathChance) {
    triggerDeath(u, 'age');
  }
}
```


---

### The Heritage Hut (Legacy Building)
**Cost:** 200,000 Löyly | **Size:** 3×2 Grid

The Heritage Hut allows the player to combine the traits and stats of an Ukko and an Akka.

### A. The Process
1. **Choose parents.** Assign a male Ukko to slot 0 and a female Akka to slot 1. Before breeding, moving either parent out of their slot immediately clears that assignment.
2. **Select Breed Heir.** With both parents assigned and the **Heir Slot** empty, press **Breed Heir** to create one newborn. The button then reads **Heir Created** and the **Locked** badge appears.
3. **Wait for the next cycle.** After breeding, each parent stays in their slot until death, even with Restless Spirit. You can drag the heir out at any time. Only breeding can fill the slot. Both parents must die before you can assign a new pair.

### B. Heir Inheritance Math
The Heir is a "Super-Unit" that combines the best of its parents.

| Property | Calculation |
| :--- | :--- |
| **Rarity** | `Max(Parent_A, Parent_B)` |
| **Life Expectancy**| `Average(Parent_A, Parent_B) + 10 Years` |
| **Heat Resistance**| `Average(Parent_A, Parent_B) + 0.10` (Flat bonus) |
| **Core Stats** | 50% chance to take either Parent A or Parent B's value (per stat). |
| **Traits** | 50% chance to inherit **each** unique trait from Parent A and Parent B. |
| **Visuals** | Skin tone, body type, hairstyle and hair color each have an independent 50/50 chance of coming from either parent, followed by a 5% chance to mutate to a different value. Towel color and accessories are random. |

Baldness counts as a hairstyle. Bald heirs have no hair color. If only one parent has hair, a non-bald heir inherits that parent’s color with the usual 5% mutation chance. If two bald parents produce an heir with hair through a hairstyle mutation, the game picks a random hair color.

Heirs of either gender can inherit traits from both draft pools, such as `IronLungs` and `WaterBender` together. The three-draw limit applies only to recruits.

---

## 3. Strategic Considerations

1.  **The Wait:** Older parents may shorten the wait for the next breeding cycle. Both parents continue to age while in the hut.
2.  **Stat Min-Maxing:** By repeatedly breeding heirs with high-stat recruits from the Public Sauna, you can eventually create Ukkos that live for 150 years and have 90% Heat Resistance.
3.  **Trait Stacking:** The goal of the mid-game is to create a "Perfect Heir" with 4-5 positive traits (e.g., `SteamWhisperer` + `IronLungs` + `SisuSpirit` + `FastRecover`).

---

## Heritage Hut implementation

- The hut stores the assigned workers’ IDs in `heritageHutState.parentMaleId` and `parentFemaleId`. The panel enables **Breed Heir** when both IDs resolve to workers, the heir slot is empty and `heirCreated` is false.
- `breedHeritageHutParents()` calls `generateHeir()`, places the heir in cooling slot 0 and sets `heirCreated` to true. Further requests during that cycle do not create another heir.
- The regular game tick handles aging and natural death. The hut produces no Löyly. After each tick, the hut clears dead or missing parents’ IDs and resets `heirCreated` when both IDs are empty.
- See [Heritage Hut drop rules](../technical/dnd-architecture.md#heritage-hut-drop-rules) for how the game enforces the parent lock.
