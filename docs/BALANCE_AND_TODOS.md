# Sauna-Ukko balance and development notes

## 1. Implemented features

- **Draft Prestige** costs `50,000 + 100,000 × current level` Sisu. Each level adds 25% of the original maximum HP and heat resistance to future recruits. From level I, each new candidate has a 10% chance to be an Akka. Prestige leaves the current board and rarity probabilities unchanged.
- **Heritage Hut** lets two parents produce one heir per breeding cycle. Each unique parental trait has a 50% chance of passing to the heir. See [parent and heir slots](technical/dnd-architecture.md#heritage-hut-drop-rules).
- **Auto-Rest** requires a cooling seat. It moves eligible workers to cooling at or below the selected stamina threshold (1–100 points, default 10). Stubborn workers must faint first. Workers return at full stamina when a hot seat is available.
- **Burn Sauna** costs 10,000 Löyly and requires all upgrades at their limits, including both automation purchases. It removes the sauna and buries everyone inside. Only workers who were alive earn a new heat-death Sisu reward.
- **Löyly per second** in the HUD averages up to ten one-second ticks, rounded to one decimal place. The next sample includes manual payouts since the last tick. See [production tracking](technical/state-management.md#one-game-tick).

## 2. Current Balance Values

### 2.1 Sauna Upgrades

Base costs are in Löyly before [Henki tier multipliers](entities/saunas.md#cost-calculation-formula).

| Upgrade | Base Cost | Cost Multiplier | Max Level | Level Req | Notes |
|---------|-----------|-----------------|-----------|-----------|-------|
| Auto-Löyly | 100 Löyly | 1.0 (fixed) | 1 | Level 1 | Auto-throws water when ready |
| **Auto-Rest** | **200 Löyly** | **1.0 (fixed)** | **1** | **Level 1** | Requires a cooling seat |
| Extra Bench | 500 Löyly | 2.5 | Blueprint defined | - | +1 Hot slot |
| Cooling Porch | 300 Löyly | 3.0 | Blueprint defined | Level 2 | +1 Cooling slot |
| Premium Stones | 300 Löyly | 1.8 | Blueprint defined | - | +1 base Löyly per second of steam |
| Log Insulation | 1,000 Löyly | 2.2 | Blueprint defined | Level 3 | +0.5 seconds of steam per level |

### 2.2 Sauna XP Thresholds

| Level | XP Needed | Old Rusty Electric cap (Henki tier 0) | Base burst |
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

These are base refresh prices. Each paid refresh costs `base price × 2^prestigeLevel`. The first three Volunteer refreshes remain free. See the [draft system](systems/draft-system.md#draft-tiers).

### 2.4 Rarity Multipliers

The stat multiplier applies to maximum HP, heat resistance, maximum stamina and the unused alcohol tolerance field.

| Rarity | Stat multiplier | Sisu Multiplier | Trait Draws |
|--------|-------------|-----------------|--------|
| Common | 100% | 1x | 1 |
| Rare | 120% | 2x | 1 |
| Epic | 150% | 5x | 2 |
| Legendary | 250% | 20x | 3 |

### 2.5 Trait Weights

Male recruits draw from seven traits and one empty result without replacement. See [Akka trait weights](systems/draft-system.md#female-akka-trait-weights) for female recruits.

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

Heat damage starts only when the current temperature exceeds the worker’s threshold. IronLungs prevents heat damage in Smoke saunas.
- Base: 70°C
- +10°C per 10% heatResist
- HeatLover trait: +20°C

**Damage Formula:**
```
damage = (currentTemp × 0.02) × max(0, 1 - Total_HeatResist)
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

## 3. Open work and design ideas

### Confirmed store issue

- [ ] **Prevent charges for rejected upgrades.** The [upgrade panel](../frontend/src/components/SaunaUpgradePanel.tsx) disables capped upgrades. Calling `purchaseSaunaUpgrade` directly for a maxed bench still deducts the price while leaving the seat count unchanged. A regression test should check both the balance and the seat count.

### Tentative ideas

These concepts are outside current gameplay. Their scope and balance are undecided.

- [Public Sauna upgrades](systems/prestige-sisu.md#public-sauna-upgrades) could unlock Saunahattu, Saunasukat and Saunakalja with Sisu and let players toggle them per roll. The [earlier Sisu Tree](systems/prestige-sisu.md#earlier-sisu-tree-ideas) remains a separate proposal.
- [Consumables and alcohol](entities/items.md) cover the proposed Item Shop, drinking effects and Auto-Drink. HeavyDrinker is inactive and excluded from new drafts.
- [Standalone cooling locations](systems/cool-off.md#tentative-future-ideas) include the Porch Step, Cold Shower, Lake and Avanto. The Cold Shower record in the store is unused.
- Lake-side and snow-field terrain could affect heating or recovery.
- Achievements and lifetime statistics could track workers recruited and total Sisu earned.

## 4. Where to check balance values

| System | Source |
| --- | --- |
| Draft prices and prestige | [Game constants](../frontend/src/constants/game.ts) and [store actions](../frontend/src/store/useGameStore.ts) |
| Rarity rolls, trait weights and starting stats | [Worker generator](../frontend/src/engine/ukkoGenerator.ts) |
| Trait descriptions | [TRAIT_DESCRIPTIONS](../frontend/src/types/game.ts) |
| Sauna levels, limits and upgrade costs | [Blueprints](../frontend/src/types/saunaBlueprints.ts) and [upgrade definitions](../frontend/src/types/saunaUpgrades.ts) |
| Löyly and Sisu | [Production and reward calculations](../frontend/src/engine/calculations.ts) |
| Heat damage, aging and Auto-Rest | [Tick engine](../frontend/src/engine/tickEngine.ts) |
| Stubborn and parent locks | [Manual movement](../frontend/src/engine/manualMovement.ts) and [drop rules](technical/dnd-architecture.md#4-interaction-rules--constraints) |

## 5. Historical change log

These entries describe changes made in March 2026. Use the tables above for current values.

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
