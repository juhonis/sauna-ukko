# SAUNA-UKKO: Sisu (Prestige) System

Sisu is the permanent currency earned through the life and death of your Sauna-Ukkos.

## 1. Earning Sisu
Each death awards at least **1 Sisu** immediately. The [Soul-Bearer’s transport bonus](../entities/special-buildings.md#b-the-bearers-honor-bonus-sisu) is separate from the death reward.

### Death reward formula

Each complete 100 lifetime Löyly contributes one base point. Use the worker’s lifetime production before the Market Reach bonus. Apply all four multipliers to the base, then round the product down once and enforce the minimum.

```text
base = floor(totalLoylyGenerated / 100)
reward = max(1, floor(base × rarity × age × cause × trait))
```

| Multiplier | Value |
| --- | --- |
| Rarity | Common ×1, Rare ×2, Epic ×5, Legendary ×20 |
| Age | ×1 through age 40, then add 0.02 per year. Each month past 40 adds 1/600 to the multiplier. |
| Cause | Old age ×1, heat ×1.5 |
| Trait | SisuSpirit ×1.5, otherwise ×1 |

For example, a 50-year-old Common worker with SisuSpirit who dies from heat after generating 150 Löyly earns **2 Sisu**. The base is 1 and the product is `1 × 1 × 1.2 × 1.5 × 1.5 = 2.7`.

## 2. Spending Sisu
Sisu is used for permanent meta-progression that persists even if you lose all your Ukkos.

### A. The Public Sauna (Recruitment)
Spend Sisu to manually refresh the Public Sauna board. The first three Volunteer refreshes are free. Each prestige level doubles the [base refresh cost](draft-system.md#draft-tiers) for all four tiers. Recruiting candidates from the board costs no additional Sisu.

### B. Permanent Upgrades (Sisu Tree)
1.  **Thicker Ladles:** Increase the base burst of water from 3 to 4, 5, 6...
2.  **Sisu Spirit:** New Ukkos start with +10% Life Expectancy.
3.  **Iron Heart:** Reduces the "Vulnerability" multiplier of fainted Ukkos.
4.  **Automatic Buckets:** Unlocks a toggle to automatically throw water when cooldown is up.