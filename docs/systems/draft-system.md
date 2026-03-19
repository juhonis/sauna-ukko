# Draft System Documentation

## Overview
The Public Sauna is where you recruit new Ukkos using **Sisu**. There are 4 draft tiers with different costs and rarity probabilities.

---

## Draft Tiers

| Tier | Cost | Common | Rare | Epic | Legendary | Notes |
|------|------|--------|------|------|-----------|-------|
| **Volunteer** | Free (3 rolls) then **20 Sisu** | 85% | 14% | 1% | 0% | Basic starter tier |
| **Hero** | **100 Sisu** | 20% | 60% | 15% | 5% | Mid-tier recruitment |
| **Legend** | **500 Sisu** | 0% | 40% | 45% | 15% | High-quality drafts |
| **Grandmaster** | **1000 Sisu** | 0% | 10% | 60% | 30% | Best odds for legendaries |

---

## Rarity Multipliers

| Rarity | Stat Budget | Sisu Multiplier | Trait Count |
|--------|-------------|-----------------|-------------|
| **Common** | 100% | 1x | 1 |
| **Rare** | 120% | 2x | 1 |
| **Epic** | 150% | 5x | 2 |
| **Legendary** | 250% | 20x | 3 |

---

## Trait Generation

Ukkos are generated with traits based on their rarity:
- **Common/Rare**: 1 trait
- **Epic**: 2 traits  
- **Legendary**: 3 traits

### Trait Weights

| Trait | Type | Weight | Effect |
|-------|------|--------|--------|
| **HeatLover** | Positive | 15 | +20% Heat Resistance |
| **SisuSpirit** | Positive | 10 | +50% Sisu value upon death |
| **IronLungs** | Positive | 12 | Immune to smoke sauna damage |
| **FastRecover** | Positive | 15 | +50% Stamina regeneration while cooling off |
| **Masochist** | Neutral | 10 | +20% more Löyly when Health < 50% |
| **Fragile** | Negative | 20 | -50% Max Health |
| **HeavyDrinker** | Negative | 15 | Must drink every 12 ticks or -50% Stamina |
| **Stubborn** | Negative | 12 | Cannot be moved from hot seat unless fainted |

---

## Implementation Notes

- Draft costs are defined in `constants/game.ts` as `DRAFT_COSTS`
- Tier probabilities are in `ukkoGenerator.ts` `generateRandomUkko()` function
- Trait weights are in `ukkoGenerator.ts` `TRAIT_WEIGHTS` array
- Free Volunteer rolls are tracked in `freeVolunteerRolls` (starts at 3)
