# SAUNA-UKKO: Balance Values & Development TODOs

> **Last Updated:** March 19, 2026
> **Purpose:** Track all balance values, TODOs, and known discrepancies between design docs and implementation

---

## 1. Recently Fixed/Implemented ✅

### 1.1 Ukko Trait Effects
The table below tracks the seven active male draft traits.

| Trait | Type | Effect | Status |
|-------|------|--------|--------|
| **HeatLover** | Positive | +20% Heat Resistance (+20°C threshold) | ✅ Done |
| **SisuSpirit** | Positive | +50% Sisu value upon death | ✅ Done |
| **IronLungs** | Positive | Immune to heat damage in Smoke Saunas | ✅ Done |
| **FastRecover** | Positive | +50% Stamina regen while cooling off | ✅ Done |
| **Masochist** | Neutral | +20% Löyly when Health < 50% | ✅ Done |
| **Fragile** | Negative | -50% Max Health | ✅ Done |
| **Stubborn** | Negative | Cannot leave a hot seat unless fainted | ✅ Done |

### 1.2 Auto-Rest Upgrade (Implemented)
- **Base cost:** 200 Löyly per sauna. Requires at least one cooling slot.
- **Threshold:** 1–100 stamina points, default 10. The sauna card displays the threshold.
- **Effect:** Moves eligible Ukkos to cooling at or below the threshold and back to heat at full stamina when slots are available.
- **Logic:** In tickEngine.ts, respects Stubborn trait

### 1.3 Löyly Per Second Counter (Implemented)
- **Window:** 10 seconds (120 ticks)
- **Location:** HUD next to total Löyly
- **Formula:** Rolling average of last 120 ticks

---

## 2. Current Balance Values

### 2.1 Sauna Upgrades

