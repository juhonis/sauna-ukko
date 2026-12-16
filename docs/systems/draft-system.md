# Draft System Documentation

## Overview
The Public Sauna starts with three Volunteer candidates and three free Volunteer refreshes. Recruiting a candidate costs no Sisu and removes only that candidate from the board.

**Refreshes are manual.** Select a draft tier to replace all remaining candidates with three new ones. The board stays empty after you recruit the last candidate until you choose a tier. Waiting never refreshes the board or restores free rolls.

**Tentative idea.** [Public Sauna upgrades](prestige-sisu.md#public-sauna-upgrades) could let players unlock bonuses with Sisu and toggle them before each roll. These controls are unavailable in the current game.

---

## Draft Tiers

| Tier | Base refresh cost | Common | Rare | Epic | Legendary | Notes |
|------|------|--------|------|------|-----------|-------|
| **Volunteer** | Free (3 rolls) then **20 Sisu** | 85% | 14% | 1% | 0% | Basic starter tier |
| **Hero** | **100 Sisu** | 20% | 60% | 15% | 5% | Mid-tier recruitment |
| **Legend** | **500 Sisu** | 0% | 40% | 45% | 15% | High-quality drafts |
| **Grandmaster** | **1000 Sisu** | 0% | 10% | 60% | 30% | Best odds for legendaries |

---

## Prestige System

Public Sauna prestige increases maximum HP and heat resistance for new recruits across all four draft tiers. It leaves existing workers and candidates already on the draft board unchanged.

### Prestige Mechanics

| Property | Value |
|----------|-------|
| **Cost** | 50,000 Sisu + 100,000 per level |
| **Cost Scaling** | Linear (50K → 150K → 250K → 350K → ...) |
| **Stat Bonus** | +25% of base maximum HP and base heat resistance per prestige level |
| **Tier Names** | Roman numerals (I, II, III, IV, etc.) |
| **Rarity Chances** | Unchanged |
| **Traits** | Same pool, same number of draws per rarity |

### Tier Progression

| Prestige Level | Volunteer | Hero | Legend | Grandmaster |
|----------------|-----------|------|--------|-------------|
| **0** (Base) | Volunteer | Hero | Legend | Grandmaster |
| **I** | Volunteer I | Hero I | Legend I | Grandmaster I |
| **II** | Volunteer II | Hero II | Legend II | Grandmaster II |
| **III** | Volunteer III | Hero III | Legend III | Grandmaster III |
| ... | ... | ... | ... | ... |

### HP and Heat Resistance Scaling

Each level adds 25% of the recruit's Prestige 0 values. The bonus does not compound or scale any other stats.

```
prestigeMultiplier = 1 + prestigeLevel × 0.25
maxHP = baseMaxHP × prestigeMultiplier
heatResistance = baseHeatResistance × prestigeMultiplier
```

For a recruit with 100 base HP and 10% base heat resistance, Prestige I raises heat resistance by 2.5 percentage points.

| Prestige | Maximum HP | Heat resistance |
|----------|-----------:|----------------:|
| 0 | 100 | 10% |
| I | 125 | 12.5% |
| II | 150 | 15% |
| III | 175 | 17.5% |

### Cost Scaling

Paid refresh costs double at each prestige level. The first three Volunteer rolls remain free. Buying a prestige level does not replenish them.

| Current prestige | Cost to reach next level | Paid refresh multiplier | Grandmaster refresh |
|------------------|-------------------------:|------------------------:|--------------------:|
| 0 | 50,000 Sisu | ×1 | 1,000 Sisu |
| I | 150,000 Sisu | ×2 | 2,000 Sisu |
| II | 250,000 Sisu | ×4 | 4,000 Sisu |
| III | 350,000 Sisu | ×8 | 8,000 Sisu |
| IV | 450,000 Sisu | ×16 | 16,000 Sisu |
| V | 550,000 Sisu | ×32 | 32,000 Sisu |

---

## Gender System (Sauna-Akka)

Ukkos can be either **male** (Ukko) or **female** (Akka). This is a gender field that affects trait pools. **Note: Females are locked until the first Draft Prestige level.**

### Gender Roll Chance (Prestige I+)

| Gender | Chance |
|--------|--------|
| **Male (Ukko)** | 90% |
| **Female (Akka)** | 10% |

### Trait Pools by Gender

**Male Ukko Traits:**
- HeatLover, SisuSpirit, IronLungs, FastRecover
- Masochist (neutral)
- Fragile, Stubborn

Akkas draw from a [pool of nine traits](#female-akka-trait-weights).

### Implementation

Add `gender: 'male' | 'female'` field to Ukko interface:

```typescript
type UkkoGender = 'male' | 'female';

interface Ukko {
  // ... existing fields
  gender: UkkoGender;
}
```

Trait pools are selected based on gender during generation in `ukkoGenerator.ts`.

---

## Rarity Multipliers

| Rarity | Stat Budget | Sisu Multiplier | Trait Draws |
|--------|-------------|-----------------|-------------|
| **Common** | 100% | 1x | 1 |
| **Rare** | 120% | 2x | 1 |
| **Epic** | 150% | 5x | 2 |
| **Legendary** | 250% | 20x | 3 |

---

## Trait Generation

Rarity determines how many times the game draws from the recruit’s pool. Each draw removes its result and recalculates the total weight for the next draw.

### Male Ukko Trait Weights

The seven traits and one empty result have a combined weight of **109**. The empty result replaces HeavyDrinker at the same weight, preserving the odds of every other trait. It uses one draw without adding a trait or triggering a reroll. It can occur only once per recruit.

Common and Rare males receive 0–1 traits, Epic males 1–2 and Legendary males 2–3. Each percentage below is the chance of drawing that result at least once across all draws for one recruit.

| Result | Type | Weight | Common / Rare | Epic | Legendary |
| --- | --- | ---: | ---: | ---: | ---: |
| HeatLover | Positive | 15 | 13.76% | 27.43% | 40.95% |
| SisuSpirit | Positive | 10 | 9.17% | 18.82% | 29.05% |
| IronLungs | Positive | 12 | 11.01% | 22.34% | 34.03% |
| FastRecover | Positive | 15 | 13.76% | 27.43% | 40.95% |
| Masochist | Neutral | 10 | 9.17% | 18.82% | 29.05% |
| Fragile | Negative | 20 | 18.35% | 35.38% | 50.98% |
| No trait | Empty | 15 | 13.76% | 27.43% | 40.95% |
| Stubborn | Negative | 12 | 11.01% | 22.34% | 34.03% |

See [male trait effects](../entities/ukko.md#a-ukko-male-traits). New drafts exclude [HeavyDrinker](../entities/items.md), which has no active penalty.

### Female Akka Trait Weights

The nine weights total **110**. For a drafted Akka, the chance of drawing a trait first is its weight divided by 110. After each draw, the generator removes the selected trait and recalculates the total for the remaining pool. Epic and Legendary recruits therefore draw distinct traits.

| Trait | Type | Weight | First draw |
|-------|------|-------:|-----------:|
| SteamWhisperer | Positive | 15 | 13.64% |
| StoneTender | Positive | 12 | 10.91% |
| HeatKeeper | Positive | 10 | 9.09% |
| WaterBender | Positive | 15 | 13.64% |
| SocialMist | Positive | 10 | 9.09% |
| FaintGuardian | Positive | 12 | 10.91% |
| RestlessSpirit | Neutral | 10 | 9.09% |
| JealousGhost | Negative | 18 | 16.36% |
| Melancholy | Negative | 8 | 7.27% |

---

## Implementation Notes

### State Management

**Store Fields:**
```typescript
draftPrestigeLevel: number // Current prestige level
gender: 'male' | 'female' // Added to Ukko interface
```

### Cost Calculation

**Prestiged Cost Formula:**
```
paidRefreshCost = baseCost × (2 ^ prestigeLevel)
```

### Files to Modify

1. **constants/game.ts**
   - Add `DRAFT_PRESTIGE_COST = 50000`

2. **types/game.ts**
   - Add `gender: 'male' | 'female'` to Ukko interface
   - Add female traits to `UkkoTrait` type
   - Add `AKKA_TRAIT_DESCRIPTIONS`

3. **store/useGameStore.ts**
   - Add `draftPrestigeLevel: number`
   - Add `upgradeDraftPrestige()` action
   - Pass the current prestige level to the recruit generator in `refreshDraft()`

4. **engine/ukkoGenerator.ts**
   - Add gender roll (90% male, 10% female)
   - Select trait pool based on gender
   - Apply the prestige multiplier only to maximum HP and heat resistance

5. **components/PublicSauna.tsx**
   - Add prestige button (50K Sisu)
   - Display current tier names with Roman numerals
   - Show gender indicator (♂/♀) on ukko cards

---

## UI Mockup

```
┌─────────────────────────────────────────────┐
│  Public Sauna Board                    [?]  │
├─────────────────────────────────────────────┤
│                                       Prestige│
│  Tier: Hero II (Prestige Level 2)           │
│                                              │
│  ┌───────────────────────────────────────┐  │
│  │ [Prestige for 250,000 Sisu]           │  │
│  │ All tiers upgrade to III              │  │
│  │ Stats: +75%                           │  │
│  └───────────────────────────────────────┘  │
│                                              │
│  [Volunteer II] [Hero II] [Legend II] [GM II]
│                                              │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │ ♂ Pekka │ │ ♀ Liisa │ │ ♂ Matti │       │
│  │ Common  │ │ Rare    │ │ Epic    │       │
│  └─────────┘ └─────────┘ └─────────┘       │
└─────────────────────────────────────────────┘
```

---

## Notes

- Prestige has **no hard cap**.
- Roman numerals: I, II, III, IV, V, VI, VII, VIII, IX, X, etc.
- Gender roll is independent of rarity
- Female Ukkos (Akkas) are statistically identical except for trait pools
