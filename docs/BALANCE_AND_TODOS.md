# SAUNA-UKKO: Balance Values & Development TODOs

> **Last Updated:** March 15, 2026
> **Purpose:** Track all balance values, TODOs, and known discrepancies between design docs and implementation

---

## 1. Recently Fixed Issues ✅

### 1.1 Auto-Bucket Cost (Fixed)
- **Issue:** Docs said 50 Löyly, code had 5
- **Fix:** Updated `saunaUpgrades.ts` line 51
- **Current Value:** 50 Löyly

### 1.2 Aging Death Chance (Fixed)
- **Issue:** Docs said 0.05 chance, code had 0.005 (10x lower)
- **Fix:** Updated `tickEngine.ts` line 125
- **Current Value:** 0.05 per tick when age > 80%

### 1.3 Draft Probabilities (Fixed)
- **Issue:** Hero tier probabilities didn't match docs
- **Fix:** Updated `ukkoGenerator.ts`
- **Current Distribution:**
  - **Volunteer (Free):** 85% Common, 14% Rare, 1% Epic, 0% Legendary
  - **Village Hero (5 Sisu):** 20% Common, 60% Rare, 15% Epic, 5% Legendary
  - **Sisu Legend (50 Sisu):** 0% Common, 20% Rare, 50% Epic, 30% Legendary

### 1.4 Traits System (Fixed)
- **Issue:** Ukkos generated with empty traits array
- **Fix:** Implemented trait generation with weights in `ukkoGenerator.ts`
- **Current:** Ukkos get 1-3 traits based on rarity

---

## 2. Balance Values

### 2.1 Sauna Upgrades

| Upgrade | Base Cost | Cost Multiplier | Max Level | Level Req |
|---------|-----------|-----------------|-----------|-----------|
| Auto-Bucket | 50 Löyly | 1.0 (fixed) | 1 | Level 1 |
| Bench Expansion | 500 Löyly | 2.5 | Blueprint defined | - |
| Porch (Cooling Slot) | 800 Löyly | 3.0 | Blueprint defined | Level 2 |
| Stone Quality | 300 Löyly | 1.8 | Blueprint defined | - |
| Insulation | 1,000 Löyly | 4.0 | Blueprint defined | Level 3 |

### 2.2 Sauna XP Thresholds

| Level | XP Needed | Starter Electric Max Temp |
|-------|-----------|---------------------------|
| 1 | 0 | 40°C |
| 2 | 500 | 45°C |
| 3 | 2,500 | 50°C |
| 4 | 10,000 | 55°C |
| 5 | 50,000 | 60°C |

### 2.3 Rarity Multipliers

| Rarity | Stat Budget | Sisu Multiplier |
|--------|-------------|-----------------|
| Common | 100% | 1x |
| Rare | 120% | 2x |
| Epic | 150% | 5x |
| Legendary | 250% | 20x |

### 2.4 Trait Weights (Generation Probability)

| Trait | Weight | Effect |
|-------|--------|--------|
| **Positive Traits** |||
| HeatLover | 15 | +20% Heat Resistance |
| SisuSpirit | 10 | +50% Sisu value upon death |
| IronLungs | 12 | Immune to smoke sauna damage |
| FastRecover | 15 | +50% Stamina regeneration |
| **Neutral** |||
| Masochist | 10 | 20% more Löyly when Health < 50% |
| **Negative Traits** |||
| Fragile | 20 | -25% Max Health |
| HeavyDrinker | 15 | Must drink every 12 ticks or -50% Stamina |
| Stubborn | 12 | Cannot be moved unless fainted |

### 2.5 Sisu Formula

```
Sisu = Floor(Total_Loyly_Generated / 100) × Rarity_Multiplier × Age_Multiplier × Death_Cause_Multiplier
```

**Age Multiplier:**
- < 50% life: 0.5x
- 50-80% life: 1.0x
- 80-100% life: 1.5x
- > 100% life: 2.0x

**Death Cause Multiplier:**
- Heatstroke: 1.5x
- Old Age: 1.0x

**Minimum:** 1 Sisu per death

### 2.6 Heat & Damage

- **Damage Threshold:** > 70°C
- **Base Tick Damage:** `(CurrentHeat × 0.02) × (1 - Ukko_HeatResist)`
- **Fainted Multiplier:** 2x damage
- **Over-age Multiplier:** 2x damage (stacks to 4x with fainted)
- **Stamina Drain:** -1 per tick in sauna
- **Stamina Recovery:** Based on sauna/cooling zone stats

### 2.7 Löyly Generation

**Water Throw Burst:**
```
Burst = Base_Burst × (Current_Temp / 50) × Social_Multiplier × Total_Wisdom_Power

Social Multiplier:
- Avg Social < 3: 0.8x
- Avg Social 3-7: 1.0x
- Avg Social > 7: 1.2x
```

**Steam Ticks:**
- Duration: 3 ticks after water throw
- Per Tick: `Loyly_Decay × Heat_Multiplier × Social_Multiplier × Total_Wisdom_Power`

### 2.8 Wisdom Calculation