Base costs are in Löyly before [Henki tier multipliers](entities/saunas.md#cost-calculation-formula).

| Upgrade | Base Cost | Cost Multiplier | Max Level | Level Req | Notes |
|---------|-----------|-----------------|-----------|-----------|-------|
| Auto-Löyly | 100 Löyly | 1.0 (fixed) | 1 | Level 1 | Auto-throws water when ready |
| **Auto-Rest** | **200 Löyly** | **1.0 (fixed)** | **1** | **Level 1** | **Auto-moves ukkos between hot/cooling** |
| Bench Expansion | 500 Löyly | 2.5 | Blueprint defined | - | +1 Hot slot |
| Cooling Porch | 300 Löyly | 3.0 | Blueprint defined | Level 2 | +1 Cooling slot |
| Stone Quality | 300 Löyly | 1.8 | Blueprint defined | - | +Löyly decay per tick |
| Insulation | 1,000 Löyly | 2.2 | Blueprint defined | Level 3 | +0.5 seconds of steam per level |

### 2.2 Sauna XP Thresholds

| Level | XP Needed | Starter Electric Max Temp | Starter Löyly Base |
|-------|-----------|---------------------------|-------------------|
| 1 | 0 | 60°C | 3 |
| 2 | 500 | 65°C | 5 |
| 3 | 2,500 | 70°C | 7 |
| 4 | 10,000 | 75°C | 9 |
| 5 | 50,000 | 80°C | 11 |

### 2.3 Draft System (4 Tiers)

| Tier | Cost | Common | Rare | Epic | Legendary |
|------|------|--------|------|------|-----------|
| **Volunteer** | Free (3) then 20 Sisu | 85% | 14% | 1% | 0% |
| **Hero** | 100 Sisu | 20% | 60% | 15% | 5% |
| **Legend** | 500 Sisu | 0% | 40% | 45% | 15% |
| **Grandmaster** | 1,000 Sisu | 0% | 10% | 60% | 30% |

**Note:** Costs are in `constants/game.ts` as `DRAFT_COSTS`

### 2.4 Rarity Multipliers

| Rarity | Stat Budget | Sisu Multiplier | Trait Draws |
|--------|-------------|-----------------|--------|
| Common | 100% | 1x | 1 |
| Rare | 120% | 2x | 1 |
| Epic | 150% | 5x | 2 |
| Legendary | 250% | 20x | 3 |

### 2.5 Trait Weights

The table below covers male recruits. See [Akka trait weights](systems/draft-system.md#female-akka-trait-weights) for female recruits.

| Trait | Weight | Effect |
|-------|--------|--------|
| **Positive** |||
| HeatLover | 15 | +20% Heat Resistance |
| SisuSpirit | 10 | +50% Sisu value upon death |
| IronLungs | 12 | Immune to heat damage in Smoke Saunas |
| FastRecover | 15 | +50% Stamina regen while cooling off |
| **Neutral** |||
| Masochist | 10 | +20% Löyly when Health < 50% |
| **Empty draw** |||
| No trait | 15 | Empty draw, at most once per male recruit |
| **Negative** |||
| Fragile | 20 | -50% Max Health |
| Stubborn | 12 | Cannot leave a hot seat unless fainted |

### 2.6 Sisu Formula

The [death reward formula](systems/prestige-sisu.md#death-reward-formula) applies rarity, age, cause of death and SisuSpirit to each complete 100 lifetime Löyly. The game rounds the combined reward down to a whole number and awards at least 1 Sisu.

### 2.7 Heat & Damage

**Damage Threshold:**
- Base: 70°C
- +10°C per 10% heatResist
- HeatLover trait: +20°C

**Damage Formula:**
```
damage = (CurrentHeat × 0.02) × max(0, 1 - Total_HeatResist)
```

**Multipliers:**
- Fainted: 2x
- Over-age (>100% life): 2x
- Both: 4x (stacks)

### 2.8 Löyly Generation

[Sauna production](entities/saunas.md#löyly-generation-formula) sums individual contributions before Maine applies. Each active worker contributes according to Wisdom, temperature, the sauna’s Social multiplier and any JealousGhost penalty.

- **Wisdom** gives each worker a multiplier of `1 + wisdom × 0.03`.
- **Masochist** multiplies the bearer’s burst and steam production by 1.20 below half health, after Wisdom and other trait bonuses.
- **Social** multiplies production by 0.8 below an effective average of 3, by 1.2 above 7 and by 1 otherwise.
- **SteamWhisperer** increases the bearer’s burst and steam by 10%.
- **StoneTender** increases the bearer’s steam by 15%. Both traits together grant +26.5% steam and +10% burst.
- **Log Insulation** gives `1.5 + 0.5 × insulationLevel` seconds of steam per throw. Partial ticks pay proportionally. A new throw pays any remaining steam with the same trait bonuses.

---

## 3. TODOs

### 3.1 Not Yet Implemented

- **[Consumables and alcohol](entities/items.md) (tentative)** — The Item Shop, drinking effects and Auto-Drink are unavailable. HeavyDrinker is inactive and excluded from new drafts.

- **Standalone cooling locations (tentative)** — Porch Step, Cold Shower, The Lake and Avanto are [early ideas](systems/cool-off.md#tentative-future-ideas) with no commitment to implement them. The Cold Shower entry in the store is unused. Players can use sauna cooling slots and the Spa bench today.

- **Sisu upgrades (tentative)** — [Public Sauna upgrades](systems/prestige-sisu.md#public-sauna-upgrades) could let players toggle Saunahattu, Saunasukat and Saunakalja before each roll. The [earlier Sisu Tree ideas](systems/prestige-sisu.md#earlier-sisu-tree-ideas) remain available for reference. Neither system is implemented.

- [ ] **Zone Types** - Lake-side and Snow-field zones
  - Different bonuses to cooling/recovery

- [ ] **Achievements/Stats** - Track total Ukkos, total Sisu earned

- [x] **Sauna-akka** - Draft Prestige I unlocks Akkas with nine distinct traits.
- [x] **Heritage Hut** - Assign both parents and select **Breed Heir** to create one heir per breeding cycle.

- [ ] **Sauna hattu** - Some kind of item, once added, cannot be removed
  - Some buffs idk

- [x] **Burn saunas** - Unlock ability, maybe also rng chance
  - Kills all the ukkos inside

- [ ] **Prestige Public Sauna** 
  - all rolls upgrade to higher tier
  - possible unlock Akkas 
---

## 4. Implementation Notes

### 4.1 Key Files

| System | File |
|--------|------|
| Draft Costs | `constants/game.ts` - `DRAFT_COSTS` |
| Trait Descriptions | `types/game.ts` - `TRAIT_DESCRIPTIONS` |
| Trait Logic | `engine/tickEngine.ts`, `engine/calculations.ts`, `engine/ukkoGenerator.ts` |
| Sauna Blueprints | `types/saunaBlueprints.ts` - `SAUNA_BLUEPRINTS` |
| Löyly Calculation | `engine/calculations.ts` - `calculateLoylyDistribution()` |
| Sisu Calculation | `engine/calculations.ts` - `calculateSisuReward()` |
| Auto-Rest | `engine/tickEngine.ts` - Lines 64-108 |
| Löyly/Sec | `store/useGameStore.ts` - `tick()` function |

### 4.2 Heat Damage Threshold Logic

Implemented in `tickEngine.ts` lines 154-155:
```typescript
const heatResistTotal = u.heatResist + (u.traits.includes('HeatLover') ? 0.2 : 0);
const damageThreshold = 70 + (heatResistTotal * 100);
```

### 4.3 Stubborn Trait Logic

**Manual movement**
- The drag handler and store share [the same movement rules](technical/dnd-architecture.md#4-interaction-rules--constraints) in `engine/manualMovement.ts`.

**Auto-Rest (tickEngine.ts lines 83-86):**
- Finds ukkos with `!(traits.includes('Stubborn') && status !== 'fainted')`
- Fainted Stubborn ukkos CAN be moved by Auto-Rest

---

## 5. Change Log

| Date | Change | File |
|------|--------|------|
| 2026-03-19 | Implemented Stubborn trait | tickEngine.ts, App.tsx, game.ts |
| 2026-03-19 | Implemented Fragile trait | ukkoGenerator.ts |
| 2026-03-19 | Added Löyly per second counter | useGameStore.ts, HUD.tsx |
| 2026-03-19 | All traits implemented | Multiple files |
| 2026-03-17 | Fixed sauna leveling temp scaling bug | tickEngine.ts |
| 2026-03-17 | Added Auto-Rest upgrade | saunaUpgrades.ts, tickEngine.ts, SaunaCard.tsx |
| 2026-03-17 | Implemented 4-tier draft system | ukkoGenerator.ts, PublicSauna.tsx, useGameStore.ts |
| 2026-03-17 | Centralized löyly calculation | calculations.ts, tickEngine.ts, useGameStore.ts |
| 2026-03-17 | Updated Sisu formula to linear age multiplier | calculations.ts |
| 2026-03-17 | Implemented drag-and-drop system | App.tsx, SaunaCard.tsx, Yard.tsx |
| 2026-03-15 | Fixed auto-bucket cost 5→50 | saunaUpgrades.ts |
| 2026-03-15 | Fixed aging death chance 0.005→0.05 | tickEngine.ts |
| 2026-03-15 | Fixed Hero tier probabilities | ukkoGenerator.ts |
| 2026-03-15 | Implemented trait system | ukkoGenerator.ts, game.ts |

---

**Document Owner:** Development Team
**Review Schedule:** After each major balance pass
