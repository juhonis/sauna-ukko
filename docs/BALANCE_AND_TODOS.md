# SAUNA-UKKO: Balance Values & Development TODOs

> **Last Updated:** March 19, 2026
> **Purpose:** Track all balance values, TODOs, and known discrepancies between design docs and implementation

---

## 1. Recently Fixed/Implemented ✅

### 1.1 Ukko Trait Effects
The table below tracks the eight male traits.

| Trait | Type | Effect | Status |
|-------|------|--------|--------|
| **HeatLover** | Positive | +20% Heat Resistance (+20°C threshold) | ✅ Done |
| **SisuSpirit** | Positive | +50% Sisu value upon death | ✅ Done |
| **IronLungs** | Positive | Immune to smoke sauna damage | ⏸️ Not yet (Smoke sauna not implemented) |
| **FastRecover** | Positive | +50% Stamina regen while cooling off | ✅ Done |
| **Masochist** | Neutral | +20% Löyly when Health < 50% | ✅ Done |
| **Fragile** | Negative | -50% Max Health | ✅ Done |
| **HeavyDrinker** | Negative | Must drink every 12 ticks or -50% Stamina | ⏸️ Not yet (Items not implemented) |
| **Stubborn** | Negative | Cannot be moved unless fainted | ✅ Done |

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

| Rarity | Stat Budget | Sisu Multiplier | Traits |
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
| IronLungs | 12 | Immune to smoke sauna damage |
| FastRecover | 15 | +50% Stamina regen while cooling off |
| **Neutral** |||
| Masochist | 10 | +20% Löyly when Health < 50% |
| **Negative** |||
| Fragile | 20 | -50% Max Health |
| HeavyDrinker | 15 | Must drink every 12 ticks or -50% Stamina |
| Stubborn | 12 | Cannot be moved unless fainted |

### 2.6 Sisu Formula

```
Sisu = Floor(Total_Loyly_Generated / 100) × Rarity_Multiplier × Age_Multiplier × Death_Cause_Multiplier × Trait_Multiplier
```

**Age Multiplier:**
- **≤ 40 years:** 1.0x
- **> 40 years:** `1.0 + ((Age - 40) × 0.02)`

**Death Cause Multiplier:**
- Heatstroke: 1.5x
- Old Age: 1.0x

**Trait Multiplier:**
- SisuSpirit: ×1.5

**Minimum:** 1 Sisu per death

### 2.7 Heat & Damage

**Damage Threshold:**
- Base: 70°C
- +10°C per 10% heatResist
- HeatLover trait: +20°C

**Damage Formula:**
```
damage = (CurrentHeat × 0.02) × (1 - Total_HeatResist)
```

**Multipliers:**
- Fainted: 2x
- Over-age (>100% life): 2x
- Both: 4x (stacks)

### 2.8 Löyly Generation

**Water Throw Burst:**
```
Burst = Base_Burst × (Current_Temp / 50) × Social_Multiplier × Total_Wisdom_Power

Social Multiplier:
- Avg Social < 3: 0.8x
- Avg Social 3-7: 1.0x
- Avg Social > 7: 1.2x
```

**Steam Ticks:**
- Duration in seconds: `1.5 + 0.5 × insulationLevel` (6.5 seconds at level 10)
- A new throw pays out [residual steam](entities/saunas.md#log-insulation-and-residual-steam) before resetting the timer.
- Per second (prorated for a partial tick): `Loyly_Decay × Heat_Multiplier × Social_Multiplier × Total_Wisdom_Power`

**Wisdom & Trait Modifiers:**
- Base: `1 + (wisdom × 0.03)` per Ukko
- Masochist: When Health < 50%, +6.67 wisdom (+20% bonus)

---

## 3. TODOs

### 3.1 Not Yet Implemented

- [ ] **Items System** - Beer, Vodka, Sausage consumables
  - Beer: +3 Social, +15 Drunkenness
  - Vodka: +20% Heat Resistance, +40 Drunkenness
  - Crash handling when drunkenness > alcoholTolerance
  
- [ ] **Smoke Sauna Logic** - Implement "Choke" damage for Smoke Sauna type
  - IronLungs trait should prevent this damage
  
- [ ] **Cooling Zones** - Implement Lake and Avanto (Ice Hole)
  - Current: Only basic shower exists
  - Lake: 3 slots, 25/s stamina, 2/s health
  - Avanto: 2 slots, 60/s stamina, -1/s health (risk/reward)

- [ ] **HeavyDrinker Trait** - Must drink every 12 ticks
  - Requires Items system to be implemented first
  
- [ ] **Auto-Drink Toggle** - Consumes alcohol automatically
  - Exists in Ukko type but no logic
  
- [ ] **Sisu Upgrades** - Permanent meta-progression
  - Thicker Ladles: +Base Burst
  - Sisu Spirit: +Life Expectancy
  - Iron Heart: Reduce fainted vulnerability
  - Gene Editing: +Base Stats

- [ ] **Zone Types** - Lake-side and Snow-field zones
  - Different bonuses to cooling/recovery

- [ ] **Achievements/Stats** - Track total Ukkos, total Sisu earned

- [x] **Sauna-akka** - Draft Prestige I unlocks Akkas with nine distinct traits.
  - Breeding: maybe option in public sauna or something
  - New Ukkos/Akkas
    - Higher life-expectancy, possibility to mix traits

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

**Manual Movement (App.tsx lines 156-161):**
- Blocks drag from hot seat unless already in that slot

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
