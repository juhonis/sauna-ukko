# SAUNA-UKKO: Sisu (Prestige) System

Your Sisu balance and Draft Prestige levels persist across reloads and worker deaths, even if you lose every worker. A hard reset clears both along with the rest of the save.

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

The Public Sauna currently offers two ways to spend Sisu.

* **Refresh the draft board.** The first three Volunteer refreshes are free. After that, each refresh costs Sisu according to the [draft tier](draft-system.md#draft-tiers). Recruiting a candidate from the board costs no additional Sisu.
* **Buy Draft Prestige.** Each [prestige level](draft-system.md#prestige-system) adds 25% of base maximum HP and base heat resistance to newly rolled candidates and doubles refresh prices across all four tiers.

## 3. Tentative ideas

These ideas are unimplemented. Their effects and costs are open for discussion.

### Public Sauna upgrades

Players could spend Sisu to unlock individual upgrades at the Public Sauna. Before each roll, they could switch each unlocked upgrade on or off. Every new candidate in that roll would receive the enabled effects.

| Upgrade | Possible effect |
| --- | --- |
| **Saunahattu** (sauna hat) | All new candidates wear a sauna hat that greatly improves heat resistance. One idea is to raise the heat damage threshold by 100°C. |
| **Saunasukat** (sauna socks) | A more expensive unlock with a similar heat resistance benefit. |
| **Saunakalja** (sauna beer) | A substantial boost to Social for every new candidate. |

For example, a player could enable Saunahattu for a roll intended for a hot sauna, then switch it off and enable Saunakalja for a Spa recruitment roll. Strong bonuses could come with drawbacks, giving players a reason to change their choices between rolls.

Open questions include how the hat and socks would combine, how they would interact with Draft Prestige, and whether they would affect damage reduction as well as the temperature threshold.

### Earlier Sisu Tree ideas

The separate Sisu Tree has no playable menu. These earlier proposals are preserved for reference.

| Proposed upgrade | Original idea and related gameplay |
| --- | --- |
| Thicker Ladles | Increase the base water burst from 3 to 4, 5 and so on. |
| Better Ladles | Increase Löyly per manual throw by a percentage. |
| Thicker Walls | Help saunas retain heat longer. |
| Sisu Spirit | Give new workers 10% more life expectancy. The existing `SisuSpirit` trait increases Sisu earned on death by 50%. |
| Iron Heart | Reduce the extra heat damage fainted workers take. |
| Gene Editing | Give new workers 10% higher base stats. Draft Prestige already improves maximum HP and heat resistance. |
| Unlocked Slots | Increase village worker capacity. Existing bench upgrades add seats to individual saunas. |
| Automatic Buckets | Unlock automatic water throwing. Players can already buy Auto-Löyly for individual saunas with Löyly. |

### Heroic Sit

An earlier idea would award Sisu for surviving at 100°C for a sustained period. There is currently no reward for this, and the required duration was never set.