```
Wisdom = Base_Wisdom + Floor(Age_In_Ticks / 120)  // +1 per 10 years
Löyly Bonus per Wisdom Point: +3%
```

---

## 3. TODOs

### 3.1 High Priority

- [ ] **Items System** - Implement Beer, Vodka, Sausage consumables
  - Beer: +3 Social, +15 Drunkenness
  - Vodka: +20% Heat Resistance, +40 Drunkenness
  - Crash handling when drunkenness > alcoholTolerance
  
- [ ] **Archetype Stat Application** - Verify archetype multipliers are properly applied in `ukkoGenerator.ts`
  - ATHLETE: High Stamina, Low Social
  - OLD_TIMER: High Heat Res, High Wisdom
  - etc.

- [ ] **Smoke Sauna Logic** - Implement "Choke" damage for Smoke Sauna type
  - IronLungs trait should prevent this damage

- [ ] **Cooling Zones** - Implement Lake and Avanto (Ice Hole)
  - Current: Only basic shower exists
  - Lake: 3 slots, 25/s stamina, 2/s health
  - Avanto: 2 slots, 60/s stamina, -1/s health (risk/reward)

### 3.2 Medium Priority

- [ ] **Trait Effects** - Implement trait modifiers in game logic
  - HeatLover: +20% heat resistance
  - FastRecover: +50% stamina regen
  - Fragile: -25% max health
  - HeavyDrinker: Mandatory drinking requirement
  - Stubborn: Movement restrictions

- [ ] **Auto-Drink/Auto-Cooldown** - Implement automation toggles
  - Currently exists in Ukko type but no logic

- [ ] **Sisu Upgrades** - Implement permanent meta-progression
  - Thicker Ladles: +Base Burst
  - Sisu Spirit: +Life Expectancy
  - Iron Heart: Reduce fainted vulnerability
  - Gene Editing: +Base Stats

- [ ] **UI/UX** - Implement drag-and-drop system
  - From Yard to Sauna slots
  - Between hot/cooling slots

### 3.3 Low Priority

- [ ] **Zone Types** - Implement Lake-side and Snow-field zones
  - Different bonuses to cooling/recovery

- [ ] **Barrel Sauna Type** - Special 1-person sauna with massive buffs

- [ ] **Achievements/Stats** - Track total Ukkos, total Sisu earned, etc.

- [ ] **Save/Load System** - Persist game state

---

## 4. Known Discrepancies

### 4.1 Sauna Blueprints vs Docs

**Starter Electric:**
- Docs: Slots 1, Cooling Slots 0
- Code: Slots 2, Cooling Slots 0
- **Status:** Needs review - which is correct?

**Wood-Burning:**
- Docs mention "Firewood" management
- **Status:** Not implemented

**Smoke Sauna:**
- Docs: "Choke" damage to Ukkos
- **Status:** Not implemented

### 4.2 Draft System

- Docs mention 10-minute auto-refresh for Volunteer tier
- **Status:** Only manual refresh with Sisu is implemented

### 4.3 Cooling Zones

| Zone | Docs Slots | Code Slots | Status |
|------|------------|------------|--------|
| Porch Step | 1 | ? | Not separate entity |
| Cold Shower | 1 | 2 | Implemented as basic zone |
| The Lake | 3 | - | Not implemented |
| Avanto | 2 | - | Not implemented |

---

## 5. Notes for Balancing

### 5.1 Early Game Pacing

Starter Electric sauna costs:
- Auto-Bucket: 50 Löyly (affordable early)
- First Bench: 500 Löyly (requires ~100 water throws)
- This may be too grindy - monitor player feedback

### 5.2 Sisu Economy

- Early Ukkos die with ~10-50 Sisu
- Premium draft costs 5 Sisu (1-5 early deaths)
- Legendary draft costs 50 Sisu (requires saving)
- This progression feels reasonable

### 5.3 Heat Curve

At 40°C starter max:
- Damage: (40 × 0.02) = 0.8 per tick
- With 0.1 heat resist: 0.72 per tick
- ~139 ticks (11.6 years) to die from full health
- This may be too safe for "incremental" feel

---

## 6. Testing Checklist

- [ ] Verify rarity probabilities match expected distribution over 1000 rolls
- [ ] Verify trait generation gives 1-3 traits based on rarity
- [ ] Verify auto-bucket triggers correctly when purchased
- [ ] Verify aging death triggers at correct thresholds
- [ ] Verify Sisu calculation matches formula
- [ ] Verify heat damage scales correctly with temperature
- [ ] Verify stamina drain/recovery works as documented

---

## 7. Change Log

| Date | Change | File |
|------|--------|------|
| 2026-03-15 | Fixed auto-bucket cost 5→50 | saunaUpgrades.ts |
| 2026-03-15 | Fixed aging death chance 0.005→0.05 | tickEngine.ts |
| 2026-03-15 | Fixed Hero tier probabilities | ukkoGenerator.ts |
| 2026-03-15 | Implemented trait system | ukkoGenerator.ts, game.ts |

---

**Document Owner:** Development Team
**Review Schedule:** After each major balance pass
